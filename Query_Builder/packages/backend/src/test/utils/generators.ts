import * as fc from 'fast-check';
import { systemDb } from '../../database/clients';
import bcrypt from 'bcryptjs';

// Property-based testing generators for the Query Builder Platform

// User and Role generators
export const roleArbitrary = fc.record({
  name: fc.string({ minLength: 1, maxLength: 50 }),
  description: fc.option(fc.string({ maxLength: 200 })),
});

export const userArbitrary = fc.record({
  email: fc.emailAddress(),
  firstName: fc.string({ minLength: 1, maxLength: 50 }),
  lastName: fc.string({ minLength: 1, maxLength: 50 }),
  password: fc.string({ minLength: 8, maxLength: 100 }),
});

// Query JSON generators
export const selectClauseArbitrary = fc.record({
  column: fc.string({ minLength: 1, maxLength: 50 }),
  alias: fc.option(fc.string({ minLength: 1, maxLength: 50 })),
  aggregation: fc.option(fc.constantFrom('COUNT', 'SUM', 'AVG', 'MIN', 'MAX')),
  table: fc.option(fc.string({ minLength: 1, maxLength: 50 })),
});

export const whereClauseArbitrary = fc.record({
  column: fc.string({ minLength: 1, maxLength: 50 }),
  operator: fc.constantFrom(
    '=',
    '!=',
    '>',
    '<',
    '>=',
    '<=',
    'LIKE',
    'IN',
    'BETWEEN'
  ),
  value: fc.oneof(
    fc.string(),
    fc.integer(),
    fc.float(),
    fc.boolean(),
    fc.array(fc.string()),
    fc.array(fc.integer())
  ),
  table: fc.option(fc.string({ minLength: 1, maxLength: 50 })),
  logicalOperator: fc.option(fc.constantFrom('AND', 'OR')),
});

export const joinClauseArbitrary = fc.record({
  type: fc.constantFrom('INNER', 'LEFT', 'RIGHT'),
  table: fc.string({ minLength: 1, maxLength: 50 }),
  on: fc.record({
    left: fc.string({ minLength: 1, maxLength: 50 }),
    right: fc.string({ minLength: 1, maxLength: 50 }),
  }),
});

export const orderByClauseArbitrary = fc.record({
  column: fc.string({ minLength: 1, maxLength: 50 }),
  direction: fc.constantFrom('ASC', 'DESC'),
  table: fc.option(fc.string({ minLength: 1, maxLength: 50 })),
});

export const queryJsonArbitrary = fc.record({
  select: fc.array(selectClauseArbitrary, { minLength: 1, maxLength: 10 }),
  from: fc.string({ minLength: 1, maxLength: 50 }),
  joins: fc.option(fc.array(joinClauseArbitrary, { maxLength: 5 })),
  where: fc.option(fc.array(whereClauseArbitrary, { maxLength: 10 })),
  groupBy: fc.option(
    fc.array(fc.string({ minLength: 1, maxLength: 50 }), { maxLength: 5 })
  ),
  having: fc.option(fc.array(whereClauseArbitrary, { maxLength: 5 })),
  orderBy: fc.option(fc.array(orderByClauseArbitrary, { maxLength: 5 })),
  limit: fc.option(fc.integer({ min: 1, max: 10000 })),
  offset: fc.option(fc.integer({ min: 0, max: 1000 })),
});

// Database schema generators
export const columnMetadataArbitrary = fc.record({
  name: fc.string({ minLength: 1, maxLength: 50 }),
  displayName: fc.string({ minLength: 1, maxLength: 100 }),
  dataType: fc.constantFrom(
    'VARCHAR',
    'INTEGER',
    'DECIMAL',
    'BOOLEAN',
    'DATE',
    'TIMESTAMP'
  ),
  isNullable: fc.boolean(),
  isPrimaryKey: fc.boolean(),
  isForeignKey: fc.boolean(),
  description: fc.option(fc.string({ maxLength: 200 })),
});

export const tableMetadataArbitrary = fc.record({
  name: fc.string({ minLength: 1, maxLength: 50 }),
  displayName: fc.string({ minLength: 1, maxLength: 100 }),
  description: fc.option(fc.string({ maxLength: 200 })),
  isActive: fc.boolean(),
});

// Permission generators
export const permissionArbitrary = fc.record({
  tableName: fc.string({ minLength: 1, maxLength: 50 }),
  columnName: fc.option(fc.string({ minLength: 1, maxLength: 50 })),
  action: fc.constantFrom('READ', 'export'),
});

// Export generators
export const exportRequestArbitrary = fc.record({
  format: fc.constantFrom('csv', 'xlsx'),
  queryJson: queryJsonArbitrary,
  maxRows: fc.integer({ min: 1, max: 10000 }),
});

// JWT token generators
export const jwtPayloadArbitrary = fc.record({
  userId: fc.uuid(),
  email: fc.emailAddress(),
  roleId: fc.uuid(),
  iat: fc.integer({ min: 1600000000, max: 2000000000 }),
  exp: fc.integer({ min: 1600000000, max: 2000000000 }),
});

// Utility functions for property-based testing
export const generateValidTableName = () =>
  fc
    .string({ minLength: 1, maxLength: 50 })
    .filter(name => /^[a-zA-Z][a-zA-Z0-9_]*$/.test(name) && name.trim().length > 0);

export const generateValidColumnName = () =>
  fc
    .string({ minLength: 1, maxLength: 50 })
    .filter(name => /^[a-zA-Z][a-zA-Z0-9_]*$/.test(name) && name.trim().length > 0);

export const generateSqlSafeString = () =>
  fc
    .string({ minLength: 1 })
    .filter(
      str => !str.includes("'") && !str.includes('"') && !str.includes(';') && str.trim().length > 0
    );

// Generate valid role names (no whitespace-only strings)
export const generateValidRoleName = () =>
  fc
    .string({ minLength: 1, maxLength: 50 })
    .filter(name => name.trim().length > 0 && /^[a-zA-Z][a-zA-Z0-9_-]*$/.test(name.trim()));

// Generate valid non-empty strings
export const generateNonEmptyString = () =>
  fc
    .string({ minLength: 1, maxLength: 100 })
    .filter(str => str.trim().length > 0);

// Test data size configurations
export const SMALL_TEST_SIZE = 10;
export const MEDIUM_TEST_SIZE = 50;
export const LARGE_TEST_SIZE = 100;

// Helper functions for creating test data
export async function createTestRole(name: string, description?: string) {
  // Try to find existing role first, create if not exists
  const existingRole = await systemDb.role.findUnique({ where: { name } });
  if (existingRole) {
    return existingRole;
  }
  
  return await systemDb.role.create({
    data: {
      name,
      description: description || `Test role: ${name}`,
    },
  });
}

export async function createTestUser(email: string, password: string, roleId: string) {
  // Try to find existing user first, create if not exists
  const existingUser = await systemDb.user.findUnique({ 
    where: { email },
    include: { role: true }
  });
  if (existingUser) {
    return existingUser;
  }
  
  const hashedPassword = await bcrypt.hash(password, 10);
  return await systemDb.user.create({
    data: {
      email,
      password: hashedPassword,
      firstName: 'Test',
      lastName: 'User',
      roleId,
    },
    include: {
      role: true,
    },
  });
}
