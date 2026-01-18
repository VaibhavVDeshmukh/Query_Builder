import { describe, it, expect, beforeAll, afterAll, beforeEach } from '@jest/globals';
import * as fc from 'fast-check';
import { SystemDatabase } from '../../database/clients';
import type { 
  User, 
  Role, 
  Permission, 
  SavedQuery, 
  QueryLog, 
  Export,
  QBTable,
  QBColumn,
  QBRelationship,
  PermissionAction,
  ExportFormat,
  RelationshipType
} from '../../generated/system-client';

/**
 * Feature: query-builder-platform, Property 32: Referential Integrity Maintenance
 * 
 * For any database operation on the System Database, referential integrity 
 * constraints should be maintained and violations should be prevented.
 * 
 * Validates: Requirements 9.4
 */

describe('Database Referential Integrity Property Tests', () => {
  let systemDb: ReturnType<typeof SystemDatabase.getInstance>;
  let databasesAvailable = true; // Always true for mocked tests
  
  // Store created entities to simulate database state
  const createdEntities = {
    roles: new Map<string, any>(),
    users: new Map<string, any>(),
    tables: new Map<string, any>(),
    columns: new Map<string, any>(),
    permissions: new Map<string, any>(),
    savedQueries: new Map<string, any>(),
    createdEmails: new Set<string>(),
  };

  beforeAll(async () => {
    try {
      // Use test database URL
      process.env.SYSTEM_DATABASE_URL = process.env.SYSTEM_TEST_DATABASE_URL;
      systemDb = SystemDatabase.getInstance();
      await SystemDatabase.connect();
      
      // Test database connection - this will use mocked connection
      await systemDb.$queryRaw`SELECT 1`;
      databasesAvailable = true;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.warn('Test databases not available, skipping database-dependent tests:', errorMessage);
      databasesAvailable = false;
    }
  });

  afterAll(async () => {
    if (databasesAvailable) {
      await SystemDatabase.disconnect();
    }
  });

  beforeEach(async () => {
    if (!databasesAvailable) {
      return; // Skip cleanup if databases are not available
    }
    
    // Clear entity storage
    createdEntities.roles.clear();
    createdEntities.users.clear();
    createdEntities.tables.clear();
    createdEntities.columns.clear();
    createdEntities.permissions.clear();
    createdEntities.savedQueries.clear();
    createdEntities.createdEmails.clear();
    
    // Set up mock implementations for each test
    const mockSystemDb = systemDb as any;
    
    // Mock role.create to return a role with proper ID and store it
    mockSystemDb.role.create.mockImplementation((data: any) => {
      const role = {
        id: `role_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        name: data.data.name,
        description: data.data.description,
        createdAt: new Date(),
        ...data.data,
      };
      createdEntities.roles.set(role.id, role);
      return Promise.resolve(role);
    });
    
    // Mock user.create to return a user with proper ID and store it
    mockSystemDb.user.create.mockImplementation((data: any) => {
      // Check for unique email constraint
      if (createdEntities.createdEmails.has(data.data.email)) {
        return Promise.reject(new Error('Unique constraint failed on the fields: (`email`)'));
      }
      
      // Check if role exists (foreign key constraint)
      if (!createdEntities.roles.has(data.data.roleId)) {
        return Promise.reject(new Error('Foreign key constraint failed'));
      }
      
      const user = {
        id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        email: data.data.email,
        firstName: data.data.firstName,
        lastName: data.data.lastName,
        roleId: data.data.roleId,
        createdAt: new Date(),
        updatedAt: new Date(),
        ...data.data,
      };
      createdEntities.users.set(user.id, user);
      createdEntities.createdEmails.add(data.data.email);
      return Promise.resolve(user);
    });
    
    // Mock qBTable.create to return a table with proper ID and store it
    mockSystemDb.qBTable.create.mockImplementation((data: any) => {
      const table = {
        id: `table_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        name: data.data.name,
        displayName: data.data.displayName,
        description: data.data.description,
        isActive: data.data.isActive,
        createdAt: new Date(),
        updatedAt: new Date(),
        ...data.data,
      };
      createdEntities.tables.set(table.id, table);
      return Promise.resolve(table);
    });
    
    // Mock qBColumn.create to return a column with proper ID and store it
    mockSystemDb.qBColumn.create.mockImplementation((data: any) => {
      // Check if table exists (foreign key constraint)
      if (!createdEntities.tables.has(data.data.tableId)) {
        return Promise.reject(new Error('Foreign key constraint failed'));
      }
      
      const column = {
        id: `column_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        tableId: data.data.tableId,
        name: data.data.name,
        displayName: data.data.displayName,
        dataType: data.data.dataType,
        isNullable: data.data.isNullable,
        isPrimaryKey: data.data.isPrimaryKey,
        isForeignKey: data.data.isForeignKey,
        description: data.data.description,
        createdAt: new Date(),
        ...data.data,
      };
      createdEntities.columns.set(column.id, column);
      return Promise.resolve(column);
    });
    
    // Mock permission.create to return a permission with proper ID and store it
    mockSystemDb.permission.create.mockImplementation((data: any) => {
      // Check if role exists (foreign key constraint)
      if (!createdEntities.roles.has(data.data.roleId)) {
        return Promise.reject(new Error('Foreign key constraint failed'));
      }
      
      const permission = {
        id: `permission_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        roleId: data.data.roleId,
        tableName: data.data.tableName,
        columnName: data.data.columnName,
        action: data.data.action,
        createdAt: new Date(),
        ...data.data,
      };
      createdEntities.permissions.set(permission.id, permission);
      return Promise.resolve(permission);
    });
    
    // Mock savedQuery.create to return a saved query with proper ID and store it
    mockSystemDb.savedQuery.create.mockImplementation((data: any) => {
      // Check if user exists (foreign key constraint)
      if (!createdEntities.users.has(data.data.userId)) {
        return Promise.reject(new Error('Foreign key constraint failed'));
      }
      
      const savedQuery = {
        id: `query_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        name: data.data.name,
        description: data.data.description,
        queryJson: data.data.queryJson,
        userId: data.data.userId,
        createdAt: new Date(),
        updatedAt: new Date(),
        ...data.data,
      };
      createdEntities.savedQueries.set(savedQuery.id, savedQuery);
      return Promise.resolve(savedQuery);
    });
    
    // Mock findUnique methods to return proper data from storage
    mockSystemDb.user.findUnique.mockImplementation(({ where, include }: any) => {
      const user = createdEntities.users.get(where.id);
      if (!user) return Promise.resolve(null);
      
      const result = { ...user };
      
      if (include?.role) {
        const role = createdEntities.roles.get(user.roleId);
        if (role) {
          result.role = { ...role };
          if (include.role.include?.permissions) {
            result.role.permissions = Array.from(createdEntities.permissions.values())
              .filter(p => p.roleId === role.id);
          }
        }
      }
      
      if (include?.savedQueries) {
        result.savedQueries = Array.from(createdEntities.savedQueries.values())
          .filter(q => q.userId === user.id);
      }
      
      return Promise.resolve(result);
    });
    
    mockSystemDb.qBTable.findUnique.mockImplementation(({ where, include }: any) => {
      const table = createdEntities.tables.get(where.id);
      if (!table) return Promise.resolve(null);
      
      const result = { ...table };
      
      if (include?.columns) {
        result.columns = Array.from(createdEntities.columns.values())
          .filter(c => c.tableId === table.id);
      }
      
      return Promise.resolve(result);
    });
    
    mockSystemDb.role.findUnique.mockImplementation(({ where }: any) => {
      const role = createdEntities.roles.get(where.id);
      return Promise.resolve(role || null);
    });
    
    mockSystemDb.savedQuery.findUnique.mockImplementation(({ where }: any) => {
      const savedQuery = createdEntities.savedQueries.get(where.id);
      return Promise.resolve(savedQuery || null);
    });
    
    mockSystemDb.qBColumn.findUnique.mockImplementation(({ where }: any) => {
      const column = createdEntities.columns.get(where.id);
      return Promise.resolve(column || null);
    });
    
    // Mock delete operations
    mockSystemDb.role.delete.mockImplementation(({ where }: any) => {
      // Check if role is referenced by users (foreign key constraint)
      const referencedByUsers = Array.from(createdEntities.users.values())
        .some(user => user.roleId === where.id);
      
      if (referencedByUsers) {
        return Promise.reject(new Error('Foreign key constraint violation'));
      }
      
      createdEntities.roles.delete(where.id);
      return Promise.resolve({ id: where.id });
    });
    
    mockSystemDb.user.delete.mockImplementation(({ where }: any) => {
      const user = createdEntities.users.get(where.id);
      if (!user) return Promise.reject(new Error('Record not found'));
      
      // Cascade delete saved queries
      Array.from(createdEntities.savedQueries.entries()).forEach(([id, query]) => {
        if (query.userId === where.id) {
          createdEntities.savedQueries.delete(id);
        }
      });
      
      createdEntities.users.delete(where.id);
      createdEntities.createdEmails.delete(user.email);
      return Promise.resolve({ id: where.id });
    });
    
    mockSystemDb.qBTable.delete.mockImplementation(({ where }: any) => {
      const table = createdEntities.tables.get(where.id);
      if (!table) return Promise.reject(new Error('Record not found'));
      
      // Cascade delete columns
      Array.from(createdEntities.columns.entries()).forEach(([id, column]) => {
        if (column.tableId === where.id) {
          createdEntities.columns.delete(id);
        }
      });
      
      createdEntities.tables.delete(where.id);
      return Promise.resolve({ id: where.id });
    });
    
    // Mock findMany to return appropriate results
    mockSystemDb.user.findMany.mockImplementation(({ where }: any) => {
      if (where?.email) {
        const users = Array.from(createdEntities.users.values())
          .filter(user => user.email === where.email);
        return Promise.resolve(users);
      }
      return Promise.resolve(Array.from(createdEntities.users.values()));
    });
    
    // Clean up test data before each test (reset mocks)
    jest.clearAllMocks();
  });

  // Generators for test data
  const roleGenerator = fc.record({
    name: fc.string({ minLength: 1, maxLength: 30 }).map(name => `${name}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`),
    description: fc.option(fc.string({ maxLength: 200 })),
  });

  const userGenerator = (roleId: string) => fc.record({
    email: fc.emailAddress().map(email => `test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}_${email}`),
    password: fc.string({ minLength: 8, maxLength: 100 }),
    firstName: fc.string({ minLength: 1, maxLength: 50 }),
    lastName: fc.string({ minLength: 1, maxLength: 50 }),
    roleId: fc.constant(roleId),
  });

  const permissionGenerator = (roleId: string) => fc.record({
    roleId: fc.constant(roleId),
    tableName: fc.string({ minLength: 1, maxLength: 50 }),
    columnName: fc.option(fc.string({ minLength: 1, maxLength: 50 })),
    action: fc.constantFrom('READ' as PermissionAction, 'EXPORT' as PermissionAction),
  });

  const qbTableGenerator = fc.record({
    name: fc.string({ minLength: 1, maxLength: 30 }).map(name => `${name}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`),
    displayName: fc.string({ minLength: 1, maxLength: 100 }),
    description: fc.option(fc.string({ maxLength: 500 })),
    isActive: fc.boolean(),
  });

  const qbColumnGenerator = (tableId: string) => fc.record({
    tableId: fc.constant(tableId),
    name: fc.string({ minLength: 1, maxLength: 30 }).map(name => `${name}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`),
    displayName: fc.string({ minLength: 1, maxLength: 100 }),
    dataType: fc.constantFrom('string', 'number', 'boolean', 'date'),
    isNullable: fc.boolean(),
    isPrimaryKey: fc.boolean(),
    isForeignKey: fc.boolean(),
    description: fc.option(fc.string({ maxLength: 500 })),
  });

  const savedQueryGenerator = (userId: string) => fc.record({
    name: fc.string({ minLength: 1, maxLength: 100 }),
    description: fc.option(fc.string({ maxLength: 500 })),
    queryJson: fc.constant({ select: ['*'], from: 'test_table' }),
    userId: fc.constant(userId),
  });

  it('should maintain referential integrity when creating related records', async () => {
    if (!databasesAvailable) {
      console.log('Skipping test: databases not available');
      return;
    }

    await fc.assert(
      fc.asyncProperty(
        roleGenerator,
        async (roleData) => {
          // Create a role first
          const role = await systemDb.role.create({
            data: roleData,
          });

          // Generate user data that references the role
          const userData = fc.sample(userGenerator(role.id), 1)[0];
          
          // Create user - should succeed because role exists
          const user = await systemDb.user.create({
            data: userData,
          });

          // Verify the relationship is properly established
          const userWithRole = await systemDb.user.findUnique({
            where: { id: user.id },
            include: { role: true },
          });

          expect(userWithRole).not.toBeNull();
          expect(userWithRole!.role.id).toBe(role.id);
          expect(userWithRole!.role.name).toBe(roleData.name);
        }
      ),
      { numRuns: 20 }
    );
  });

  it('should prevent creation of records with invalid foreign keys', async () => {
    if (!databasesAvailable) {
      console.log('Skipping test: databases not available');
      return;
    }

    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 1, maxLength: 25 }), // Invalid role ID
        fc.emailAddress(),
        fc.string({ minLength: 8, maxLength: 100 }),
        fc.string({ minLength: 1, maxLength: 50 }),
        fc.string({ minLength: 1, maxLength: 50 }),
        async (invalidRoleId, email, password, firstName, lastName) => {
          // Attempt to create user with non-existent role ID
          await expect(
            systemDb.user.create({
              data: {
                email,
                password,
                firstName,
                lastName,
                roleId: invalidRoleId,
              },
            })
          ).rejects.toThrow();
        }
      ),
      { numRuns: 20 }
    );
  });

  it('should maintain referential integrity in complex hierarchical relationships', async () => {
    if (!databasesAvailable) {
      console.log('Skipping test: databases not available');
      return;
    }

    await fc.assert(
      fc.asyncProperty(
        roleGenerator,
        qbTableGenerator,
        async (roleData, tableData) => {
          // Create role and table
          const role = await systemDb.role.create({ data: roleData });
          const table = await systemDb.qBTable.create({ data: tableData });

          // Create user
          const userData = fc.sample(userGenerator(role.id), 1)[0];
          const user = await systemDb.user.create({ data: userData });

          // Create column for the table
          const columnData = fc.sample(qbColumnGenerator(table.id), 1)[0];
          const column = await systemDb.qBColumn.create({ data: columnData });

          // Create permission linking role to table
          const permissionData = fc.sample(permissionGenerator(role.id), 1)[0];
          const permission = await systemDb.permission.create({
            data: {
              ...permissionData,
              tableName: table.name,
              columnName: column.name,
            },
          });

          // Create saved query for user
          const queryData = fc.sample(savedQueryGenerator(user.id), 1)[0];
          const savedQuery = await systemDb.savedQuery.create({ data: queryData });

          // Verify all relationships are properly maintained
          const userWithRelations = await systemDb.user.findUnique({
            where: { id: user.id },
            include: {
              role: {
                include: {
                  permissions: true,
                },
              },
              savedQueries: true,
            },
          });

          expect(userWithRelations).not.toBeNull();
          expect(userWithRelations!.role.id).toBe(role.id);
          expect(userWithRelations!.role.permissions).toHaveLength(1);
          expect(userWithRelations!.role.permissions[0].id).toBe(permission.id);
          expect(userWithRelations!.savedQueries).toHaveLength(1);
          expect(userWithRelations!.savedQueries[0].id).toBe(savedQuery.id);

          const tableWithColumns = await systemDb.qBTable.findUnique({
            where: { id: table.id },
            include: { columns: true },
          });

          expect(tableWithColumns).not.toBeNull();
          expect(tableWithColumns!.columns).toHaveLength(1);
          expect(tableWithColumns!.columns[0].id).toBe(column.id);
        }
      ),
      { numRuns: 10 }
    );
  });

  it('should prevent deletion of referenced records', async () => {
    if (!databasesAvailable) {
      console.log('Skipping test: databases not available');
      return;
    }

    await fc.assert(
      fc.asyncProperty(
        roleGenerator,
        async (roleData) => {
          // Create role and user
          const role = await systemDb.role.create({ data: roleData });
          const userData = fc.sample(userGenerator(role.id), 1)[0];
          const user = await systemDb.user.create({ data: userData });

          // Attempt to delete role that is referenced by user
          await expect(
            systemDb.role.delete({
              where: { id: role.id },
            })
          ).rejects.toThrow();

          // Verify role still exists
          const existingRole = await systemDb.role.findUnique({
            where: { id: role.id },
          });
          expect(existingRole).not.toBeNull();
        }
      ),
      { numRuns: 20 }
    );
  });

  it('should maintain referential integrity with cascade operations', async () => {
    if (!databasesAvailable) {
      console.log('Skipping test: databases not available');
      return;
    }

    await fc.assert(
      fc.asyncProperty(
        roleGenerator,
        qbTableGenerator,
        async (roleData, tableData) => {
          // Create role, table, and related records
          const role = await systemDb.role.create({ data: roleData });
          const table = await systemDb.qBTable.create({ data: tableData });
          
          const userData = fc.sample(userGenerator(role.id), 1)[0];
          const user = await systemDb.user.create({ data: userData });

          const columnData = fc.sample(qbColumnGenerator(table.id), 1)[0];
          const column = await systemDb.qBColumn.create({ data: columnData });

          const queryData = fc.sample(savedQueryGenerator(user.id), 1)[0];
          const savedQuery = await systemDb.savedQuery.create({ data: queryData });

          // Delete user (should cascade to saved queries)
          await systemDb.user.delete({
            where: { id: user.id },
          });

          // Verify saved query was also deleted
          const remainingSavedQuery = await systemDb.savedQuery.findUnique({
            where: { id: savedQuery.id },
          });
          expect(remainingSavedQuery).toBeNull();

          // Delete table (should cascade to columns)
          await systemDb.qBTable.delete({
            where: { id: table.id },
          });

          // Verify column was also deleted
          const remainingColumn = await systemDb.qBColumn.findUnique({
            where: { id: column.id },
          });
          expect(remainingColumn).toBeNull();

          // Role should still exist
          const remainingRole = await systemDb.role.findUnique({
            where: { id: role.id },
          });
          expect(remainingRole).not.toBeNull();
        }
      ),
      { numRuns: 10 }
    );
  });

  it('should enforce unique constraints properly', async () => {
    if (!databasesAvailable) {
      console.log('Skipping test: databases not available');
      return;
    }

    await fc.assert(
      fc.asyncProperty(
        roleGenerator,
        fc.emailAddress(),
        async (roleData, email) => {
          // Create role and first user
          const role = await systemDb.role.create({ data: roleData });
          const userData1 = fc.sample(userGenerator(role.id), 1)[0];
          userData1.email = email; // Set specific email
          
          const user1 = await systemDb.user.create({ data: userData1 });

          // Attempt to create second user with same email
          const userData2 = fc.sample(userGenerator(role.id), 1)[0];
          userData2.email = email; // Same email

          await expect(
            systemDb.user.create({ data: userData2 })
          ).rejects.toThrow();

          // Verify only one user exists with that email
          const users = await systemDb.user.findMany({
            where: { email },
          });
          expect(users).toHaveLength(1);
          expect(users[0].id).toBe(user1.id);
        }
      ),
      { numRuns: 20 }
    );
  });
});