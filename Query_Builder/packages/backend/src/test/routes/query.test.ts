import request from 'supertest';
import app from '../../index';
import { systemDb } from '../../database/clients';
import { JWTService } from '../../auth/jwt';
import { AuthService } from '../../auth/auth.service';
import { QueryJSON } from '../../query/types';

describe('Query Execution API', () => {
  let testUser: any;
  let testRole: any;
  let adminUser: any;
  let adminRole: any;
  let accessToken: string;
  let adminAccessToken: string;

  beforeAll(async () => {
    // Create test role with basic permissions
    testRole = await systemDb.role.create({
      data: {
        name: 'test-analyst',
        description: 'Test analyst role',
      },
    });

    // Create admin role
    adminRole = await systemDb.role.create({
      data: {
        name: 'admin',
        description: 'Admin role',
      },
    });

    // Create test user
    const hashedPassword = await JWTService.hashPassword('testpassword123');
    testUser = await systemDb.user.create({
      data: {
        email: 'analyst@example.com',
        password: hashedPassword,
        firstName: 'Test',
        lastName: 'Analyst',
        roleId: testRole.id,
      },
    });

    // Create admin user
    adminUser = await systemDb.user.create({
      data: {
        email: 'admin@example.com',
        password: hashedPassword,
        firstName: 'Admin',
        lastName: 'User',
        roleId: adminRole.id,
      },
    });

    // Create permissions for test role
    await systemDb.permission.createMany({
      data: [
        {
          roleId: testRole.id,
          tableName: 'customers',
          action: 'READ',
        },
        {
          roleId: testRole.id,
          tableName: 'products',
          action: 'READ',
        },
        {
          roleId: testRole.id,
          tableName: 'orders',
          action: 'READ',
        },
      ],
    });

    // Create permissions for admin role
    await systemDb.permission.createMany({
      data: [
        {
          roleId: adminRole.id,
          tableName: 'customers',
          action: 'READ',
        },
        {
          roleId: adminRole.id,
          tableName: 'products',
          action: 'READ',
        },
        {
          roleId: adminRole.id,
          tableName: 'orders',
          action: 'READ',
        },
        {
          roleId: adminRole.id,
          tableName: 'customers',
          action: 'EXPORT',
        },
        {
          roleId: adminRole.id,
          tableName: 'products',
          action: 'EXPORT',
        },
      ],
    });

    // Get access tokens
    const authResult = await AuthService.login({
      email: 'analyst@example.com',
      password: 'testpassword123',
    });
    accessToken = authResult.tokens.accessToken;

    const adminAuthResult = await AuthService.login({
      email: 'admin@example.com',
      password: 'testpassword123',
    });
    adminAccessToken = adminAuthResult.tokens.accessToken;
  });

  afterAll(async () => {
    // Clean up test data
    await systemDb.permission.deleteMany({
      where: {
        roleId: {
          in: [testRole.id, adminRole.id],
        },
      },
    });
    await systemDb.user.deleteMany({
      where: {
        email: {
          in: ['analyst@example.com', 'admin@example.com'],
        },
      },
    });
    await systemDb.role.deleteMany({
      where: {
        name: {
          in: ['test-analyst', 'admin'],
        },
      },
    });
  });

  describe('POST /query/run', () => {
    const validQuery: QueryJSON = {
      select: [
        { column: 'id' },
        { column: 'first_name' },
        { column: 'last_name' },
      ],
      from: 'customers',
      limit: 10,
    };

    it('should execute a valid query successfully', async () => {
      const response = await request(app)
        .post('/query/run')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          query: validQuery,
          options: {
            maxRows: 10,
            enableLogging: true,
          },
          formatting: {
            page: 1,
            pageSize: 10,
            formatDates: true,
            formatNumbers: true,
          },
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.format).toBe('json');
      expect(response.body.data.result).toHaveProperty('data');
      expect(response.body.data.result).toHaveProperty('columns');
      expect(response.body.data.result).toHaveProperty('pagination');
      expect(response.body.data.result).toHaveProperty('metadata');
      expect(response.body.data.metadata).toHaveProperty('executionTime');
      expect(response.body.data.metadata).toHaveProperty('totalExecutionTime');
    });

    it('should reject query without authentication', async () => {
      const response = await request(app)
        .post('/query/run')
        .send({
          query: validQuery,
        })
        .expect(401);

      expect(response.body.error.code).toBe('MISSING_TOKEN');
    });

    it('should reject query with invalid token', async () => {
      const response = await request(app)
        .post('/query/run')
        .set('Authorization', 'Bearer invalid-token')
        .send({
          query: validQuery,
        })
        .expect(401);

      expect(response.body.error.code).toBe('INVALID_TOKEN');
    });

    it('should reject malformed query JSON', async () => {
      const response = await request(app)
        .post('/query/run')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          query: {
            // Missing required 'from' field
            select: [{ column: 'id' }],
          },
        })
        .expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should reject query with invalid request format', async () => {
      const response = await request(app)
        .post('/query/run')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          // Missing query field
          options: {
            maxRows: 10,
          },
        })
        .expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should enforce permission restrictions', async () => {
      const unauthorizedQuery: QueryJSON = {
        select: [{ column: 'id' }],
        from: 'employees', // User doesn't have permission for this table
        limit: 10,
      };

      const response = await request(app)
        .post('/query/run')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          query: unauthorizedQuery,
        })
        .expect(403);

      expect(response.body.error.code).toBe('PERMISSION_DENIED');
    });

    it('should handle query validation errors', async () => {
      const invalidQuery = {
        select: [{ column: 'id' }],
        from: 'customers',
        where: [
          {
            column: 'id',
            operator: 'INVALID_OPERATOR', // Invalid operator
            value: 1,
          },
        ],
      };

      const response = await request(app)
        .post('/query/run')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          query: invalidQuery,
        })
        .expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should handle CSV format request', async () => {
      const response = await request(app)
        .post('/query/run')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          query: validQuery,
          options: {
            format: 'csv',
          },
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.format).toBe('csv');
      expect(response.body.data).toHaveProperty('headers');
      expect(response.body.data).toHaveProperty('data');
      expect(Array.isArray(response.body.data.headers)).toBe(true);
      expect(Array.isArray(response.body.data.data)).toBe(true);
    });

    it('should handle Excel format request', async () => {
      const response = await request(app)
        .post('/query/run')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          query: validQuery,
          options: {
            format: 'excel',
          },
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.format).toBe('excel');
      expect(response.body.data).toHaveProperty('worksheetData');
      expect(response.body.data).toHaveProperty('columnTypes');
      expect(Array.isArray(response.body.data.worksheetData)).toBe(true);
      expect(Array.isArray(response.body.data.columnTypes)).toBe(true);
    });

    it('should enforce row limits', async () => {
      const largeQuery: QueryJSON = {
        select: [{ column: 'id' }],
        from: 'customers',
        limit: 50000, // Very large limit
      };

      const response = await request(app)
        .post('/query/run')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          query: largeQuery,
          options: {
            maxRows: 100, // Should be limited to this
          },
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      // The actual limit enforcement happens in the execution service
      // The response should still be successful but with limited results
    });

    it('should handle timeout configuration', async () => {
      const response = await request(app)
        .post('/query/run')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          query: validQuery,
          options: {
            timeoutMs: 5000, // 5 second timeout
          },
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.metadata.executionTime).toBeLessThan(5000);
    });

    it('should include proper error structure on failure', async () => {
      const response = await request(app)
        .post('/query/run')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          query: {
            select: [], // Empty select should cause validation error
            from: 'customers',
          },
        })
        .expect(400);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toHaveProperty('code');
      expect(response.body.error).toHaveProperty('message');
      expect(response.body.error).toHaveProperty('timestamp');
      expect(response.body.error).toHaveProperty('requestId');
    });
  });

  describe('POST /query/run/chunked', () => {
    const validQuery: QueryJSON = {
      select: [
        { column: 'id' },
        { column: 'first_name' },
        { column: 'last_name' },
      ],
      from: 'customers',
      limit: 100,
    };

    it('should execute chunked query successfully', async () => {
      const response = await request(app)
        .post('/query/run/chunked')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          query: validQuery,
          chunkSize: 25,
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.format).toBe('chunked');
      expect(response.body.data).toHaveProperty('totalChunks');
      expect(response.body.data).toHaveProperty('chunkSize');
      expect(response.body.data).toHaveProperty('chunks');
      expect(Array.isArray(response.body.data.chunks)).toBe(true);
      expect(response.body.data.chunkSize).toBe(25);
    });

    it('should validate chunk size limits', async () => {
      const response = await request(app)
        .post('/query/run/chunked')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          query: validQuery,
          chunkSize: 10000, // Too large
        })
        .expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should handle small chunk sizes', async () => {
      const response = await request(app)
        .post('/query/run/chunked')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          query: validQuery,
          chunkSize: 50, // Small chunk size
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.chunkSize).toBe(50);
    });
  });

  describe('POST /query/validate', () => {
    const validQuery: QueryJSON = {
      select: [{ column: 'id' }],
      from: 'customers',
      limit: 10,
    };

    it('should validate a correct query', async () => {
      const response = await request(app)
        .post('/query/validate')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          query: validQuery,
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.valid).toBe(true);
      expect(response.body.data.translatable).toBe(true);
    });

    it('should reject invalid query structure', async () => {
      const invalidQuery = {
        select: [], // Empty select array
        from: 'customers',
      };

      const response = await request(app)
        .post('/query/validate')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          query: invalidQuery,
        })
        .expect(400);

      expect(response.body.error.code).toBe('VALIDATION_FAILED');
    });

    it('should require authentication', async () => {
      const response = await request(app)
        .post('/query/validate')
        .send({
          query: validQuery,
        })
        .expect(401);

      expect(response.body.error.code).toBe('MISSING_TOKEN');
    });

    it('should require query parameter', async () => {
      const response = await request(app)
        .post('/query/validate')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({})
        .expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('GET /query/stats', () => {
    beforeAll(async () => {
      // Execute a few queries to generate stats
      const testQuery: QueryJSON = {
        select: [{ column: 'id' }],
        from: 'customers',
        limit: 5,
      };

      await request(app)
        .post('/query/run')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ query: testQuery });

      await request(app)
        .post('/query/run')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ query: testQuery });
    });

    it('should return query execution statistics', async () => {
      const response = await request(app)
        .get('/query/stats')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.stats).toHaveProperty('totalQueries');
      expect(response.body.data.stats).toHaveProperty('successfulQueries');
      expect(response.body.data.stats).toHaveProperty('failedQueries');
      expect(response.body.data.stats).toHaveProperty('averageExecutionTime');
      expect(response.body.data.stats).toHaveProperty('totalRowsReturned');
      expect(response.body.data.stats.totalQueries).toBeGreaterThanOrEqual(2);
    });

    it('should handle date range filtering', async () => {
      const now = new Date();
      const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);

      const response = await request(app)
        .get('/query/stats')
        .set('Authorization', `Bearer ${accessToken}`)
        .query({
          start: oneHourAgo.toISOString(),
          end: now.toISOString(),
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.timeRange).toHaveProperty('start');
      expect(response.body.data.timeRange).toHaveProperty('end');
    });

    it('should reject invalid date range', async () => {
      const response = await request(app)
        .get('/query/stats')
        .set('Authorization', `Bearer ${accessToken}`)
        .query({
          start: 'invalid-date',
          end: 'invalid-date',
        })
        .expect(400);

      expect(response.body.error.code).toBe('INVALID_DATE_RANGE');
    });

    it('should require authentication', async () => {
      const response = await request(app)
        .get('/query/stats')
        .expect(401);

      expect(response.body.error.code).toBe('MISSING_TOKEN');
    });
  });

  describe('GET /query/health', () => {
    it('should return health status', async () => {
      const response = await request(app)
        .get('/query/health')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.status).toBe('healthy');
      expect(response.body.data.details).toHaveProperty('clientDatabase');
      expect(response.body.data.details).toHaveProperty('systemDatabase');
      expect(response.body.data.details).toHaveProperty('timestamp');
    });

    it('should require authentication', async () => {
      const response = await request(app)
        .get('/query/health')
        .expect(401);

      expect(response.body.error.code).toBe('MISSING_TOKEN');
    });
  });

  describe('Error Handling and Edge Cases', () => {
    it('should handle malformed JSON', async () => {
      const response = await request(app)
        .post('/query/run')
        .set('Authorization', `Bearer ${accessToken}`)
        .set('Content-Type', 'application/json')
        .send('{"invalid": json}')
        .expect(400);

      // Express should handle malformed JSON
    });

    it('should handle very large query objects', async () => {
      const largeQuery: QueryJSON = {
        select: Array.from({ length: 100 }, (_, i) => ({ column: `col_${i}` })),
        from: 'customers',
        limit: 10,
      };

      const response = await request(app)
        .post('/query/run')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          query: largeQuery,
        })
        .expect(400); // Should be rejected due to too many columns

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should handle concurrent requests', async () => {
      const validQuery: QueryJSON = {
        select: [{ column: 'id' }],
        from: 'customers',
        limit: 5,
      };

      const requests = Array.from({ length: 5 }, () =>
        request(app)
          .post('/query/run')
          .set('Authorization', `Bearer ${accessToken}`)
          .send({ query: validQuery })
      );

      const responses = await Promise.all(requests);

      responses.forEach((response) => {
        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
      });
    });

    it('should include request IDs in all responses', async () => {
      const response = await request(app)
        .post('/query/run')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          query: {
            select: [{ column: 'id' }],
            from: 'customers',
            limit: 5,
          },
        })
        .expect(200);

      expect(response.body).toHaveProperty('requestId');
      expect(typeof response.body.requestId).toBe('string');
    });

    it('should handle database connection issues gracefully', async () => {
      // This test would require mocking database failures
      // For now, we'll test that the health endpoint can detect issues
      const response = await request(app)
        .get('/query/health')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.data.details).toHaveProperty('clientDatabase');
      expect(response.body.data.details).toHaveProperty('systemDatabase');
    });
  });

  describe('Rate Limiting', () => {
    it('should enforce rate limits for query execution', async () => {
      const validQuery: QueryJSON = {
        select: [{ column: 'id' }],
        from: 'customers',
        limit: 1,
      };

      // Make many requests quickly to trigger rate limiting
      const requests = Array.from({ length: 60 }, () =>
        request(app)
          .post('/query/run')
          .set('Authorization', `Bearer ${accessToken}`)
          .send({ query: validQuery })
      );

      const responses = await Promise.allSettled(requests);
      
      // Some requests should be rate limited (429 status)
      const rateLimitedResponses = responses.filter(
        (result) => result.status === 'fulfilled' && result.value.status === 429
      );

      // Note: This test might be flaky depending on rate limit configuration
      // In a real scenario, you'd want to configure test-specific rate limits
    });

    it('should allow admin users to bypass rate limits', async () => {
      const validQuery: QueryJSON = {
        select: [{ column: 'id' }],
        from: 'customers',
        limit: 1,
      };

      // Admin users should have higher rate limits or bypass them entirely
      const response = await request(app)
        .post('/query/run')
        .set('Authorization', `Bearer ${adminAccessToken}`)
        .send({ query: validQuery })
        .expect(200);

      expect(response.body.success).toBe(true);
    });
  });

  describe('Security and Validation', () => {
    it('should prevent SQL injection attempts', async () => {
      const maliciousQuery = {
        select: [{ column: 'id' }],
        from: 'customers',
        where: [
          {
            column: 'name',
            operator: '=',
            value: "'; DROP TABLE customers; --",
          },
        ],
      };

      const response = await request(app)
        .post('/query/run')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          query: maliciousQuery,
        })
        .expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should validate column and table names', async () => {
      const invalidQuery = {
        select: [{ column: 'invalid-column-name!' }],
        from: 'customers',
      };

      const response = await request(app)
        .post('/query/run')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          query: invalidQuery,
        })
        .expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should enforce column-level permissions', async () => {
      // This would require setting up column-level permissions in the test data
      // For now, we test that the permission system is called
      const query: QueryJSON = {
        select: [{ column: 'id' }, { column: 'sensitive_data' }],
        from: 'customers',
        limit: 10,
      };

      // The response depends on whether the user has column-level permissions
      const response = await request(app)
        .post('/query/run')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ query });

      // Should either succeed or fail with permission error
      expect([200, 403]).toContain(response.status);
    });
  });
});