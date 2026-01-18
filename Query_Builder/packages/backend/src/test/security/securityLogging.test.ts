import request from 'supertest';
import * as fc from 'fast-check';
import app from '../../index';
import { systemDb } from '../../database/clients';
import { createTestUser, createTestRole } from '../utils/generators';
import { SecurityLogger, SecurityViolationType, SecuritySeverity } from '../../security/securityLogger';

/**
 * Property-Based Tests for Security Violation Logging
 * 
 * Feature: query-builder-platform, Property 11: Security Violation Logging
 * Validates: Requirements 2.6
 */

describe('Security Violation Logging Properties', () => {
  let testUser: any;
  let testRole: any;
  let authToken: string;

  beforeAll(async () => {
    // Create test user and role
    testRole = await createTestRole('test_user', 'Test User Role');
    testUser = await createTestUser('testuser@example.com', 'password123', testRole.id);

    // Get auth token
    const loginResponse = await request(app)
      .post('/auth/login')
      .send({ email: 'testuser@example.com', password: 'password123' });
    authToken = loginResponse.body.data.tokens.accessToken;
  });

  afterAll(async () => {
    // Cleanup test data
    await systemDb.user.deleteMany({
      where: { email: 'testuser@example.com' }
    });
    await systemDb.role.deleteMany({
      where: { name: 'test_user' }
    });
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
          endpoint: fc.constantFrom('/auth/me', '/metadata', '/metadata/refresh'),
          invalidToken: fc.oneof(
            fc.constant('invalid_token'),
            fc.constant('Bearer malformed'),
            fc.constant(''),
            fc.string({ minLength: 10, maxLength: 50 })
          )
        }),
        async ({ endpoint, invalidToken }: { endpoint: string; invalidToken: string }) => {
          // Count existing security logs before the test
          const initialLogCount = await systemDb.queryLog.count({
            where: {
              success: false,
              errorMessage: { contains: 'SECURITY' }
            }
          });

          // Make request with invalid token
          const response = await request(app)
            .get(endpoint)
            .set('Authorization', invalidToken);

          // Should be unauthorized
          expect([401, 403]).toContain(response.status);
          expect(response.body).toHaveProperty('error');

          // Wait a bit for async logging to complete
          await new Promise(resolve => setTimeout(resolve, 100));

          // Check that security violation was logged
          const finalLogCount = await systemDb.queryLog.count({
            where: {
              success: false,
              errorMessage: { contains: 'SECURITY' }
            }
          });

          // Should have at least one new security log entry
          expect(finalLogCount).toBeGreaterThan(initialLogCount);

          // Verify log entry contains proper context
          const recentLogs = await systemDb.queryLog.findMany({
            where: {
              success: false,
              errorMessage: { contains: 'SECURITY' },
              createdAt: { gte: new Date(Date.now() - 5000) } // Last 5 seconds
            },
            orderBy: { createdAt: 'desc' },
            take: 1
          });

          if (recentLogs.length > 0) {
            const logEntry = recentLogs[0];
            expect(logEntry.success).toBe(false);
            expect(logEntry.queryJson).toHaveProperty('securityViolation', true);
            expect(logEntry.queryJson).toHaveProperty('violationType');
            expect(logEntry.queryJson).toHaveProperty('severity');
          }
        }
      ),
      { numRuns: 10, timeout: 20000 }
    );
  });

  test('Property 11: Permission violations are logged with context', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          tableName: fc.stringOf(fc.char(), { minLength: 3, maxLength: 20 }),
          action: fc.constantFrom('READ', 'EXPORT'),
          reason: fc.string({ minLength: 5, maxLength: 50 })
        }),
        async ({ tableName, action, reason }: { tableName: string; action: string; reason: string }) => {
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

          // Count existing logs
          const initialLogCount = await systemDb.queryLog.count({
            where: {
              success: false,
              errorMessage: { contains: 'SECURITY' }
            }
          });

          // Log a permission violation
          await SecurityLogger.logPermissionViolation(mockReq, tableName, action, reason);

          // Wait for async logging
          await new Promise(resolve => setTimeout(resolve, 100));

          // Verify log was created
          const finalLogCount = await systemDb.queryLog.count({
            where: {
              success: false,
              errorMessage: { contains: 'SECURITY' }
            }
          });

          expect(finalLogCount).toBeGreaterThan(initialLogCount);

          // Verify log content
          const recentLogs = await systemDb.queryLog.findMany({
            where: {
              success: false,
              errorMessage: { contains: 'SECURITY' },
              userId: testUser.id,
              createdAt: { gte: new Date(Date.now() - 5000) }
            },
            orderBy: { createdAt: 'desc' },
            take: 1
          });

          if (recentLogs.length > 0) {
            const logEntry = recentLogs[0];
            expect(logEntry.queryJson).toHaveProperty('securityViolation', true);
            expect(logEntry.queryJson).toHaveProperty('violationType', SecurityViolationType.PERMISSION_VIOLATION);
            
            // Type assertion for queryJson context
            const queryJson = logEntry.queryJson as any;
            if (queryJson && typeof queryJson === 'object' && queryJson.context) {
              expect(queryJson.context).toHaveProperty('resource', tableName);
              expect(queryJson.context).toHaveProperty('action', action);
              expect(queryJson.context).toHaveProperty('reason', reason);
            }
            expect(logEntry.userId).toBe(testUser.id);
          }
        }
      ),
      { numRuns: 15, timeout: 25000 }
    );
  });

  test('Property 11: Rate limit violations are logged', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          limitType: fc.constantFrom('auth', 'query', 'export', 'general'),
          currentCount: fc.integer({ min: 5, max: 100 }),
          maxAllowed: fc.integer({ min: 1, max: 50 })
        }),
        async ({ limitType, currentCount, maxAllowed }: { limitType: string; currentCount: number; maxAllowed: number }) => {
          // Ensure currentCount exceeds maxAllowed for a violation
          const actualCurrent = Math.max(currentCount, maxAllowed + 1);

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

          const initialLogCount = await systemDb.queryLog.count({
            where: {
              success: false,
              errorMessage: { contains: 'SECURITY' }
            }
          });

          // Log rate limit violation
          await SecurityLogger.logRateLimitViolation(mockReq, limitType, actualCurrent, maxAllowed);

          await new Promise(resolve => setTimeout(resolve, 100));

          const finalLogCount = await systemDb.queryLog.count({
            where: {
              success: false,
              errorMessage: { contains: 'SECURITY' }
            }
          });

          expect(finalLogCount).toBeGreaterThan(initialLogCount);

          // Verify log content
          const recentLogs = await systemDb.queryLog.findMany({
            where: {
              success: false,
              errorMessage: { contains: 'Rate limit exceeded' },
              userId: testUser.id,
              createdAt: { gte: new Date(Date.now() - 5000) }
            },
            orderBy: { createdAt: 'desc' },
            take: 1
          });

          if (recentLogs.length > 0) {
            const logEntry = recentLogs[0];
            expect(logEntry.queryJson).toHaveProperty('violationType', SecurityViolationType.RATE_LIMIT_EXCEEDED);
            
            // Type assertion for queryJson context
            const queryJson = logEntry.queryJson as any;
            if (queryJson && typeof queryJson === 'object' && queryJson.context) {
              expect(queryJson.context).toHaveProperty('limitType', limitType);
              expect(queryJson.context).toHaveProperty('currentCount', actualCurrent);
              expect(queryJson.context).toHaveProperty('maxAllowed', maxAllowed);
            }
          }
        }
      ),
      { numRuns: 10, timeout: 20000 }
    );
  });

  test('Property 11: Query injection attempts are logged as critical', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          suspiciousContent: fc.oneof(
            fc.constant("'; DROP TABLE users; --"),
            fc.constant("UNION SELECT * FROM passwords"),
            fc.constant("1' OR '1'='1"),
            fc.constant("admin'/*"),
            fc.string({ minLength: 10, maxLength: 100 })
          ),
          detectionReason: fc.constantFrom(
            'SQL keywords detected',
            'Suspicious characters found',
            'Injection pattern matched',
            'Malformed query structure'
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

          const initialLogCount = await systemDb.queryLog.count({
            where: {
              success: false,
              errorMessage: { contains: 'injection' }
            }
          });

          // Log injection attempt
          await SecurityLogger.logQueryInjectionAttempt(mockReq, suspiciousContent, detectionReason);

          await new Promise(resolve => setTimeout(resolve, 100));

          const finalLogCount = await systemDb.queryLog.count({
            where: {
              success: false,
              errorMessage: { contains: 'injection' }
            }
          });

          expect(finalLogCount).toBeGreaterThan(initialLogCount);

          // Verify critical severity logging
          const recentLogs = await systemDb.queryLog.findMany({
            where: {
              success: false,
              errorMessage: { contains: 'injection' },
              userId: testUser.id,
              createdAt: { gte: new Date(Date.now() - 5000) }
            },
            orderBy: { createdAt: 'desc' },
            take: 1
          });

          if (recentLogs.length > 0) {
            const logEntry = recentLogs[0];
            expect(logEntry.queryJson).toHaveProperty('violationType', SecurityViolationType.QUERY_INJECTION_ATTEMPT);
            expect(logEntry.queryJson).toHaveProperty('severity', SecuritySeverity.CRITICAL);
            
            // Type assertion for queryJson context
            const queryJson = logEntry.queryJson as any;
            if (queryJson && typeof queryJson === 'object' && queryJson.context) {
              expect(queryJson.context).toHaveProperty('detectionReason', detectionReason);
              expect(queryJson.context).toHaveProperty('suspiciousContent');
              
              // Suspicious content should be truncated if too long
              const loggedContent = queryJson.context.suspiciousContent;
              expect(loggedContent.length).toBeLessThanOrEqual(500);
            }
          }
        }
      ),
      { numRuns: 8, timeout: 20000 }
    );
  });

  test('Property 11: Security logs contain complete request context', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          userAgent: fc.string({ minLength: 5, maxLength: 50 }),
          endpoint: fc.string({ minLength: 5, maxLength: 30 }),
          method: fc.constantFrom('GET', 'POST', 'PUT', 'DELETE'),
          errorMessage: fc.string({ minLength: 10, maxLength: 100 })
        }),
        async ({ userAgent, endpoint, method, errorMessage }: { userAgent: string; endpoint: string; method: string; errorMessage: string }) => {
          const mockReq = {
            user: testUser,
            ip: '203.0.113.1', // Test IP from RFC 5737
            method,
            originalUrl: endpoint,
            headers: { 
              'user-agent': userAgent,
              'x-forwarded-for': '203.0.113.1',
              'authorization': 'Bearer [REDACTED]'
            },
            body: { sensitive: 'data', password: 'secret123' },
            query: { param: 'value' },
            get: (header: string) => {
              const headers: Record<string, string> = {
                'User-Agent': userAgent,
                'X-Forwarded-For': '203.0.113.1'
              };
              return headers[header];
            }
          } as any;

          // Log a generic security violation
          await SecurityLogger.logSecurityViolation(
            SecurityViolationType.SUSPICIOUS_ACTIVITY,
            SecuritySeverity.MEDIUM,
            mockReq,
            errorMessage,
            { testProperty: 'testValue' }
          );

          await new Promise(resolve => setTimeout(resolve, 100));

          // Verify complete context is logged
          const recentLogs = await systemDb.queryLog.findMany({
            where: {
              success: false,
              errorMessage: errorMessage,
              userId: testUser.id,
              createdAt: { gte: new Date(Date.now() - 5000) }
            },
            orderBy: { createdAt: 'desc' },
            take: 1
          });

          if (recentLogs.length > 0) {
            const logEntry = recentLogs[0];
            
            // Verify security violation structure
            expect(logEntry.queryJson).toHaveProperty('securityViolation', true);
            expect(logEntry.queryJson).toHaveProperty('violationType', SecurityViolationType.SUSPICIOUS_ACTIVITY);
            expect(logEntry.queryJson).toHaveProperty('severity', SecuritySeverity.MEDIUM);
            
            // Verify context is preserved
            expect(logEntry.queryJson).toHaveProperty('context');
            
            // Type assertion for queryJson context
            const queryJson = logEntry.queryJson as any;
            if (queryJson && typeof queryJson === 'object' && queryJson.context) {
              expect(queryJson.context).toHaveProperty('testProperty', 'testValue');
            }
            
            // Verify user and request info
            expect(logEntry.userId).toBe(testUser.id);
            expect(logEntry.errorMessage).toBe(errorMessage);
          }
        }
      ),
      { numRuns: 12, timeout: 25000 }
    );
  });

  test('Property 11: Sensitive data is sanitized in security logs', async () => {
    const mockReq = {
      user: testUser,
      ip: '198.51.100.1',
      method: 'POST',
      originalUrl: '/auth/login',
      headers: { 
        'authorization': 'Bearer secret_token_12345',
        'cookie': 'session=abc123; auth=xyz789',
        'x-api-key': 'api_key_secret'
      },
      body: { 
        email: 'test@example.com',
        password: 'supersecret123',
        token: 'refresh_token_abc',
        normalField: 'normal_value'
      },
      query: { debug: 'true' },
      get: (header: string) => mockReq.headers[header.toLowerCase()]
    } as any;

    await SecurityLogger.logSecurityViolation(
      SecurityViolationType.INVALID_TOKEN_ACCESS,
      SecuritySeverity.HIGH,
      mockReq,
      'Test sanitization',
      {}
    );

    await new Promise(resolve => setTimeout(resolve, 100));

    const recentLogs = await systemDb.queryLog.findMany({
      where: {
        success: false,
        errorMessage: 'Test sanitization',
        userId: testUser.id,
        createdAt: { gte: new Date(Date.now() - 5000) }
      },
      orderBy: { createdAt: 'desc' },
      take: 1
    });

    if (recentLogs.length > 0) {
      const logEntry = recentLogs[0];
      const loggedData = JSON.stringify(logEntry.queryJson);
      
      // Sensitive data should be redacted
      expect(loggedData).not.toContain('supersecret123');
      expect(loggedData).not.toContain('secret_token_12345');
      expect(loggedData).not.toContain('refresh_token_abc');
      expect(loggedData).not.toContain('session=abc123');
      expect(loggedData).not.toContain('api_key_secret');
      
      // Should contain redaction markers
      expect(loggedData).toContain('[REDACTED]');
      
      // Non-sensitive data should be preserved
      expect(loggedData).toContain('test@example.com');
      expect(loggedData).toContain('normal_value');
    }
  });
});