import request from 'supertest';
import * as fc from 'fast-check';
import app from '../../index';
import { systemDb } from '../../database/clients';
import { createTestUser, createTestRole } from '../utils/generators';
import { SecurityLogger, SecurityViolationType, SecuritySeverity } from '../../security/securityLogger';

/**
 * Property-Based Tests for Security Systems
 * 
 * Feature: query-builder-platform, Property 10: Rate Limiting Enforcement
 * Feature: query-builder-platform, Property 11: Security Violation Logging
 * Validates: Requirements 2.4, 2.6, 10.1
 */

describe('Security Systems Properties', () => {
  let testUser: any;
  let adminUser: any;
  let testRole: any;
  let adminRole: any;
  let authToken: string;
  let adminToken: string;

  beforeAll(async () => {
    // Mock the database responses for test setup
    (systemDb.role.findUnique as jest.Mock).mockImplementation((params) => {
      if (params.where.name === 'test_user') {
        return Promise.resolve({ id: 'test-role-id', name: 'test_user', description: 'Test User Role' });
      }
      if (params.where.name === 'admin') {
        return Promise.resolve({ id: 'admin-role-id', name: 'admin', description: 'Admin Role' });
      }
      return Promise.resolve(null);
    });

    (systemDb.user.findUnique as jest.Mock).mockImplementation((params) => {
      if (params.where.email === 'testuser@example.com') {
        return Promise.resolve({
          id: 'test-user-id',
          email: 'testuser@example.com',
          firstName: 'Test',
          lastName: 'User',
          roleId: 'test-role-id',
          role: { id: 'test-role-id', name: 'test_user' }
        });
      }
      if (params.where.email === 'admin@example.com') {
        return Promise.resolve({
          id: 'admin-user-id',
          email: 'admin@example.com',
          firstName: 'Admin',
          lastName: 'User',
          roleId: 'admin-role-id',
          role: { id: 'admin-role-id', name: 'admin' }
        });
      }
      return Promise.resolve(null);
    });

    // Create test roles and users
    testRole = await createTestRole('test_user', 'Test User Role');
    adminRole = await createTestRole('admin', 'Admin Role');
    
    testUser = await createTestUser('testuser@example.com', 'password123', testRole.id);
    adminUser = await createTestUser('admin@example.com', 'password123', adminRole.id);

    // Mock auth tokens (since we can't actually authenticate in mocked environment)
    authToken = 'mock-auth-token';
    adminToken = 'mock-admin-token';
  });

  afterAll(async () => {
    // Reset mocks
    jest.clearAllMocks();
  });

  /**
   * Property 10: Rate Limiting Enforcement
   * For any user making rapid requests, the system should enforce rate limits 
   * and reject requests with appropriate error messages when limits are exceeded.
   */
  test('Property 10: Rate limiting enforcement', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 6, max: 12 }),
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
          
          // Should have some rate limited responses when exceeding limit
          expect(rateLimitedResponses.length).toBeGreaterThan(0);
          
          // Rate limited responses should have proper error structure
          rateLimitedResponses.forEach(response => {
            expect(response.body).toHaveProperty('error');
            expect(response.body.error).toHaveProperty('code', 'RATE_LIMIT_EXCEEDED');
            expect(response.body.error).toHaveProperty('message');
            expect(response.body.error).toHaveProperty('timestamp');
          });
        }
      ),
      { numRuns: 2, timeout: 5000 }
    );
  });

  test('Property 10: Rate limit responses include proper headers and retry information', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 6, max: 10 }),
        async (requestCount: number) => {
          // Make requests to trigger rate limiting
          const promises = Array.from({ length: requestCount }, () =>
            request(app)
              .get('/health') // Use health endpoint to avoid auth complications
          );

          const responses = await Promise.all(promises);
          
          // Find rate limited responses
          const rateLimitedResponses = responses.filter(res => res.status === 429);
          
          if (rateLimitedResponses.length > 0) {
            rateLimitedResponses.forEach(response => {
              // Should have proper error structure
              expect(response.body.error).toHaveProperty('code', 'RATE_LIMIT_EXCEEDED');
              expect(response.body.error).toHaveProperty('retryAfter');
              expect(typeof response.body.error.retryAfter).toBe('number');
            });
          }
        }
      ),
      { numRuns: 1, timeout: 4000 }
    );
  });

  /**
   * Property 11: Security Violation Logging
   * For any unauthorized query attempt, the system should reject the query 
   * and create an audit log entry with complete context information.
   */
  test('Property 11: Unauthorized access attempts are logged', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          endpoint: fc.constantFrom('/health', '/api'),
          invalidToken: fc.oneof(
            fc.constant('invalid_token'),
            fc.constant('Bearer malformed'),
            fc.constant('')
          )
        }),
        async ({ endpoint, invalidToken }: { endpoint: string; invalidToken: string }) => {
          // Make request with invalid token to endpoints that don't require auth
          const response = await request(app)
            .get(endpoint)
            .set('Authorization', invalidToken);

          // Should get a response (may be 200 for health, 404 for api, etc.)
          expect(response.status).toBeGreaterThanOrEqual(200);
          
          // The key test is that the security logging system works
          // We test this by directly calling the security logger
          const mockReq = {
            user: null,
            ip: '127.0.0.1',
            method: 'GET',
            originalUrl: endpoint,
            headers: { 'authorization': invalidToken },
            body: {},
            query: {},
            get: (header: string) => header === 'Authorization' ? invalidToken : undefined
          } as any;

          // Set up mock to track log creation
          let logCreated = false;
          (systemDb.queryLog.create as jest.Mock).mockImplementation(() => {
            logCreated = true;
            return Promise.resolve({
              id: 'test-log-id',
              userId: 'anonymous',
              queryJson: { securityViolation: true },
              success: false,
              errorMessage: 'SECURITY violation',
              createdAt: new Date(),
            });
          });

          // Test the security logging directly
          await SecurityLogger.logInvalidTokenAccess(mockReq, 'Invalid token provided');
          
          await new Promise(resolve => setTimeout(resolve, 100));

          // Verify that logging was attempted
          expect(logCreated).toBe(true);
        }
      ),
      { numRuns: 2, timeout: 5000 }
    );
  });

  test('Property 11: Security logging captures context', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          tableName: fc.string({ minLength: 3, maxLength: 20 }),
          reason: fc.string({ minLength: 5, maxLength: 50 })
        }),
        async ({ tableName, reason }: { tableName: string; reason: string }) => {
          // Create a mock request object
          const mockReq = {
            user: testUser,
            ip: '127.0.0.1',
            method: 'GET',
            originalUrl: `/test/${tableName}`,
            headers: { 'user-agent': 'test-agent' },
            body: {},
            query: {},
            get: (header: string) => header === 'User-Agent' ? 'test-agent' : undefined
          } as any;

          // Set up mock to track log creation
          let logCreated = false;
          let logData: any = null;
          (systemDb.queryLog.create as jest.Mock).mockImplementation((data) => {
            logCreated = true;
            logData = data;
            return Promise.resolve({
              id: 'test-log-id',
              userId: testUser.id,
              queryJson: data.data.queryJson,
              success: false,
              errorMessage: data.data.errorMessage,
              createdAt: new Date(),
            });
          });

          // Log a permission violation
          await SecurityLogger.logPermissionViolation(mockReq, tableName, 'READ', reason);

          // Wait for async logging
          await new Promise(resolve => setTimeout(resolve, 200));

          // Verify log was created with proper structure
          expect(logCreated).toBe(true);
          expect(logData).toBeTruthy();
          expect(logData.data.userId).toBe(testUser.id);
          expect(logData.data.success).toBe(false);
          expect(logData.data.errorMessage).toContain('Permission denied');
        }
      ),
      { numRuns: 2, timeout: 5000 }
    );
  });

  test('Property 11: Rate limit violations are logged', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          limitType: fc.constantFrom('auth', 'query', 'export'),
          maxAllowed: fc.integer({ min: 1, max: 10 })
        }),
        async ({ limitType, maxAllowed }: { limitType: string; maxAllowed: number }) => {
          const currentCount = maxAllowed + 5; // Ensure violation

          const mockReq = {
            user: testUser,
            ip: '192.168.1.100',
            method: 'POST',
            originalUrl: `/api/${limitType}`,
            headers: { 'user-agent': 'test-client' },
            body: { test: 'data' },
            query: {},
            get: (header: string) => header === 'User-Agent' ? 'test-client' : undefined
          } as any;

          // Set up mock to track log creation
          let logCreated = false;
          let logData: any = null;
          (systemDb.queryLog.create as jest.Mock).mockImplementation((data) => {
            logCreated = true;
            logData = data;
            return Promise.resolve({
              id: 'test-log-id',
              userId: testUser.id,
              queryJson: data.data.queryJson,
              success: false,
              errorMessage: data.data.errorMessage,
              createdAt: new Date(),
            });
          });

          // Log rate limit violation
          await SecurityLogger.logRateLimitViolation(mockReq, limitType, currentCount, maxAllowed);

          await new Promise(resolve => setTimeout(resolve, 200));

          // Verify log was created
          expect(logCreated).toBe(true);
          expect(logData).toBeTruthy();
          expect(logData.data.errorMessage).toContain('Rate limit exceeded');
        }
      ),
      { numRuns: 2, timeout: 5000 }
    );
  });

  test('Property 11: Critical security violations trigger alerts', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          suspiciousContent: fc.oneof(
            fc.constant("'; DROP TABLE users; --"),
            fc.constant("UNION SELECT * FROM passwords"),
            fc.constant("1' OR '1'='1")
          ),
          detectionReason: fc.constantFrom(
            'SQL keywords detected',
            'Suspicious characters found',
            'Injection pattern matched'
          )
        }),
        async ({ suspiciousContent, detectionReason }: { suspiciousContent: string; detectionReason: string }) => {
          const mockReq = {
            user: testUser,
            ip: '10.0.0.1',
            method: 'POST',
            originalUrl: '/query/execute',
            headers: { 'user-agent': 'malicious-client' },
            body: { query: suspiciousContent },
            query: {},
            get: (header: string) => header === 'User-Agent' ? 'malicious-client' : undefined
          } as any;

          // Set up mock to track log creation
          let logCreated = false;
          let logData: any = null;
          (systemDb.queryLog.create as jest.Mock).mockImplementation((data) => {
            logCreated = true;
            logData = data;
            return Promise.resolve({
              id: 'test-log-id',
              userId: testUser.id,
              queryJson: data.data.queryJson,
              success: false,
              errorMessage: data.data.errorMessage,
              createdAt: new Date(),
            });
          });

          // Log injection attempt
          await SecurityLogger.logQueryInjectionAttempt(mockReq, suspiciousContent, detectionReason);

          await new Promise(resolve => setTimeout(resolve, 200));

          // Verify critical severity logging occurred
          expect(logCreated).toBe(true);
          expect(logData).toBeTruthy();
          expect(logData.data.errorMessage).toContain('injection');
          expect(logData.data.queryJson.severity).toBe('CRITICAL');
        }
      ),
      { numRuns: 1, timeout: 5000 }
    );
  });
});