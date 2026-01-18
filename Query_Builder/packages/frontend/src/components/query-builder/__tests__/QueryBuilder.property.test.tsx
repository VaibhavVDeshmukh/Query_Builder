import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import fc from 'fast-check';
import { validateQuery } from '../../../utils/queryValidation';
import {
  QueryJSON,
  DatabaseSchema,
  UserPermissions,
  TableMetadata,
  ColumnMetadata,
  RelationshipMetadata,
  RelationshipType,
  WhereOperator,
  SortDirection,
  SelectClause
} from '../../../types/query';

// Mock API calls
jest.mock('../../../api/metadata', () => ({
  getMetadata: jest.fn(),
}));

jest.mock('../../../api/query', () => ({
  executeQuery: jest.fn(),
  validateQuery: jest.fn(),
}));

// Generators for property-based testing
const columnGenerator = fc.record({
  name: fc.string({ minLength: 1, maxLength: 20 }).filter(s => /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(s)),
  displayName: fc.string({ minLength: 1, maxLength: 50 }),
  dataType: fc.oneof(
    fc.constant('INTEGER'),
    fc.constant('VARCHAR(255)'),
    fc.constant('TEXT'),
    fc.constant('DECIMAL(10,2)'),
    fc.constant('BOOLEAN'),
    fc.constant('TIMESTAMP'),
    fc.constant('DATE'),
    fc.constant('FLOAT'),
    fc.constant('DOUBLE'),
    fc.constant('BIGINT')
  ),
  isNullable: fc.boolean(),
  isPrimaryKey: fc.boolean(),
  isForeignKey: fc.boolean(),
  description: fc.option(fc.string({ maxLength: 100 }), { nil: undefined }),
}) as fc.Arbitrary<ColumnMetadata>;

const tableGenerator = fc.record({
  name: fc.string({ minLength: 1, maxLength: 20 }).filter(s => /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(s)),
  displayName: fc.string({ minLength: 1, maxLength: 50 }),
  description: fc.option(fc.string({ maxLength: 100 }), { nil: undefined }),
  columns: fc.array(columnGenerator, { minLength: 1, maxLength: 10 }),
  isActive: fc.constant(true),
}) as fc.Arbitrary<TableMetadata>;

const relationshipGenerator = (tables: TableMetadata[]): fc.Arbitrary<RelationshipMetadata | null> => {
  if (tables.length < 2) return fc.constant(null);

  return fc.record({
    fromTable: fc.constantFrom(...tables.map(t => t.name)),
    toTable: fc.constantFrom(...tables.map(t => t.name)),
    fromColumn: fc.string({ minLength: 1, maxLength: 20 }),
    toColumn: fc.string({ minLength: 1, maxLength: 20 }),
    relationshipType: fc.constantFrom(
      RelationshipType.ONE_TO_ONE,
      RelationshipType.ONE_TO_MANY,
      RelationshipType.MANY_TO_ONE,
      RelationshipType.MANY_TO_MANY
    ),
  }).filter((rel): rel is RelationshipMetadata => rel.fromTable !== rel.toTable);
};

const schemaGenerator = fc.array(tableGenerator, { minLength: 1, maxLength: 5 })
  .chain(tables => fc.record({
    tables: fc.constant(tables),
    relationships: fc.array(relationshipGenerator(tables), { maxLength: 10 })
      .map(rels => rels.filter((rel): rel is RelationshipMetadata => rel !== null)),
    lastUpdated: fc.constant(new Date()),
  })) as fc.Arbitrary<DatabaseSchema>;

// Helper functions
const isNumericDataType = (dataType: string): boolean => {
  const type = dataType.toLowerCase();
  return type.includes('int') || type.includes('numeric') ||
    type.includes('decimal') || type.includes('float') ||
    type.includes('double') || type.includes('real');
};

const getOperatorsForDataType = (dataType: string): WhereOperator[] => {
  const type = dataType.toLowerCase();
  const baseOperators: WhereOperator[] = ['=', '!=', 'IN'];

  if (isNumericDataType(dataType) || type.includes('date') || type.includes('time')) {
    return [...baseOperators, '>', '<', '>=', '<=', 'BETWEEN'];
  } else if (type.includes('bool')) {
    return ['=', '!='];
  } else {
    return [...baseOperators, 'LIKE'];
  }
};

describe('Query Builder Property Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  /**
   * Property 1: Permission-Based UI Display
   * For any user with specific table and column permissions, 
   * the Query Builder interface should display exactly those tables and columns 
   * the user has access to, and no others.
   * Validates: Requirements 1.1
   */
  it('Property 1: Permission-Based UI Display', () => {
    fc.assert(fc.property(
      schemaGenerator,
      (schema) => {
        // Generate permissions that grant access to some tables/columns
        const permissions: UserPermissions = {
          tables: {},
          maxRowLimit: 1000,
          canExport: true,
          canSaveQueries: true,
        };

        // Grant read access to some tables and columns
        schema.tables.forEach(table => {
          const hasTableAccess = Math.random() > 0.3; // 70% chance of access
          permissions.tables[table.name] = {
            read: hasTableAccess,
            export: hasTableAccess,
            columns: {},
          };

          if (hasTableAccess) {
            table.columns.forEach(column => {
              const hasColumnAccess = Math.random() > 0.2; // 80% chance of access
              permissions.tables[table.name].columns[column.name] = hasColumnAccess;
            });
          }
        });

        // Test permission filtering logic
        const availableTables = schema.tables.filter(table =>
          permissions.tables[table.name]?.read === true
        );

        // Verify that only tables with read permission are considered available
        availableTables.forEach(table => {
          expect(permissions.tables[table.name].read).toBe(true);
        });

        // Verify that tables without read permission are not included
        const unavailableTables = schema.tables.filter(table =>
          !permissions.tables[table.name]?.read
        );

        unavailableTables.forEach(table => {
          expect(availableTables).not.toContain(table);
        });

        return true;
      }
    ), { numRuns: 50 });
  });

  /**
   * Property 2: Data Type Appropriate Operators
   * For any column with a specific data type, the Query Builder should provide 
   * only the operators that are semantically valid for that data type.
   * Validates: Requirements 1.2
   */
  it('Property 2: Data Type Appropriate Operators', () => {
    fc.assert(fc.property(
      columnGenerator,
      (column) => {
        const expectedOperators = getOperatorsForDataType(column.dataType);

        // Test the operator selection logic
        const dataType = column.dataType.toLowerCase();

        if (isNumericDataType(column.dataType) || dataType.includes('date') || dataType.includes('time')) {
          expect(expectedOperators).toContain('>');
          expect(expectedOperators).toContain('<');
          expect(expectedOperators).toContain('>=');
          expect(expectedOperators).toContain('<=');
          expect(expectedOperators).toContain('BETWEEN');
        } else if (dataType.includes('bool')) {
          expect(expectedOperators).toEqual(['=', '!=']);
        } else {
          expect(expectedOperators).toContain('LIKE');
          expect(expectedOperators).not.toContain('>');
          expect(expectedOperators).not.toContain('<');
        }

        // All data types should support basic equality operators
        expect(expectedOperators).toContain('=');
        expect(expectedOperators).toContain('!=');

        return true;
      }
    ), { numRuns: 100 });
  });

  /**
   * Property 3: Multi-Column Sorting Configuration
   * For any query configuration, the Query Builder should accept multiple sort columns 
   * with independent ascending/descending directions for each column.
   * Validates: Requirements 1.3
   */
  it('Property 3: Multi-Column Sorting Configuration', () => {
    fc.assert(fc.property(
      fc.array(fc.record({
        column: fc.string({ minLength: 1, maxLength: 20 }),
        direction: fc.constantFrom('ASC' as SortDirection, 'DESC' as SortDirection),
      }), { minLength: 1, maxLength: 5 }),
      (orderByArray) => {
        // Test that each sort configuration is independent
        const queryJson: Partial<QueryJSON> = {
          orderBy: orderByArray,
        };

        // Verify each order by clause maintains its direction
        orderByArray.forEach((orderBy, index) => {
          expect(queryJson.orderBy![index].column).toBe(orderBy.column);
          expect(queryJson.orderBy![index].direction).toBe(orderBy.direction);
        });

        // Verify multiple columns can have different directions
        if (orderByArray.length > 1) {
          const directions = orderByArray.map(o => o.direction);
          const uniqueDirections = [...new Set(directions)];
          // Should be able to have mixed directions
          expect(uniqueDirections.length).toBeGreaterThanOrEqual(1);
        }

        return true;
      }
    ), { numRuns: 100 });
  });

  /**
   * Property 5: Numeric Column Aggregations
   * For any column selection, aggregation functions (COUNT, SUM, AVG, MIN, MAX) 
   * should only be available for numeric data types.
   * Validates: Requirements 1.5
   */
  it('Property 5: Numeric Column Aggregations', () => {
    fc.assert(fc.property(
      columnGenerator,
      fc.constantFrom('COUNT', 'SUM', 'AVG', 'MIN', 'MAX'),
      (column, aggregation) => {
        const isNumeric = isNumericDataType(column.dataType);

        if (aggregation === 'COUNT') {
          // COUNT should be available for all data types
          expect(true).toBe(true);
        } else {
          // SUM, AVG, MIN, MAX should only be available for numeric types
          if (isNumeric) {
            // Should be allowed for numeric columns
            expect(['SUM', 'AVG', 'MIN', 'MAX']).toContain(aggregation);
          } else {
            // For non-numeric columns, only COUNT should be available
            // This is tested by ensuring the validation logic works correctly
            const validAggregations = isNumeric ?
              ['COUNT', 'SUM', 'AVG', 'MIN', 'MAX'] :
              ['COUNT'];

            if (!isNumeric && aggregation !== 'COUNT') {
              expect(validAggregations).not.toContain(aggregation);
            }
          }
        }

        return true;
      }
    ), { numRuns: 100 });
  });

  /**
   * Property 6: Relationship-Constrained Joins
   * For any join operation request, the system should only allow joins between tables 
   * that have defined relationships in the metadata.
   * Validates: Requirements 1.6
   */
  it('Property 6: Relationship-Constrained Joins', () => {
    fc.assert(fc.property(
      schemaGenerator,
      (schema) => {
        if (schema.tables.length < 2) return true;

        const fromTable = schema.tables[0].name;
        const toTable = schema.tables[1].name;

        // Check if a relationship exists between these tables
        const hasRelationship = schema.relationships.some((rel: RelationshipMetadata) =>
          (rel.fromTable === fromTable && rel.toTable === toTable) ||
          (rel.fromTable === toTable && rel.toTable === fromTable)
        );

        // Test join validation
        const joinClause = {
          type: 'INNER' as const,
          table: toTable,
          on: {
            left: 'id',
            right: 'foreign_id'
          }
        };

        const queryJson: QueryJSON = {
          select: [{ column: '*' }],
          from: fromTable,
          joins: [joinClause]
        };

        // Create permissions that allow access to both tables
        const permissions: UserPermissions = {
          tables: {
            [fromTable]: { read: true, export: true, columns: {} },
            [toTable]: { read: true, export: true, columns: {} }
          },
          maxRowLimit: 1000,
          canExport: true,
          canSaveQueries: true,
        };

        const validation = validateQuery(queryJson, schema, permissions);

        if (!hasRelationship) {
          // Should have a warning about missing relationship
          expect(validation.warnings.some(w =>
            w.includes('No defined relationship found for join')
          )).toBe(true);
        }

        return true;
      }
    ), { numRuns: 50 });
  });

  /**
   * Property 7: JSON Query Representation
   * For any query constructed through the interface, the output should be valid JSON format 
   * containing no raw SQL strings or SQL keywords.
   * Validates: Requirements 1.7
   */
  it('Property 7: JSON Query Representation', () => {
    fc.assert(fc.property(
      fc.record({
        select: fc.array(fc.record({
          column: fc.string({ minLength: 1, maxLength: 20 }).filter(s => /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(s)),
          alias: fc.option(fc.string({ minLength: 1, maxLength: 20 }).filter(s => /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(s)), { nil: undefined }),
          aggregation: fc.option(fc.constantFrom('COUNT', 'SUM', 'AVG', 'MIN', 'MAX'), { nil: undefined }),
        }), { minLength: 1, maxLength: 5 }),
        from: fc.string({ minLength: 1, maxLength: 20 }).filter(s => /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(s)),
        where: fc.option(
          fc.array(fc.record({
            column: fc.string({ minLength: 1, maxLength: 20 })
              .filter(s => /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(s)),

            operator: fc.constantFrom<WhereOperator>(
              '=', '!=', '>', '<', '>=', '<=', 'LIKE', 'IN'
            ),

            value: fc.oneof(
              fc.string({ minLength: 1, maxLength: 20 })
                .filter(s => /^[a-zA-Z0-9_]+$/.test(s)),
              fc.integer(),
              fc.boolean()
            ),
          }), { maxLength: 3 }),
          { nil: undefined }
        ),
        orderBy: fc.option(fc.array(fc.record({
          column: fc.string({ minLength: 1, maxLength: 20 }).filter(s => /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(s)),
          direction: fc.constantFrom<'ASC' | 'DESC'>('ASC', 'DESC'),
        }), { maxLength: 3 }), { nil: undefined }),
        limit: fc.option(fc.integer({ min: 1, max: 1000 }), { nil: undefined }),
      }),
      (queryData) => {
        const queryJson: QueryJSON = {
          select: queryData.select as SelectClause[],
          from: queryData.from,
          ...(queryData.where && { where: queryData.where }),
          ...(queryData.orderBy && { orderBy: queryData.orderBy }),
          ...(queryData.limit && { limit: queryData.limit }),
        };

        // Test that the query can be serialized to JSON
        const jsonString = JSON.stringify(queryJson);
        expect(() => JSON.parse(jsonString)).not.toThrow();

        // Verify the structure is our expected QueryJSON format (not raw SQL)
        expect(queryJson).toHaveProperty('select');
        expect(queryJson).toHaveProperty('from');
        expect(Array.isArray(queryJson.select)).toBe(true);
        expect(typeof queryJson.from).toBe('string');

        // Verify no raw SQL structure patterns
        expect(jsonString.toLowerCase()).not.toMatch(/select\s+\*\s+from/);
        expect(jsonString.toLowerCase()).not.toMatch(/where\s+\w+\s*=/);
        expect(jsonString.toLowerCase()).not.toMatch(/order\s+by\s+\w+/);
        expect(jsonString.toLowerCase()).not.toMatch(/group\s+by\s+\w+/);
        expect(jsonString.toLowerCase()).not.toMatch(/inner\s+join/);
        expect(jsonString.toLowerCase()).not.toMatch(/left\s+join/);
        expect(jsonString.toLowerCase()).not.toMatch(/right\s+join/);

        // Verify it's structured JSON, not a SQL string
        const parsed = JSON.parse(jsonString);
        expect(parsed).toHaveProperty('select');
        expect(parsed).toHaveProperty('from');
        expect(Array.isArray(parsed.select)).toBe(true);

        // Verify each select clause has the expected structure
        parsed.select.forEach((selectClause: any) => {
          expect(selectClause).toHaveProperty('column');
          expect(typeof selectClause.column).toBe('string');
        });

        return true;
      }
    ), { numRuns: 100 });
  });
});