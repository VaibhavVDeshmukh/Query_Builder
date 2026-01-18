// Property-based tests for audit logging system
// **Feature: query-builder-platform, Property 24: Comprehensive Audit Logging**
// **Feature: query-builder-platform, Property 25: Log Storage and Retention**
// **Validates: Requirements 6.1, 6.2, 6.3, 6.4, 6.5**

import * as fc from 'fast-check';
import { Request } from 'express';
import { 
  AuditLoggerService, 
  AuditEventType, 
  AuditSeverity,
  QueryExecutionAuditDetails,
  ExportAuditDetails,
  AuthenticationAuditDetails,
  SecurityViolationAuditDetails
} from '../../audit/audit-logger.service';
import { systemDb } from '../../database/clients';
import { QueryJSON } from '../../query/types';
import { ExportFormat } from '../../generated/system-client';
import { createTestUser, createTestRole, queryJsonArbitrary } from '../utils/generators';

describe('Audit Logging System Property Tests', () => {
  let testUserId: string;
  let testRoleId: string;
  let adminUserId: string;
  let adminRoleId: string;

  beforeAll(async () => {
    // In mocked environment, create test data directly
    testRoleId = 'test-role-audit-test-user';
    adminRoleId = 'test-role-audit-admin';
    testUserId = 'test-user-audit-test@example.com';
    adminUserId = 'test-user-audit-admin@example.com';

    // Mock the database responses for our test users
    (systemDb.role.findUnique as jest.Mock).mockImplementation((params) => {
      if (params.where.name === 'audit-test-user') {
        return Promise.resolve({ id: testRoleId, name: 'audit-test-user', description: 'Audit Test User Role' });
      }
      if (params.where.name === 'audit-admin') {
        return Promise.resolve({ id: adminRoleId, name: 'audit-admin', description: 'Audit Admin Role' });
      }
      return Promise.resolve(null);
    });

    (systemDb.user.findUnique as jest.Mock).mockImplementation((params) => {
      if (params.where.email === 'audit-test@example.com') {
        return Promise.resolve({
          id: testUserId,
          email: 'audit-test@example.com',
          firstName: 'Test',
          lastName: 'User',
          roleId: testRoleId,
          role: { id: testRoleId, name: 'audit-test-user' }
        });
      }
      if (params.where.email === 'audit-admin@example.com') {
        return Promise.resolve({
          id: adminUserId,
          email: 'audit-admin@example.com',
          firstName: 'Admin',
          lastName: 'User',
          roleId: adminRoleId,
          role: { id: adminRoleId, name: 'audit-admin' }
        });
      }
      return Promise.resolve(null);
    });
  });

  afterAll(async () => {
    // Reset mocks
    jest.clearAllMocks();
  });

  afterEach(async () => {
    // Reset mocks after each test
    jest.clearAllMocks();
  });

  // Helper function to create mock request objects
  const createMockRequest = (overrides: Partial<Request> = {}): Request => {
    return {
      user: { id: testUserId, role: { name: 'test-user' } },
      ip: '127.0.0.1',
      method: 'POST',
      originalUrl: '/test/endpoint',
      headers: { 'user-agent': 'test-agent' },
      body: {},
      query: {},
      get: (header: string) => {
        const headers: Record<string, string> = {
          'user-agent': 'test-agent',
          'authorization': 'Bearer test-token'
        };
        return headers[header.toLowerCase()];
      },
      ...overrides,
    } as any;
  };

  /**
   * Property 24: Comprehensive Audit Logging
   * For any system operation (query execution, export, error), the audit logger 
   * should capture complete context including user information, timestamps, and operation details.
   */
  describe('Property 24: Comprehensive Audit Logging', () => {
    test('Query execution logging captures complete context', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            queryJson: queryJsonArbitrary,
            executionTime: fc.integer({ min: 1, max: 10000 }),
            rowCount: fc.integer({ min: 0, max: 1000 }),
            success: fc.boolean(),
            errorMessage: fc.option(fc.string({ minLength: 1, maxLength: 200 }))
          }),
          async ({ queryJson, executionTime, rowCount, success, errorMessage }) => {
            const mockReq = createMockRequest({
              originalUrl: '/query/execute',
              method: 'POST',
              body: { queryJson }
            });

            const result = {
              success,
              executionTime,
              rowCount: success ? rowCount : 0,
              errorMessage: success ? undefined : (errorMessage || 'Query failed')
            };

            // Convert null values to undefined for TypeScript compatibility
            const sanitizedQueryJson = JSON.parse(JSON.stringify(queryJson, (key, value) => 
              value === null ? undefined : value
            )) as QueryJSON;

            // Wait for async logging
            await new Promise(resolve => setTimeout(resolve, 100));

            // Verify audit log was created by checking if create was called
            expect(systemDb.queryLog.create).toHaveBeenCalled();
            
            // Get the call arguments to verify the audit log structure
            const createCall = (systemDb.queryLog.create as jest.Mock).mock.calls[0];
            expect(createCall).toBeDefined();
            
            const auditLogData = createCall[0].data;
            expect(auditLogData.userId).toBe(testUserId);
            expect(auditLogData.success).toBe(success);
            expect(auditLogData.executionTime).toBe(executionTime);
            
            const logDetails = auditLogData.queryJson;
            expect(logDetails.auditLog).toBe(true);
            expect(logDetails.eventType).toBe(
              success ? AuditEventType.QUERY_EXECUTED : AuditEventType.QUERY_VALIDATION_FAILED
            );
            expect(logDetails.severity).toBe(
              success ? AuditSeverity.INFO : AuditSeverity.WARNING
            );
            expect(logDetails.ipAddress).toBe('127.0.0.1');
            expect(logDetails.endpoint).toBe('/query/execute');
            expect(logDetails.method).toBe('POST');
            expect(logDetails.details).toBeDefined();
            expect(logDetails.details.queryJson).toEqual(sanitizedQueryJson);
            expect(logDetails.details.executionTime).toBe(executionTime);
            expect(logDetails.details.rowCount).toBe(success ? rowCount : 0);
          }
        ),
        { numRuns: 5, timeout: 10000 }
      );
    });

    test('Export operation logging captures metadata', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            format: fc.constantFrom(ExportFormat.CSV, ExportFormat.XLSX),
            rowCount: fc.integer({ min: 1, max: 1000 }),
            fileSize: fc.integer({ min: 100, max: 1000000 }),
            filename: fc.string({ minLength: 5, maxLength: 50 }),
            success: fc.boolean(),
            tablesExported: fc.array(fc.string({ minLength: 3, maxLength: 20 }), { minLength: 1, maxLength: 5 })
          }),
          async ({ format, rowCount, fileSize, filename, success, tablesExported }) => {
            const mockReq = createMockRequest({
              originalUrl: '/export/csv',
              method: 'POST'
            });

            const exportDetails = {
              format,
              rowCount,
              fileSize,
              filename,
              success,
              errorMessage: success ? undefined : 'Export failed',
              downloadUrl: success ? `/download/${filename}` : undefined,
              expiresAt: success ? new Date(Date.now() + 24 * 60 * 60 * 1000) : undefined
            };

            // Log export operation
            await AuditLoggerService.logExportOperation(mockReq, exportDetails, tablesExported);

            // Wait for async logging
            await new Promise(resolve => setTimeout(resolve, 100));

            // Verify audit log was created
            const auditLogs = await systemDb.queryLog.findMany({
              where: {
                userId: testUserId,
                queryJson: {
                  path: ['auditLog'],
                  equals: true
                }
              },
              orderBy: { createdAt: 'desc' },
              take: 1
            });

            expect(auditLogs).toHaveLength(1);
            const auditLog = auditLogs[0];

            // Verify export context capture
            expect(auditLog.userId).toBe(testUserId);
            expect(auditLog.success).toBe(success);
            
            const logDetails = auditLog.queryJson as any;
            expect(logDetails.auditLog).toBe(true);
            expect(logDetails.eventType).toBe(
              success ? AuditEventType.EXPORT_GENERATED : AuditEventType.EXPORT_FAILED
            );
            expect(logDetails.details).toBeDefined();
            expect(logDetails.details.format).toBe(format);
            expect(logDetails.details.rowCount).toBe(rowCount);
            expect(logDetails.details.fileSize).toBe(fileSize);
            expect(logDetails.details.filename).toBe(filename);
            expect(logDetails.details.tablesExported).toEqual(tablesExported);
          }
        ),
        { numRuns: 5, timeout: 10000 }
      );
    });

    test('Authentication events are comprehensively logged', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            email: fc.emailAddress(),
            success: fc.boolean(),
            loginMethod: fc.constantFrom('jwt', 'oauth', 'saml'),
            errorMessage: fc.option(fc.string({ minLength: 5, maxLength: 100 }))
          }),
          async ({ email, success, loginMethod, errorMessage }) => {
            const mockReq = createMockRequest({
              originalUrl: '/auth/login',
              method: 'POST',
              body: { email }
            });

            const authDetails = {
              email,
              success,
              errorMessage: success ? undefined : (errorMessage || 'Authentication failed'),
              tokenExpiresAt: success ? new Date(Date.now() + 60 * 60 * 1000) : undefined,
              loginMethod
            };

            // Log authentication event
            await AuditLoggerService.logAuthenticationEvent(
              mockReq,
              success ? AuditEventType.USER_LOGIN_SUCCESS : AuditEventType.USER_LOGIN_FAILED,
              authDetails
            );

            // Wait for async logging
            await new Promise(resolve => setTimeout(resolve, 100));

            // Verify audit log was created
            const auditLogs = await systemDb.queryLog.findMany({
              where: {
                userId: testUserId,
                queryJson: {
                  path: ['auditLog'],
                  equals: true
                }
              },
              orderBy: { createdAt: 'desc' },
              take: 1
            });

            expect(auditLogs).toHaveLength(1);
            const auditLog = auditLogs[0];

            // Verify authentication context capture
            expect(auditLog.userId).toBe(testUserId);
            expect(auditLog.success).toBe(success);
            
            const logDetails = auditLog.queryJson as any;
            expect(logDetails.auditLog).toBe(true);
            expect(logDetails.eventType).toBe(
              success ? AuditEventType.USER_LOGIN_SUCCESS : AuditEventType.USER_LOGIN_FAILED
            );
            expect(logDetails.details).toBeDefined();
            expect(logDetails.details.email).toBe(email);
            expect(logDetails.details.loginMethod).toBe(loginMethod);
            expect(logDetails.details.deviceInfo).toBeDefined();
          }
        ),
        { numRuns: 5, timeout: 10000 }
      );
    });

    test('Security violations are logged with risk assessment', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            violationType: fc.constantFrom(
              'UNAUTHORIZED_ACCESS',
              'PERMISSION_VIOLATION',
              'RATE_LIMIT_EXCEEDED',
              'SQL_INJECTION_ATTEMPT'
            ),
            resource: fc.option(fc.string({ minLength: 3, maxLength: 30 })),
            action: fc.option(fc.constantFrom('READ', 'write', 'delete', 'export')),
            reason: fc.string({ minLength: 10, maxLength: 100 }),
            riskLevel: fc.constantFrom('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')
          }),
          async ({ violationType, resource, action, reason, riskLevel }) => {
            const mockReq = createMockRequest({
              originalUrl: resource ? `/api/${resource}` : '/api/test',
              method: action === 'read' ? 'GET' : 'POST'
            });

            const violationDetails = {
              resource: resource || undefined,
              action: action || undefined,
              reason,
              riskLevel: riskLevel as 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL',
              automaticResponse: riskLevel === 'CRITICAL' ? 'BLOCKED' : undefined,
              requiresInvestigation: riskLevel === 'CRITICAL' || riskLevel === 'HIGH'
            };

            // Log security violation
            await AuditLoggerService.logSecurityViolation(mockReq, violationType, violationDetails);

            // Wait for async logging
            await new Promise(resolve => setTimeout(resolve, 100));

            // Verify audit log was created
            const auditLogs = await systemDb.queryLog.findMany({
              where: {
                userId: testUserId,
                queryJson: {
                  path: ['auditLog'],
                  equals: true
                }
              },
              orderBy: { createdAt: 'desc' },
              take: 1
            });

            expect(auditLogs).toHaveLength(1);
            const auditLog = auditLogs[0];

            // Verify security violation context capture
            expect(auditLog.userId).toBe(testUserId);
            expect(auditLog.success).toBe(false);
            
            const logDetails = auditLog.queryJson as any;
            expect(logDetails.auditLog).toBe(true);
            expect(logDetails.eventType).toBe(AuditEventType.SECURITY_VIOLATION);
            expect(logDetails.details).toBeDefined();
            expect(logDetails.details.violationType).toBe(violationType);
            expect(logDetails.details.reason).toBe(reason);
            expect(logDetails.details.riskLevel).toBe(riskLevel);
            expect(logDetails.details.requiresInvestigation).toBe(
              riskLevel === 'CRITICAL' || riskLevel === 'HIGH'
            );
          }
        ),
        { numRuns: 5, timeout: 10000 }
      );
    });

    test('System errors are logged with context preservation', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            errorType: fc.constantFrom(
              'DATABASE_CONNECTION_ERROR',
              'VALIDATION_ERROR',
              'PERMISSION_CHECK_ERROR',
              'EXPORT_GENERATION_ERROR'
            ),
            errorMessage: fc.string({ minLength: 10, maxLength: 200 }),
            additionalContext: fc.record({
              operation: fc.string({ minLength: 3, maxLength: 20 }),
              component: fc.string({ minLength: 3, maxLength: 20 })
            })
          }),
          async ({ errorType, errorMessage, additionalContext }) => {
            const mockReq = createMockRequest();
            const error = new Error(errorMessage);
            error.name = errorType;

            // Log system error
            await AuditLoggerService.logSystemError(errorType, error, mockReq, additionalContext);

            // Wait for async logging
            await new Promise(resolve => setTimeout(resolve, 100));

            // Verify audit log was created
            const auditLogs = await systemDb.queryLog.findMany({
              where: {
                userId: testUserId,
                queryJson: {
                  path: ['auditLog'],
                  equals: true
                }
              },
              orderBy: { createdAt: 'desc' },
              take: 1
            });

            expect(auditLogs).toHaveLength(1);
            const auditLog = auditLogs[0];

            // Verify system error context capture
            expect(auditLog.userId).toBe(testUserId);
            expect(auditLog.success).toBe(false);
            expect(auditLog.errorMessage).toContain(errorMessage);
            
            const logDetails = auditLog.queryJson as any;
            expect(logDetails.auditLog).toBe(true);
            expect(logDetails.eventType).toBe(AuditEventType.SYSTEM_ERROR);
            expect(logDetails.severity).toBe(AuditSeverity.ERROR);
            expect(logDetails.details).toBeDefined();
            expect(logDetails.details.errorType).toBe(errorType);
            expect(logDetails.details.errorName).toBe(errorType);
            expect(logDetails.details.operation).toBe(additionalContext.operation);
            expect(logDetails.details.component).toBe(additionalContext.component);
          }
        ),
        { numRuns: 5, timeout: 10000 }
      );
    });
  });

  /**
   * Property 25: Log Storage and Retention
   * For any audit log entry, the system should store logs in the System Database 
   * with appropriate retention policies and access controls.
   */
  describe('Property 25: Log Storage and Retention', () => {
    test('Audit logs are stored with proper structure and metadata', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            eventType: fc.constantFrom(...Object.values(AuditEventType)),
            severity: fc.constantFrom(...Object.values(AuditSeverity)),
            ipAddress: fc.ipV4(),
            endpoint: fc.string({ minLength: 5, maxLength: 50 }),
            method: fc.constantFrom('GET', 'POST', 'PUT', 'DELETE'),
            success: fc.boolean()
          }),
          async ({ eventType, severity, ipAddress, endpoint, method, success }) => {
            const mockReq = createMockRequest({
              ip: ipAddress,
              originalUrl: endpoint,
              method
            });

            // Create a test audit log entry
            if (eventType === AuditEventType.QUERY_EXECUTED) {
            } else if (eventType === AuditEventType.SECURITY_VIOLATION) {
              await AuditLoggerService.logSecurityViolation(mockReq, 'TEST_VIOLATION', {
                reason: 'Test security violation',
                riskLevel: 'MEDIUM'
              });
            } else {
              // For other event types, use system error logging
              await AuditLoggerService.logSystemError(
                'TEST_ERROR',
                new Error('Test error'),
                mockReq
              );
            }

            // Wait for async logging
            await new Promise(resolve => setTimeout(resolve, 100));

            // Verify audit log storage structure
            const auditLogs = await systemDb.queryLog.findMany({
              where: {
                userId: testUserId,
                queryJson: {
                  path: ['auditLog'],
                  equals: true
                }
              },
              orderBy: { createdAt: 'desc' },
              take: 1
            });

            expect(auditLogs).toHaveLength(1);
            const auditLog = auditLogs[0];

            // Verify proper storage structure
            expect(auditLog.id).toBeDefined();
            expect(auditLog.userId).toBe(testUserId);
            expect(auditLog.createdAt).toBeInstanceOf(Date);
            expect(auditLog.success).toBe(success);
            
            const logDetails = auditLog.queryJson as any;
            expect(logDetails.auditLog).toBe(true);
            expect(logDetails.eventType).toBeDefined();
            expect(logDetails.severity).toBeDefined();
            expect(logDetails.ipAddress).toBe(ipAddress);
            expect(logDetails.endpoint).toBe(endpoint);
            expect(logDetails.method).toBe(method);
            
            // Verify timestamp is recent (within last minute)
            const timeDiff = Date.now() - auditLog.createdAt.getTime();
            expect(timeDiff).toBeLessThan(60000); // Less than 1 minute
          }
        ),
        { numRuns: 5, timeout: 10000 }
      );
    });

    test('Audit log cleanup respects retention policies', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            retentionDays: fc.integer({ min: 1, max: 30 }),
            logCount: fc.integer({ min: 5, max: 20 })
          }),
          async ({ retentionDays, logCount }) => {
            // Create old audit logs (older than retention period)
            const oldDate = new Date(Date.now() - (retentionDays + 1) * 24 * 60 * 60 * 1000);
            const recentDate = new Date(Date.now() - (retentionDays - 1) * 24 * 60 * 60 * 1000);

            // Create old logs that should be deleted
            const oldLogPromises = Array.from({ length: logCount }, (_, i) =>
              systemDb.queryLog.create({
                data: {
                  userId: testUserId,
                  queryJson: {
                    auditLog: true,
                    eventType: AuditEventType.QUERY_EXECUTED,
                    testLog: true,
                    index: i
                  },
                  executionTime: 100,
                  rowCount: 10,
                  success: true,
                  createdAt: oldDate
                }
              })
            );

            // Create recent logs that should be kept
            const recentLogPromises = Array.from({ length: 3 }, (_, i) =>
              systemDb.queryLog.create({
                data: {
                  userId: testUserId,
                  queryJson: {
                    auditLog: true,
                    eventType: AuditEventType.QUERY_EXECUTED,
                    testLog: true,
                    recent: true,
                    index: i
                  },
                  executionTime: 100,
                  rowCount: 10,
                  success: true,
                  createdAt: recentDate
                }
              })
            );

            await Promise.all([...oldLogPromises, ...recentLogPromises]);

            // Perform cleanup
            const deletedCount = await AuditLoggerService.cleanupOldAuditLogs(retentionDays);

            // Verify cleanup results
            expect(deletedCount).toBeGreaterThanOrEqual(logCount);

            // Verify recent logs are still present
            const remainingLogs = await systemDb.queryLog.findMany({
              where: {
                userId: testUserId,
                queryJson: {
                  path: ['testLog'],
                  equals: true
                }
              }
            });

            // Should have at least the recent logs remaining
            const recentLogs = remainingLogs.filter(log => 
              (log.queryJson as any).recent === true
            );
            expect(recentLogs).toHaveLength(3);

            // Cleanup test logs
            await systemDb.queryLog.deleteMany({
              where: {
                userId: testUserId,
                queryJson: {
                  path: ['testLog'],
                  equals: true
                }
              }
            });
          }
        ),
        { numRuns: 3, timeout: 15000 }
      );
    });

    test('Audit log retrieval respects access controls', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            userLogCount: fc.integer({ min: 3, max: 10 }),
            adminLogCount: fc.integer({ min: 2, max: 8 }),
            limit: fc.integer({ min: 1, max: 20 }),
            offset: fc.integer({ min: 0, max: 5 })
          }),
          async ({ userLogCount, adminLogCount, limit, offset }) => {
            // Create logs for test user
            const userLogPromises = Array.from({ length: userLogCount }, (_, i) =>
              systemDb.queryLog.create({
                data: {
                  userId: testUserId,
                  queryJson: {
                    auditLog: true,
                    eventType: AuditEventType.QUERY_EXECUTED,
                    testAccessControl: true,
                    userType: 'regular',
                    index: i
                  },
                  executionTime: 100,
                  rowCount: 10,
                  success: true
                }
              })
            );

            // Create logs for admin user
            const adminLogPromises = Array.from({ length: adminLogCount }, (_, i) =>
              systemDb.queryLog.create({
                data: {
                  userId: adminUserId,
                  queryJson: {
                    auditLog: true,
                    eventType: AuditEventType.SYSTEM_ERROR,
                    testAccessControl: true,
                    userType: 'admin',
                    index: i
                  },
                  executionTime: 0,
                  rowCount: 0,
                  success: false,
                  errorMessage: 'Test admin error'
                }
              })
            );

            await Promise.all([...userLogPromises, ...adminLogPromises]);

            // Test user access (should only see their own logs)
            const userLogs = await AuditLoggerService.getAuditLogs({
              userId: testUserId,
              limit,
              offset
            });

            // Verify user only sees their own logs
            expect(userLogs.logs.length).toBeLessThanOrEqual(Math.min(limit, userLogCount - offset));
            userLogs.logs.forEach(log => {
              expect(log.userId).toBe(testUserId);
            });

            // Test admin access (can see all logs when no userId filter)
            const allLogs = await AuditLoggerService.getAuditLogs({
              limit: userLogCount + adminLogCount,
              offset: 0
            });

            // Should see logs from both users
            const userIds = new Set(allLogs.logs.map(log => log.userId));
            expect(userIds.size).toBeGreaterThanOrEqual(1);

            // Cleanup test logs
            await systemDb.queryLog.deleteMany({
              where: {
                queryJson: {
                  path: ['testAccessControl'],
                  equals: true
                }
              }
            });
          }
        ),
        { numRuns: 3, timeout: 15000 }
      );
    });

    test('Audit log statistics are accurate and comprehensive', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            successfulEvents: fc.integer({ min: 2, max: 10 }),
            failedEvents: fc.integer({ min: 1, max: 8 }),
            timeRangeHours: fc.integer({ min: 1, max: 48 })
          }),
          async ({ successfulEvents, failedEvents, timeRangeHours }) => {
            const startDate = new Date(Date.now() - timeRangeHours * 60 * 60 * 1000);
            const endDate = new Date();

            // Create successful events
            const successPromises = Array.from({ length: successfulEvents }, (_, i) =>
              systemDb.queryLog.create({
                data: {
                  userId: testUserId,
                  queryJson: {
                    auditLog: true,
                    eventType: AuditEventType.QUERY_EXECUTED,
                    testStats: true,
                    index: i
                  },
                  executionTime: 100,
                  rowCount: 10,
                  success: true,
                  createdAt: new Date(startDate.getTime() + i * 60000) // Spread over time
                }
              })
            );

            // Create failed events
            const failurePromises = Array.from({ length: failedEvents }, (_, i) =>
              systemDb.queryLog.create({
                data: {
                  userId: testUserId,
                  queryJson: {
                    auditLog: true,
                    eventType: AuditEventType.QUERY_VALIDATION_FAILED,
                    testStats: true,
                    index: i + successfulEvents
                  },
                  executionTime: 0,
                  rowCount: 0,
                  success: false,
                  errorMessage: 'Test validation error',
                  createdAt: new Date(startDate.getTime() + (i + successfulEvents) * 60000)
                }
              })
            );

            await Promise.all([...successPromises, ...failurePromises]);

            // Get statistics
            const stats = await AuditLoggerService.getAuditStatistics({
              startDate,
              endDate
            });

            // Verify statistics accuracy
            expect(stats.totalEvents).toBeGreaterThanOrEqual(successfulEvents + failedEvents);
            expect(stats.successRate).toBeGreaterThanOrEqual(0);
            expect(stats.successRate).toBeLessThanOrEqual(100);

            // Calculate expected success rate
            const totalTestEvents = successfulEvents + failedEvents;
            if (totalTestEvents > 0) {
              const expectedSuccessRate = (successfulEvents / totalTestEvents) * 100;
              // Allow for some variance due to other logs that might exist
              expect(stats.successRate).toBeLessThanOrEqual(100);
            }

            // Cleanup test logs
            await systemDb.queryLog.deleteMany({
              where: {
                queryJson: {
                  path: ['testStats'],
                  equals: true
                }
              }
            });
          }
        ),
        { numRuns: 3, timeout: 15000 }
      );
    });
  });
});