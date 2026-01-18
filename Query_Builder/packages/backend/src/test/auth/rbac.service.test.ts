import { describe, it, expect, beforeAll, afterAll, beforeEach, jest } from '@jest/globals';
import * as fc from 'fast-check';
import { RBACService } from '../../auth/rbac.service';
import { PermissionAction } from '../../generated/system-client';
import type { User, Role, Permission } from '../../generated/system-client';
import { generateValidTableName, generateValidRoleName, generateValidColumnName } from '../utils/generators';

// Mock the database clients
jest.mock('../../database/clients', () => ({
  systemDb: {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
    role: {
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      create: jest.fn(),
    },
    permission: {
      create: jest.fn(),
      deleteMany: jest.fn(),
    },
  },
}));

/**
 * Feature: query-builder-platform, Property 27: Hierarchical Permission Enforcement
 * 
 * For any permission check, the system should correctly evaluate table and column 
 * access based on user roles, including hierarchical role inheritance.
 * 
 * Validates: Requirements 7.3, 7.4, 7.5
 */

describe('RBAC Service Property Tests', () => {
  const mockSystemDb = require('../../database/clients').systemDb;

  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
    RBACService.clearCache();
  });

  // Test data generators
  const roleGenerator = fc.record({
    name: fc.constantFrom('admin', 'analyst', 'viewer', 'guest'),
    description: fc.option(fc.string({ maxLength: 200 })),
  });

  const userGenerator = (roleId: string) => fc.record({
    id: fc.uuid(),
    email: fc.emailAddress(),
    password: fc.string({ minLength: 8, maxLength: 100 }),
    firstName: fc.string({ minLength: 1, maxLength: 50 }),
    lastName: fc.string({ minLength: 1, maxLength: 50 }),
    roleId: fc.constant(roleId),
  });

  const permissionGenerator = (roleId: string) => fc.record({
    id: fc.uuid(),
    roleId: fc.constant(roleId),
    tableName: generateValidTableName(),
    columnName: fc.option(generateValidColumnName()),
    action: fc.constantFrom(PermissionAction.READ, PermissionAction.EXPORT),
  });

  it('should enforce hierarchical permissions correctly', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom('admin', 'analyst', 'viewer', 'guest'),
        generateValidTableName(),
        async (roleName, tableName) => {
          const roleId = 'role-' + roleName;
          const userId = 'user-' + roleName;

          // Mock user with role
          const mockUser = {
            id: userId,
            email: `${roleName}@test.com`,
            roleId,
            role: { id: roleId, name: roleName },
          };

          // Mock role with permissions
          const mockRole = {
            id: roleId,
            name: roleName,
            permissions: [
              {
                id: 'perm-1',
                roleId,
                tableName,
                columnName: null,
                action: PermissionAction.READ,
              },
            ],
          };

          // Mock guest role for inheritance
          const mockGuestRole = {
            id: 'guest-role',
            name: 'guest',
            permissions: [
              {
                id: 'guest-perm-1',
                roleId: 'guest-role',
                tableName,
                columnName: null,
                action: PermissionAction.READ,
              },
            ],
          };

          // Setup mocks to return the correct data
          mockSystemDb.user.findUnique.mockResolvedValue(mockUser);
          mockSystemDb.role.findUnique.mockImplementation((args: any) => {
            if (args?.where?.id === roleId) {
              return Promise.resolve(mockRole);
            }
            if (args?.where?.id === 'guest-role') {
              return Promise.resolve(mockGuestRole);
            }
            return Promise.resolve(null);
          });
          mockSystemDb.role.findFirst.mockImplementation((args: any) => {
            if (args?.where?.name?.equals === 'guest') {
              return Promise.resolve(mockGuestRole);
            }
            return Promise.resolve(null);
          });

          // Check table permission
          const result = await RBACService.checkTablePermission(userId, tableName, PermissionAction.READ);
          
          // Should be allowed since we mocked the permission
          expect(result.allowed).toBe(true);
          expect(result.reason).toBeUndefined();
        }
      ),
      { numRuns: 10 }
    );
  });

  it('should correctly validate table permissions', async () => {
    await fc.assert(
      fc.asyncProperty(
        roleGenerator,
        generateValidTableName(),
        fc.constantFrom(PermissionAction.READ, PermissionAction.EXPORT),
        async (roleData, tableName, action) => {
          const roleId = 'test-role-id';
          const userId = 'test-user-id';

          // Mock user with role
          const mockUser = {
            id: userId,
            email: 'test@example.com',
            roleId,
            role: { id: roleId, name: roleData.name },
          };

          // Mock role with permission for the requested action
          const mockRole = {
            id: roleId,
            name: roleData.name,
            permissions: [
              {
                id: 'perm-1',
                roleId,
                tableName,
                columnName: null,
                action,
              },
            ],
          };

          mockSystemDb.user.findUnique.mockResolvedValue(mockUser);
          mockSystemDb.role.findUnique.mockResolvedValue(mockRole);

          // Check permission for the granted action
          const result = await RBACService.checkTablePermission(userId, tableName, action);
          expect(result.allowed).toBe(true);
          expect(result.reason).toBeUndefined();

          // Check different action should fail (mock empty permissions)
          const otherAction = action === PermissionAction.READ ? PermissionAction.EXPORT : PermissionAction.READ;
          const mockRoleWithoutOtherAction = {
            ...mockRole,
            permissions: mockRole.permissions, // Only has the original action
          };
          
          mockSystemDb.role.findUnique.mockResolvedValue(mockRoleWithoutOtherAction);
          
          const otherResult = await RBACService.checkTablePermission(userId, tableName, otherAction);
          expect(otherResult.allowed).toBe(false);
          expect(otherResult.reason).toBeDefined();
        }
      ),
      { numRuns: 15 }
    );
  });

  it('should return correct user permissions with role hierarchy', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom('admin', 'analyst', 'viewer', 'guest'),
        async (roleName) => {
          const roleId = 'role-' + roleName;
          const userId = 'user-' + roleName;

          // Mock user with role
          const mockUser = {
            id: userId,
            email: `${roleName}@test.com`,
            roleId,
            role: { id: roleId, name: roleName },
          };

          // Mock role with permissions
          const mockRole = {
            id: roleId,
            name: roleName,
            permissions: [
              {
                id: 'perm-1',
                roleId,
                tableName: 'test_table',
                columnName: null,
                action: PermissionAction.READ,
              },
            ],
          };

          mockSystemDb.user.findUnique.mockResolvedValue(mockUser);
          mockSystemDb.role.findUnique.mockResolvedValue(mockRole);

          // Mock inherited roles
          const inheritedRoles = ['guest', 'viewer', 'analyst', 'admin'];
          const roleIndex = inheritedRoles.indexOf(roleName);
          
          for (let i = 0; i <= roleIndex; i++) {
            const inheritedRoleName = inheritedRoles[i];
            mockSystemDb.role.findFirst.mockResolvedValueOnce({
              id: `role-${inheritedRoleName}`,
              name: inheritedRoleName,
              permissions: [],
            });
          }

          // Get user permissions
          const permissions = await RBACService.getUserPermissions(userId);

          // Verify role hierarchy
          expect(permissions.roleHierarchy).toContain(roleId);
          expect(permissions.roleHierarchy.length).toBeGreaterThan(0);

          // Verify role-based capabilities
          if (roleName === 'admin') {
            expect(permissions.maxRowLimit).toBe(100000);
            expect(permissions.canExport).toBe(true);
            expect(permissions.canSaveQueries).toBe(true);
          } else if (roleName === 'analyst') {
            expect(permissions.maxRowLimit).toBe(50000);
            expect(permissions.canExport).toBe(true);
            expect(permissions.canSaveQueries).toBe(true);
          } else if (roleName === 'viewer') {
            expect(permissions.maxRowLimit).toBe(10000);
            expect(permissions.canExport).toBe(false);
            expect(permissions.canSaveQueries).toBe(true);
          } else { // guest
            expect(permissions.maxRowLimit).toBe(1000);
            expect(permissions.canExport).toBe(false);
            expect(permissions.canSaveQueries).toBe(false);
          }
        }
      ),
      { numRuns: 10 }
    );
  });

  it('should validate query permissions correctly', async () => {
    await fc.assert(
      fc.asyncProperty(
        roleGenerator,
        fc.array(generateValidTableName(), { minLength: 1, maxLength: 3 }),
        fc.array(
          fc.record({
            table: generateValidTableName(),
            column: generateValidColumnName(),
          }),
          { minLength: 1, maxLength: 5 }
        ),
        async (roleData, tables, columns) => {
          const roleId = 'test-role-id';
          const userId = 'test-user-id';

          // Mock user with role
          const mockUser = {
            id: userId,
            email: 'test@example.com',
            roleId,
            role: { id: roleId, name: roleData.name },
          };

          // Create permissions for all tables
          const permissions = tables.map(tableName => ({
            id: `perm-${tableName}`,
            roleId,
            tableName,
            columnName: null,
            action: PermissionAction.READ,
          }));

          const mockRole = {
            id: roleId,
            name: roleData.name,
            permissions,
          };

          mockSystemDb.user.findUnique.mockResolvedValue(mockUser);
          mockSystemDb.role.findUnique.mockResolvedValue(mockRole);

          // Validate query permissions
          const result = await RBACService.validateQueryPermissions(userId, tables, columns);
          
          // Should be allowed if all tables have permissions
          expect(result.allowed).toBe(true);
          expect(result.violations).toHaveLength(0);
        }
      ),
      { numRuns: 10 }
    );
  });

  it('should handle role inheritance correctly', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom('admin', 'analyst', 'viewer'),
        generateValidTableName(),
        async (roleName, tableName) => {
          const roleId = 'role-' + roleName;
          const userId = 'user-' + roleName;

          // Mock user with higher role
          const mockUser = {
            id: userId,
            email: `${roleName}@test.com`,
            roleId,
            role: { id: roleId, name: roleName },
          };

          // Mock user's role (without direct permission)
          const mockUserRole = {
            id: roleId,
            name: roleName,
            permissions: [],
          };

          // Mock guest role with permission
          const mockGuestRole = {
            id: 'guest-role',
            name: 'guest',
            permissions: [
              {
                id: 'guest-perm',
                roleId: 'guest-role',
                tableName,
                columnName: null,
                action: PermissionAction.READ,
              },
            ],
          };

          mockSystemDb.user.findUnique.mockResolvedValue(mockUser);
          mockSystemDb.role.findUnique.mockResolvedValue(mockUserRole);
          mockSystemDb.role.findFirst.mockResolvedValue(mockGuestRole);

          // Check if user inherits guest permissions
          const hasRole = await RBACService.hasRoleOrInherits(userId, 'guest');
          expect(hasRole).toBe(true);

          // Check table permission (should inherit from guest)
          const result = await RBACService.checkTablePermission(userId, tableName, PermissionAction.READ);
          expect(result.allowed).toBe(true);
        }
      ),
      { numRuns: 10 }
    );
  });

  it('should return accessible tables correctly', async () => {
    await fc.assert(
      fc.asyncProperty(
        roleGenerator,
        fc.array(generateValidTableName(), { minLength: 1, maxLength: 3 }),
        async (roleData, tableNames) => {
          const roleId = 'test-role-id';
          const userId = 'test-user-id';

          // Mock user with role
          const mockUser = {
            id: userId,
            email: 'test@example.com',
            roleId,
            role: { id: roleId, name: roleData.name },
          };

          // Create permissions for some tables
          const accessibleTables = tableNames.slice(0, Math.ceil(tableNames.length / 2));
          const permissions = accessibleTables.map(tableName => ({
            id: `perm-${tableName}`,
            roleId,
            tableName,
            columnName: null,
            action: PermissionAction.READ,
          }));

          const mockRole = {
            id: roleId,
            name: roleData.name,
            permissions,
          };

          mockSystemDb.user.findUnique.mockResolvedValue(mockUser);
          mockSystemDb.role.findUnique.mockResolvedValue(mockRole);

          // Get accessible tables
          const result = await RBACService.getAccessibleTables(userId);
          
          // Should include all tables with permissions
          for (const tableName of accessibleTables) {
            expect(result).toContain(tableName);
          }

          // Should not include tables without permissions
          const inaccessibleTables = tableNames.slice(Math.ceil(tableNames.length / 2));
          for (const tableName of inaccessibleTables) {
            expect(result).not.toContain(tableName);
          }
        }
      ),
      { numRuns: 10 }
    );
  });
});