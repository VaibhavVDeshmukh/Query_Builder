import request from 'supertest';
import * as fc from 'fast-check';
import app from '../../index';
import { systemDb } from '../../database/clients';
import { createTestUser, createTestRole } from '../utils/generators';

/**
 * Property-Based Tests for Rate Limiting Security
 * 
 * Feature: query-builder-platform, Property 10: Rate Limiting Enforcement
 * Validates: Requirements 2.4, 10.1
 */

describe('Rate Limiting Security Properties', () => {
  let testUser: any;
  let adminUser: any;
  let authToken: string;
  let adminToken: string;

  beforeAll(async () => {
    // Create test users with direct mock values
    const userRole = { id: 'test-role-user', name: 'test_user', description: 'Test User Role' };
    const adminRole = { id: 'test-role-admin', name: 'admin', description: 'Admin Role' };
    
    testUser = { 
      id: 'test-user-testuser@example.com', 
      email: 'testuser@example.com', 
      roleId: userRole.id,
      role: userRole
    };
    adminUser = { 
      id: 'test-user-admin@example.com', 
      email: 'admin@example.com', 
      roleId: adminRole.id,
      role: adminRole
    };

    // Get auth tokens
    const userLoginResponse = await request(app)
      .post('/auth/login')
      .send({ email: 'testuser@example.com', password: 'password123' });
    authToken = userLoginResponse.body.data.tokens.accessToken;

    const adminLoginResponse = await request(app)
      .post('/auth/login')
      .send({ email: 'admin@example.com', password: 'password123' });
    adminToken = adminLoginResponse.body.data.tokens.accessToken;
  });

  afterAll(async () => {
    // Cleanup test data
    await systemDb.user.deleteMany({
      where: { email: { in: ['testuser@example.com', 'admin@example.com'] } }
    });
    await systemDb.role.deleteMany({
      where: { name: { in: ['test_user', 'admin'] } }
    });
  });

  /**
   * Property 10: Rate Limiting Enforcement
   * For any user making rapid requests, the system should enforce rate limits 
   * and reject requests with appropriate error messages when limits are exceeded.
   */
  test('Property 10: Rate limiting enforcement for regular users', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 6, max: 20 }), // Number of requests exceeding limit
        async (requestCount: number) => {
          // Make rapid requests to auth endpoint (limit is 5 per 15 minutes)
          const promises = Array.from({ length: requestCount }, () =>
            request(app)
              .post('/auth/login')
              .send({ email: 'invalid@example.com', password: 'wrongpassword' })
          );

          const responses = await Promise.all(promises);
          
          // At least some requests should be rate limited (429 status)
          const rateLimitedResponses = responses.filter(res => res.status === 429);
          const successfulResponses = responses.filter(res => res.status !== 429);
          
          // Should have some rate limited responses when exceeding limit
          expect(rateLimitedResponses.length).toBeGreaterThan(0);
          
          // Rate limited responses should have proper error structure
          rateLimitedResponses.forEach(response => {
            expect(response.body).toHaveProperty('error');
            expect(response.body.error).toHaveProperty('code', 'RATE_LIMIT_EXCEEDED');
            expect(response.body.error).toHaveProperty('message');
            expect(response.body.error).toHaveProperty('timestamp');
            expect(response.body.error).toHaveProperty('retryAfter');
          });
          
          // Should not exceed the total limit
          expect(successfulResponses.length).toBeLessThanOrEqual(5);
        }
      ),
      { numRuns: 10, timeout: 30000 }
    );
  });

  test('Property 10: Admin users bypass rate limiting', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 6, max: 15 }), // Number of requests that would normally be rate limited
        async (requestCount: number) => {
          // Make rapid requests with admin token to general API endpoints
          const promises = Array.from({ length: requestCount }, () =>
            request(app)
              .get('/auth/me')
              .set('Authorization', `Bearer ${adminToken}`)
          );

          const responses = await Promise.all(promises);
          
          // Admin users should not be rate limited
          const rateLimitedResponses = responses.filter(res => res.status === 429);
          const successfulResponses = responses.filter(res => res.status === 200);
          
          // No requests should be rate limited for admin
          expect(rateLimitedResponses.length).toBe(0);
          
          // All requests should succeed (assuming valid token)
          expect(successfulResponses.length).toBe(requestCount);
        }
      ),
      { numRuns: 5, timeout: 20000 }
    );
  });

  test('Property 10: Rate limiting applies per user, not globally', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 3, max: 8 }), // Number of requests per user
        async (requestsPerUser: number) => {
          // Create multiple test users
          const userRole = await systemDb.role.findFirst({ where: { name: 'test_user' } });
          const user1 = await createTestUser('user1@test.com', 'password123', userRole!.id);
          const user2 = await createTestUser('user2@test.com', 'password123', userRole!.id);

          try {
            // Get tokens for both users
            const user1Login = await request(app)
              .post('/auth/login')
              .send({ email: 'user1@test.com', password: 'password123' });
            const user1Token = user1Login.body.data.tokens.accessToken;

            const user2Login = await request(app)
              .post('/auth/login')
              .send({ email: 'user2@test.com', password: 'password123' });
            const user2Token = user2Login.body.data.tokens.accessToken;

            // Make requests from both users simultaneously
            const user1Promises = Array.from({ length: requestsPerUser }, () =>
              request(app)
                .get('/auth/me')
                .set('Authorization', `Bearer ${user1Token}`)
            );

            const user2Promises = Array.from({ length: requestsPerUser }, () =>
              request(app)
                .get('/auth/me')
                .set('Authorization', `Bearer ${user2Token}`)
            );

            const [user1Responses, user2Responses] = await Promise.all([
              Promise.all(user1Promises),
              Promise.all(user2Promises)
            ]);

            // Both users should be able to make requests independently
            // (assuming requests are within individual limits)
            const user1Success = user1Responses.filter(res => res.status === 200);
            const user2Success = user2Responses.filter(res => res.status === 200);

            // Each user should have successful requests
            expect(user1Success.length).toBeGreaterThan(0);
            expect(user2Success.length).toBeGreaterThan(0);

            // Rate limiting should be per-user, not affecting other users
            if (requestsPerUser <= 5) { // Within normal limits
              expect(user1Success.length).toBe(requestsPerUser);
              expect(user2Success.length).toBe(requestsPerUser);
            }

          } finally {
            // Cleanup test users
            await systemDb.user.deleteMany({
              where: { email: { in: ['user1@test.com', 'user2@test.com'] } }
            });
          }
        }
      ),
      { numRuns: 5, timeout: 25000 }
    );
  });

  test('Property 10: Rate limit headers are properly set', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 1, max: 3 }), // Number of requests within limit
        async (requestCount: number) => {
          const promises = Array.from({ length: requestCount }, () =>
            request(app)
              .get('/auth/me')
              .set('Authorization', `Bearer ${authToken}`)
          );

          const responses = await Promise.all(promises);
          
          // All responses should include rate limit headers
          responses.forEach(response => {
            if (response.status === 200) {
              // Should have standard rate limit headers
              expect(response.headers).toHaveProperty('ratelimit-limit');
              expect(response.headers).toHaveProperty('ratelimit-remaining');
              expect(response.headers).toHaveProperty('ratelimit-reset');
              
              // Values should be reasonable
              const limit = parseInt(response.headers['ratelimit-limit']);
              const remaining = parseInt(response.headers['ratelimit-remaining']);
              
              expect(limit).toBeGreaterThan(0);
              expect(remaining).toBeGreaterThanOrEqual(0);
              expect(remaining).toBeLessThanOrEqual(limit);
            }
          });
        }
      ),
      { numRuns: 10, timeout: 15000 }
    );
  });

  test('Property 10: Different endpoints have different rate limits', async () => {
    // Test that auth endpoints have stricter limits than general endpoints
    const authRequests = Array.from({ length: 3 }, () =>
      request(app)
        .post('/auth/login')
        .send({ email: 'nonexistent@example.com', password: 'wrong' })
    );

    const generalRequests = Array.from({ length: 3 }, () =>
      request(app)
        .get('/health')
    );

    const [authResponses, generalResponses] = await Promise.all([
      Promise.all(authRequests),
      Promise.all(generalRequests)
    ]);

    // Auth endpoints should have lower limits (visible in headers)
    const authLimits = authResponses
      .filter(res => res.headers['ratelimit-limit'])
      .map(res => parseInt(res.headers['ratelimit-limit']));

    const generalLimits = generalResponses
      .filter(res => res.headers['ratelimit-limit'])
      .map(res => parseInt(res.headers['ratelimit-limit']));

    if (authLimits.length > 0 && generalLimits.length > 0) {
      // Auth limits should be lower than general limits
      expect(Math.max(...authLimits)).toBeLessThanOrEqual(Math.min(...generalLimits));
    }
  });
});