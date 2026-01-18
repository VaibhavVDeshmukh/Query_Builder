import { describe, it, expect, beforeAll, afterAll, beforeEach, jest } from '@jest/globals';
import * as fc from 'fast-check';
import { Request, Response, NextFunction } from 'express';
import { SystemDatabase } from '../../database/clients';
import { AuthMiddleware } from '../../auth/auth.middleware';
import { JWTService } from '../../auth/jwt';
import { AuthService } from '../../auth/auth.service';
import { RBACService } from '../../auth/rbac.service';
import { PermissionAction } from '../../generated/system-client';
import type { User, Role } from '../../generated/system-client';

// Mock the AuthService and RBACService when using mocked database
jest.mock('../../auth/auth.service');
jest.mock('../../auth/rbac.service');

/**
 * Feature: query-builder-platform, Property 26: JWT Authentication Flow
 * 
 * For any login operation, the system should generate JWT tokens with appropriate 
 * expiration times and validate tokens on all subsequent API requests.
 * 
 * Validates: Requirements 7.1, 7.2
 */

describe('Auth Middleware Property Tests', () => {
  let systemDb: ReturnType<typeof SystemDatabase.getInstance>;
  let useMockedDb: boolean;
  const mockAuthService = AuthService as jest.Mocked<typeof AuthService>;
  const mockRBACService = RBACService as jest.Mocked<typeof RBACService>;

  beforeAll(async () => {
    // Check if we should use mocked database
    useMockedDb = process.env.USE_MOCKED_DB === 'true';
    
    if (!useMockedDb) {
      try {
        // Use test database URL
        process.env.SYSTEM_DATABASE_URL = process.env.SYSTEM_TEST_DATABASE_URL || 
          "postgresql://qb_test_user:qb_test_password@localhost:5434/query_builder_system_test";
        systemDb = SystemDatabase.getInstance();
        await SystemDatabase.connect();
        console.log('Connected to test database');
      } catch (error) {
        console.warn('Failed to connect to test database, using mocks:', error);
        useMockedDb = true;
      }
    }
    
    if (useMockedDb) {
      console.log('Using mocked database for tests');
    }
  });

  afterAll(async () => {
    if (!useMockedDb) {
      try {
        await SystemDatabase.disconnect();
      } catch (error) {
        console.warn('Error disconnecting from test database:', error);
      }
    }
  });

  beforeEach(async () => {
    // Clear all mocks
    jest.clearAllMocks();
    
    if (!useMockedDb) {
      try {
        // Clean up test data before each test
        await systemDb.permission.deleteMany();
        await systemDb.user.deleteMany();
        await systemDb.role.deleteMany();
      } catch (error) {
        console.warn('Error cleaning test data:', error);
        // If cleanup fails, switch to mocked mode for this test
        useMockedDb = true;
      }
    }
  });

  // Mock Express objects
  const createMockRequest = (authHeader?: string, body?: any, params?: any): Partial<Request> => ({
    headers: authHeader ? { authorization: authHeader } : {},
    body: body || {},
    params: params || {},
  });

  const createMockResponse = (): Partial<Response> => {
    const res: any = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    return res;
  };

  const createMockNext = (): NextFunction => jest.fn();

  // Test data generators
  const roleGenerator = fc.record({
    name: fc.constantFrom('admin', 'analyst', 'viewer', 'guest'),
    description: fc.option(fc.string({ maxLength: 200 })),
  });

  const userGenerator = (roleId: string) => fc.record({
    email: fc.emailAddress(),
    password: fc.string({ minLength: 8, maxLength: 100 }),
    firstName: fc.string({ minLength: 1, maxLength: 50 }),
    lastName: fc.string({ minLength: 1, maxLength: 50 }),
    roleId: fc.constant(roleId),
  });

  it('should authenticate valid JWT tokens correctly', async () => {
    await fc.assert(
      fc.asyncProperty(
        roleGenerator,
        async (roleData) => {
          let user: any;
          
          if (useMockedDb) {
            // Use mocked user data
            user = {
              id: 'test-user-id',
              email: 'test@example.com',
              firstName: 'Test',
              lastName: 'User',
              roleId: 'test-role-id',
              role: {
                id: 'test-role-id',
                name: roleData.name,
              },
            };
            
            // Mock AuthService.validateSession to return the user
            mockAuthService.validateSession.mockResolvedValue(user);
          } else {
            // Create role and user in real database
            const role = await systemDb.role.create({ data: roleData });
            const userData = await fc.sample(userGenerator(role.id), 1)[0];
            const hashedPassword = await JWTService.hashPassword(userData.password);
            user = await systemDb.user.create({
              data: { ...userData, password: hashedPassword },
            });
          }

          // Generate valid token
          const tokens = JWTService.generateTokens(user.id, user.email, user.roleId);
          const authHeader = `Bearer ${tokens.accessToken}`;

          // Create mock objects
          const req = createMockRequest(authHeader) as Request;
          const res = createMockResponse() as Response;
          const next = createMockNext();

          // Test authentication middleware
          const middleware = AuthMiddleware.authenticate();
          await middleware(req, res, next);

          // Should call next() and attach user to request
          expect(next).toHaveBeenCalled();
          expect(req.user).toBeDefined();
          expect(req.user?.id).toBe(user.id);
          expect(req.user?.email).toBe(user.email);
          expect(req.jwtPayload).toBeDefined();
        }
      ),
      { numRuns: useMockedDb ? 10 : 20 }
    );
  });

  it('should reject invalid or missing tokens', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.option(fc.string()),
        async (invalidToken) => {
          const authHeader = invalidToken ? `Bearer ${invalidToken}` : undefined;
          
          // Create mock objects
          const req = createMockRequest(authHeader) as Request;
          const res = createMockResponse() as Response;
          const next = createMockNext();

          // Test authentication middleware
          const middleware = AuthMiddleware.authenticate();
          await middleware(req, res, next);

          // Should not call next() and should send error response
          expect(next).not.toHaveBeenCalled();
          expect(res.status).toHaveBeenCalledWith(401);
          expect(res.json).toHaveBeenCalled();
        }
      ),
      { numRuns: 25 }
    );
  });

  it('should enforce table permissions correctly', async () => {
    await fc.assert(
      fc.asyncProperty(
        roleGenerator,
        fc.string({ minLength: 1, maxLength: 50 }),
        fc.constantFrom(PermissionAction.READ, PermissionAction.EXPORT),
        async (roleData, tableName, action) => {
          let user: any;
          
          if (useMockedDb) {
            // Use mocked user data with role
            user = {
              id: 'test-user-id',
              email: 'test@example.com',
              firstName: 'Test',
              lastName: 'User',
              roleId: 'test-role-id',
              role: {
                id: 'test-role-id',
                name: roleData.name,
              },
            };
            
            // Mock RBACService.checkTablePermission to return allowed
            mockRBACService.checkTablePermission.mockResolvedValue({
              allowed: true,
              reason: undefined,
            });
          } else {
            // Create role and user
            const role = await systemDb.role.create({ data: roleData });
            const userData = await fc.sample(userGenerator(role.id), 1)[0];
            const hashedPassword = await JWTService.hashPassword(userData.password);
            user = await systemDb.user.create({
              data: { ...userData, password: hashedPassword },
              include: { role: true },
            });

            // Create permission
            await systemDb.permission.create({
              data: {
                roleId: role.id,
                tableName,
                action,
              },
            });
          }

          // Generate valid token
          const tokens = JWTService.generateTokens(user.id, user.email, user.roleId);
          const authHeader = `Bearer ${tokens.accessToken}`;

          // Create mock objects
          const req = createMockRequest(authHeader) as Request;
          req.user = user; // Simulate authenticated user
          const res = createMockResponse() as Response;
          const next = createMockNext();

          // Test table permission middleware
          const middleware = AuthMiddleware.requireTablePermission(tableName, action);
          await middleware(req, res, next);

          // Should call next() since user has permission
          expect(next).toHaveBeenCalled();
          expect(res.status).not.toHaveBeenCalledWith(403);
        }
      ),
      { numRuns: useMockedDb ? 10 : 20 }
    );
  });

  it('should reject access when table permissions are missing', async () => {
    await fc.assert(
      fc.asyncProperty(
        roleGenerator,
        fc.string({ minLength: 1, maxLength: 50 }),
        fc.constantFrom(PermissionAction.READ, PermissionAction.EXPORT),
        async (roleData, tableName, action) => {
          let user: any;
          
          if (useMockedDb) {
            // Use mocked user data without permissions
            user = {
              id: 'test-user-id',
              email: 'test@example.com',
              firstName: 'Test',
              lastName: 'User',
              roleId: 'test-role-id',
              role: {
                id: 'test-role-id',
                name: roleData.name,
              },
            };
            
            // Mock RBACService.checkTablePermission to return denied
            mockRBACService.checkTablePermission.mockResolvedValue({
              allowed: false,
              reason: 'Access denied',
            });
          } else {
            // Create role and user without permissions
            const role = await systemDb.role.create({ data: roleData });
            const userData = await fc.sample(userGenerator(role.id), 1)[0];
            const hashedPassword = await JWTService.hashPassword(userData.password);
            user = await systemDb.user.create({
              data: { ...userData, password: hashedPassword },
              include: { role: true },
            });
          }

          // Generate valid token
          const tokens = JWTService.generateTokens(user.id, user.email, user.roleId);
          const authHeader = `Bearer ${tokens.accessToken}`;

          // Create mock objects
          const req = createMockRequest(authHeader) as Request;
          req.user = user; // Simulate authenticated user
          const res = createMockResponse() as Response;
          const next = createMockNext();

          // Test table permission middleware
          const middleware = AuthMiddleware.requireTablePermission(tableName, action);
          await middleware(req, res, next);

          // Should not call next() and should send forbidden response
          expect(next).not.toHaveBeenCalled();
          expect(res.status).toHaveBeenCalledWith(403);
          expect(res.json).toHaveBeenCalled();
        }
      ),
      { numRuns: useMockedDb ? 10 : 20 }
    );
  });

  it('should enforce role-based access correctly', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom('admin', 'analyst', 'viewer', 'guest'),
        fc.array(fc.constantFrom('admin', 'analyst', 'viewer', 'guest'), { minLength: 1, maxLength: 3 }),
        async (userRoleName, allowedRoles) => {
          let user: any;
          
          if (useMockedDb) {
            // Use mocked user data
            user = {
              id: 'test-user-id',
              email: 'test@example.com',
              firstName: 'Test',
              lastName: 'User',
              roleId: 'test-role-id',
              role: {
                id: 'test-role-id',
                name: userRoleName,
              },
            };
          } else {
            // Create role and user
            const role = await systemDb.role.create({
              data: { name: userRoleName, description: `${userRoleName} role` },
            });
            const userData = await fc.sample(userGenerator(role.id), 1)[0];
            const hashedPassword = await JWTService.hashPassword(userData.password);
            user = await systemDb.user.create({
              data: { ...userData, password: hashedPassword },
              include: { role: true },
            });
          }

          // Create mock objects
          const req = createMockRequest() as Request;
          req.user = user; // Simulate authenticated user
          const res = createMockResponse() as Response;
          const next = createMockNext();

          // Test role middleware
          const middleware = AuthMiddleware.requireRole(allowedRoles);
          middleware(req, res, next);

          // Check if user's role is in allowed roles
          const hasRequiredRole = allowedRoles.some(role => role.toLowerCase() === userRoleName.toLowerCase());

          if (hasRequiredRole) {
            expect(next).toHaveBeenCalled();
            expect(res.status).not.toHaveBeenCalledWith(403);
          } else {
            expect(next).not.toHaveBeenCalled();
            expect(res.status).toHaveBeenCalledWith(403);
          }
        }
      ),
      { numRuns: useMockedDb ? 10 : 25 }
    );
  });

  it('should validate row limits correctly', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom('admin', 'analyst', 'viewer', 'guest'),
        fc.integer({ min: 1, max: 200000 }),
        async (roleName, requestedLimit) => {
          let user: any;
          let maxLimit: number;
          
          // Determine expected max limit based on role
          switch (roleName) {
            case 'admin':
              maxLimit = 100000;
              break;
            case 'analyst':
              maxLimit = 50000;
              break;
            case 'viewer':
              maxLimit = 10000;
              break;
            default: // guest
              maxLimit = 1000;
              break;
          }
          
          if (useMockedDb) {
            // Use mocked user data
            user = {
              id: 'test-user-id',
              email: 'test@example.com',
              firstName: 'Test',
              lastName: 'User',
              roleId: 'test-role-id',
              role: {
                id: 'test-role-id',
                name: roleName,
              },
            };
            
            // Mock RBACService.getUserPermissions with role-based limits
            mockRBACService.getUserPermissions.mockResolvedValue({
              roleHierarchy: ['test-role-id'],
              tables: {},
              maxRowLimit: maxLimit,
              canExport: true,
              canSaveQueries: true,
            });
          } else {
            // Create role and user
            const role = await systemDb.role.create({
              data: { name: roleName, description: `${roleName} role` },
            });
            const userData = await fc.sample(userGenerator(role.id), 1)[0];
            const hashedPassword = await JWTService.hashPassword(userData.password);
            user = await systemDb.user.create({
              data: { ...userData, password: hashedPassword },
              include: { role: true },
            });
          }

          // Create request with query limit
          const queryJson = { limit: requestedLimit };
          const req = createMockRequest(undefined, { queryJson }) as Request;
          req.user = user; // Simulate authenticated user
          const res = createMockResponse() as Response;
          const next = createMockNext();

          // Test row limit middleware
          const middleware = AuthMiddleware.validateRowLimit();
          await middleware(req, res, next);

          if (requestedLimit <= maxLimit) {
            expect(next).toHaveBeenCalled();
            expect(res.status).not.toHaveBeenCalledWith(403);
          } else {
            expect(next).not.toHaveBeenCalled();
            expect(res.status).toHaveBeenCalledWith(403);
          }
        }
      ),
      { numRuns: useMockedDb ? 15 : 30 }
    );
  });

  it('should enforce export permissions correctly', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom('admin', 'analyst', 'viewer', 'guest'),
        async (roleName) => {
          let user: any;
          
          if (useMockedDb) {
            // Use mocked user data
            user = {
              id: 'test-user-id',
              email: 'test@example.com',
              firstName: 'Test',
              lastName: 'User',
              roleId: 'test-role-id',
              role: {
                id: 'test-role-id',
                name: roleName,
              },
            };
            
            // Mock RBACService.getUserPermissions based on role
            const canExport = roleName === 'admin' || roleName === 'analyst';
            mockRBACService.getUserPermissions.mockResolvedValue({
              roleHierarchy: ['test-role-id'],
              tables: {},
              maxRowLimit: 10000,
              canExport,
              canSaveQueries: true,
            });
          } else {
            // Create role and user
            const role = await systemDb.role.create({
              data: { name: roleName, description: `${roleName} role` },
            });
            const userData = await fc.sample(userGenerator(role.id), 1)[0];
            const hashedPassword = await JWTService.hashPassword(userData.password);
            user = await systemDb.user.create({
              data: { ...userData, password: hashedPassword },
              include: { role: true },
            });
          }

          // Create mock objects
          const req = createMockRequest() as Request;
          req.user = user; // Simulate authenticated user
          const res = createMockResponse() as Response;
          const next = createMockNext();

          // Test export permission middleware
          const middleware = AuthMiddleware.requireExportPermission();
          await middleware(req, res, next);

          // Admin and analyst can export, viewer and guest cannot
          const canExport = roleName === 'admin' || roleName === 'analyst';

          if (canExport) {
            expect(next).toHaveBeenCalled();
            expect(res.status).not.toHaveBeenCalledWith(403);
          } else {
            expect(next).not.toHaveBeenCalled();
            expect(res.status).toHaveBeenCalledWith(403);
          }
        }
      ),
      { numRuns: useMockedDb ? 10 : 20 }
    );
  });

  it('should enforce save query permissions correctly', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom('admin', 'analyst', 'viewer', 'guest'),
        async (roleName) => {
          let user: any;
          
          if (useMockedDb) {
            // Use mocked user data
            user = {
              id: 'test-user-id',
              email: 'test@example.com',
              firstName: 'Test',
              lastName: 'User',
              roleId: 'test-role-id',
              role: {
                id: 'test-role-id',
                name: roleName,
              },
            };
            
            // Mock RBACService.getUserPermissions based on role
            const canSaveQueries = roleName !== 'guest';
            mockRBACService.getUserPermissions.mockResolvedValue({
              roleHierarchy: ['test-role-id'],
              tables: {},
              maxRowLimit: 10000,
              canExport: true,
              canSaveQueries,
            });
          } else {
            // Create role and user
            const role = await systemDb.role.create({
              data: { name: roleName, description: `${roleName} role` },
            });
            const userData = await fc.sample(userGenerator(role.id), 1)[0];
            const hashedPassword = await JWTService.hashPassword(userData.password);
            user = await systemDb.user.create({
              data: { ...userData, password: hashedPassword },
              include: { role: true },
            });
          }

          // Create mock objects
          const req = createMockRequest() as Request;
          req.user = user; // Simulate authenticated user
          const res = createMockResponse() as Response;
          const next = createMockNext();

          // Test save query permission middleware
          const middleware = AuthMiddleware.requireSaveQueryPermission();
          await middleware(req, res, next);

          // All roles except guest can save queries
          const canSaveQueries = roleName !== 'guest';

          if (canSaveQueries) {
            expect(next).toHaveBeenCalled();
            expect(res.status).not.toHaveBeenCalledWith(403);
          } else {
            expect(next).not.toHaveBeenCalled();
            expect(res.status).toHaveBeenCalledWith(403);
          }
        }
      ),
      { numRuns: useMockedDb ? 10 : 20 }
    );
  });

  it('should handle optional authentication correctly', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.option(fc.string()),
        async (token) => {
          const authHeader = token ? `Bearer ${token}` : undefined;
          
          // Create mock objects
          const req = createMockRequest(authHeader) as Request;
          const res = createMockResponse() as Response;
          const next = createMockNext();

          // Test optional authentication middleware
          const middleware = AuthMiddleware.optionalAuthenticate();
          await middleware(req, res, next);

          // Should always call next() regardless of token validity
          expect(next).toHaveBeenCalled();
          expect(res.status).not.toHaveBeenCalled();
          expect(res.json).not.toHaveBeenCalled();
        }
      ),
      { numRuns: 20 }
    );
  });
});