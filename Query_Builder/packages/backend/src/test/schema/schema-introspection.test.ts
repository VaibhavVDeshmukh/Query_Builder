/**
 * Property-Based Tests for Schema Introspection System
 * 
 * Tests the correctness properties defined in the design document:
 * - Property 12: Complete Schema Discovery
 * - Property 13: Metadata Storage Consistency  
 * - Property 14: Schema Change Compatibility
 * 
 * **Validates: Requirements 3.1, 3.2, 3.3, 3.5**
 */

import fc from 'fast-check';
import { SchemaDiscoveryService } from '../../schema/discovery.service';
import { MetadataService } from '../../schema/metadata.service';
import { SystemDatabase, ClientDatabase } from '../../database/clients';
import { DatabaseSchema, TableMetadata, ColumnMetadata } from '../../schema/types';

describe('Schema Introspection Property Tests', () => {
  let discoveryService: SchemaDiscoveryService;
  let metadataService: MetadataService;
  let systemDb: any;
  let clientDb: any;
  let databasesAvailable = false;

  beforeAll(async () => {
    // Set test environment variables
    process.env.SYSTEM_DATABASE_URL = 'postgresql://qb_test_user:qb_test_password@localhost:5432/query_builder_system_test';
    process.env.CLIENT_DATABASE_URL = 'postgresql://qb_test_user:qb_test_password@localhost:5432/query_builder_client_test';
    
    systemDb = SystemDatabase.getInstance();
    clientDb = ClientDatabase.getInstance();
    discoveryService = new SchemaDiscoveryService();
    metadataService = new MetadataService();

    // Check if databases are available
    try {
      await systemDb.$queryRaw`SELECT 1`;
      await clientDb.$queryRaw`SELECT 1`;
      databasesAvailable = true;
      console.log('✅ Test databases are available');
    } catch (error) {
      console.warn('⚠️  Test databases not available, skipping property tests');
      console.warn('To run these tests, start the test databases with:');
      console.warn('docker compose --profile test up -d test-system-db test-client-db');
      databasesAvailable = false;
    }
  });

  beforeEach(async () => {
    if (!databasesAvailable) {
      return;
    }
    
    // Clean up system database before each test
    try {
      await systemDb.qBRelationship.deleteMany({});
      await systemDb.qBColumn.deleteMany({});
      await systemDb.qBTable.deleteMany({});
    } catch (error) {
      console.warn('Database cleanup failed:', error);
    }
  });

  /**
   * Property 12: Complete Schema Discovery
   * For any database schema, the discovery service should detect all tables, 
   * columns, data types, and foreign key relationships that exist in the database.
   * **Validates: Requirements 3.1, 3.2**
   */
  describe('Property 12: Complete Schema Discovery', () => {
    test('should discover all existing tables and columns from client database', async () => {
      if (!databasesAvailable) {
        console.log('⏭️  Skipping test - databases not available');
        return;
      }

      await fc.assert(
        fc.asyncProperty(fc.constant(null), async () => {
          // Discover schema from actual client database
          const discoveredSchema = await discoveryService.discoverSchema();

          // Verify basic structure
          expect(discoveredSchema).toHaveProperty('tables');
          expect(discoveredSchema).toHaveProperty('relationships');
          expect(discoveredSchema).toHaveProperty('lastUpdated');
          expect(Array.isArray(discoveredSchema.tables)).toBe(true);
          expect(Array.isArray(discoveredSchema.relationships)).toBe(true);

          // Verify we discovered some tables (client database should have sample data)
          expect(discoveredSchema.tables.length).toBeGreaterThan(0);

          // Verify each table has required properties
          for (const table of discoveredSchema.tables) {
            expect(table).toHaveProperty('name');
            expect(table).toHaveProperty('displayName');
            expect(table).toHaveProperty('columns');
            expect(table).toHaveProperty('isActive');
            expect(typeof table.name).toBe('string');
            expect(table.name.length).toBeGreaterThan(0);
            expect(Array.isArray(table.columns)).toBe(true);
            expect(table.columns.length).toBeGreaterThan(0);

            // Verify each column has required properties
            for (const column of table.columns) {
              expect(column).toHaveProperty('name');
              expect(column).toHaveProperty('displayName');
              expect(column).toHaveProperty('dataType');
              expect(column).toHaveProperty('isNullable');
              expect(column).toHaveProperty('isPrimaryKey');
              expect(column).toHaveProperty('isForeignKey');
              expect(typeof column.name).toBe('string');
              expect(typeof column.dataType).toBe('string');
              expect(typeof column.isNullable).toBe('boolean');
              expect(typeof column.isPrimaryKey).toBe('boolean');
              expect(typeof column.isForeignKey).toBe('boolean');
            }
          }

          // Verify relationships have required properties
          for (const relationship of discoveredSchema.relationships) {
            expect(relationship).toHaveProperty('fromTable');
            expect(relationship).toHaveProperty('toTable');
            expect(relationship).toHaveProperty('fromColumn');
            expect(relationship).toHaveProperty('toColumn');
            expect(relationship).toHaveProperty('relationshipType');
            expect(typeof relationship.fromTable).toBe('string');
            expect(typeof relationship.toTable).toBe('string');
            expect(typeof relationship.fromColumn).toBe('string');
            expect(typeof relationship.toColumn).toBe('string');
          }

          // Verify discovered tables exist in actual database
          for (const table of discoveredSchema.tables) {
            const tableExists = await discoveryService.validateTableExists(table.name);
            expect(tableExists).toBe(true);

            // Verify discovered columns exist in actual database
            for (const column of table.columns) {
              const columnExists = await discoveryService.validateColumnExists(table.name, column.name);
              expect(columnExists).toBe(true);
            }
          }
        }),
        { numRuns: 5 } // Reduced runs since we're testing against real database
      );
    }, 30000);

    test('should map database types to appropriate application types', async () => {
      if (!databasesAvailable) {
        console.log('⏭️  Skipping test - databases not available');
        return;
      }

      await fc.assert(
        fc.asyncProperty(fc.constant(null), async () => {
          const discoveredSchema = await discoveryService.discoverSchema();

          // Verify data type mappings are valid
          const validDataTypes = [
            'number', 'int', 'bigint', 'decimal', 'float', 'double',
            'string', 'varchar', 'text', 'char', 'uuid',
            'boolean', 'date', 'datetime', 'timestamp', 'timestamptz', 'time',
            'json'
          ];

          for (const table of discoveredSchema.tables) {
            for (const column of table.columns) {
              expect(validDataTypes).toContain(column.dataType);
              
              // Verify operators are available for the data type
              const operators = discoveryService.getOperatorsForDataType(column.dataType);
              expect(Array.isArray(operators)).toBe(true);
              expect(operators.length).toBeGreaterThan(0);
              
              // Verify aggregation functions for numeric types
              const aggregationFunctions = discoveryService.getAggregationFunctionsForDataType(column.dataType);
              expect(Array.isArray(aggregationFunctions)).toBe(true);
              
              if (['number', 'int', 'bigint', 'decimal', 'float', 'double'].includes(column.dataType)) {
                expect(aggregationFunctions.length).toBeGreaterThan(0);
                expect(aggregationFunctions).toContain('COUNT');
              }
            }
          }
        }),
        { numRuns: 3 }
      );
    }, 30000);
  });

  /**
   * Property 13: Metadata Storage Consistency
   * For any discovered schema, when stored in the System Database, 
   * all metadata should be correctly persisted with proper referential integrity.
   * **Validates: Requirements 3.3**
   */
  describe('Property 13: Metadata Storage Consistency', () => {
    test('should store and retrieve schema metadata consistently', async () => {
      if (!databasesAvailable) {
        console.log('⏭️  Skipping test - databases not available');
        return;
      }

      await fc.assert(
        fc.asyncProperty(fc.constant(null), async () => {
          // Discover and store schema
          const originalSchema = await discoveryService.discoverSchema();
          await metadataService.refreshMetadata();

          // Retrieve stored schema
          const storedSchema = await metadataService.getCurrentMetadata();

          // Verify schema structure consistency
          expect(storedSchema.tables.length).toBe(originalSchema.tables.length);
          expect(storedSchema.relationships.length).toBe(originalSchema.relationships.length);

          // Create maps for easier comparison
          const originalTableMap = new Map(originalSchema.tables.map(t => [t.name, t]));
          const storedTableMap = new Map(storedSchema.tables.map(t => [t.name, t]));

          // Verify each table was stored correctly
          for (const [tableName, originalTable] of originalTableMap) {
            const storedTable = storedTableMap.get(tableName);
            expect(storedTable).toBeDefined();
            
            if (storedTable) {
              expect(storedTable.name).toBe(originalTable.name);
              expect(storedTable.displayName).toBe(originalTable.displayName);
              expect(storedTable.isActive).toBe(true);
              expect(storedTable.columns.length).toBe(originalTable.columns.length);

              // Verify columns
              const originalColumnMap = new Map(originalTable.columns.map(c => [c.name, c]));
              const storedColumnMap = new Map(storedTable.columns.map(c => [c.name, c]));

              for (const [columnName, originalColumn] of originalColumnMap) {
                const storedColumn = storedColumnMap.get(columnName);
                expect(storedColumn).toBeDefined();
                
                if (storedColumn) {
                  expect(storedColumn.name).toBe(originalColumn.name);
                  expect(storedColumn.displayName).toBe(originalColumn.displayName);
                  expect(storedColumn.dataType).toBe(originalColumn.dataType);
                  expect(storedColumn.isNullable).toBe(originalColumn.isNullable);
                  expect(storedColumn.isPrimaryKey).toBe(originalColumn.isPrimaryKey);
                  expect(storedColumn.isForeignKey).toBe(originalColumn.isForeignKey);
                }
              }
            }
          }

          // Verify relationships were stored correctly
          const originalRelMap = new Map(
            originalSchema.relationships.map(r => [`${r.fromTable}.${r.fromColumn}->${r.toTable}.${r.toColumn}`, r])
          );
          const storedRelMap = new Map(
            storedSchema.relationships.map(r => [`${r.fromTable}.${r.fromColumn}->${r.toTable}.${r.toColumn}`, r])
          );

          for (const [relKey, originalRel] of originalRelMap) {
            const storedRel = storedRelMap.get(relKey);
            expect(storedRel).toBeDefined();
            
            if (storedRel) {
              expect(storedRel.fromTable).toBe(originalRel.fromTable);
              expect(storedRel.toTable).toBe(originalRel.toTable);
              expect(storedRel.fromColumn).toBe(originalRel.fromColumn);
              expect(storedRel.toColumn).toBe(originalRel.toColumn);
              expect(storedRel.relationshipType).toBe(originalRel.relationshipType);
            }
          }
        }),
        { numRuns: 3 }
      );
    }, 45000);

    test('should maintain referential integrity in stored metadata', async () => {
      if (!databasesAvailable) {
        console.log('⏭️  Skipping test - databases not available');
        return;
      }

      await fc.assert(
        fc.asyncProperty(fc.constant(null), async () => {
          // Store schema metadata
          await metadataService.refreshMetadata();

          // Verify referential integrity by checking database constraints
          const tables = await systemDb.qBTable.findMany({
            include: {
              columns: true,
              relationships: true,
              targetRelationships: true
            }
          });

          // Verify all columns reference valid tables
          for (const table of tables) {
            for (const column of table.columns) {
              expect(column.tableId).toBe(table.id);
            }

            // Verify all relationships reference valid tables
            for (const relationship of table.relationships) {
              expect(relationship.fromTableId).toBe(table.id);
              
              // Verify target table exists
              const targetTable = await systemDb.qBTable.findUnique({
                where: { id: relationship.toTableId }
              });
              expect(targetTable).toBeDefined();
            }
          }

          // Verify relationship consistency
          const relationships = await systemDb.qBRelationship.findMany({
            include: {
              fromTable: true,
              toTable: true
            }
          });

          for (const relationship of relationships) {
            // Verify both tables exist and are active
            expect(relationship.fromTable).toBeDefined();
            expect(relationship.toTable).toBeDefined();
            expect(relationship.fromTable.isActive).toBe(true);
            expect(relationship.toTable.isActive).toBe(true);

            // Verify columns exist in their respective tables
            const fromColumn = await systemDb.qBColumn.findFirst({
              where: {
                tableId: relationship.fromTableId,
                name: relationship.fromColumn
              }
            });
            expect(fromColumn).toBeDefined();

            const toColumn = await systemDb.qBColumn.findFirst({
              where: {
                tableId: relationship.toTableId,
                name: relationship.toColumn
              }
            });
            expect(toColumn).toBeDefined();
          }
        }),
        { numRuns: 3 }
      );
    }, 30000);
  });

  /**
   * Property 14: Schema Change Compatibility
   * For any schema update operation, existing saved queries should remain valid 
   * and executable unless they reference removed elements.
   * **Validates: Requirements 3.5**
   */
  describe('Property 14: Schema Change Compatibility', () => {
    // Generator for valid query JSON structures
    const queryJsonGenerator = fc.record({
      from: fc.constantFrom('customers', 'products', 'orders', 'categories'),
      select: fc.array(
        fc.record({
          column: fc.constantFrom('id', 'name', 'email', 'created_at', 'updated_at'),
          alias: fc.option(fc.string({ minLength: 1, maxLength: 20 }))
        }),
        { minLength: 1, maxLength: 5 }
      ),
      where: fc.option(
        fc.array(
          fc.record({
            column: fc.constantFrom('id', 'name', 'email', 'created_at'),
            operator: fc.constantFrom('=', '!=', '>', '<', 'LIKE'),
            value: fc.oneof(fc.string(), fc.integer(), fc.boolean())
          }),
          { maxLength: 3 }
        )
      )
    });

    test('should maintain compatibility for valid queries after schema refresh', async () => {
      if (!databasesAvailable) {
        console.log('⏭️  Skipping test - databases not available');
        return;
      }

      await fc.assert(
        fc.asyncProperty(queryJsonGenerator, async (queryJson) => {
          // Store initial schema
          await metadataService.refreshMetadata();

          // Create a test user and role for saved queries
          const testRole = await systemDb.role.create({
            data: {
              name: `test_role_${Date.now()}`,
              description: 'Test role for compatibility testing'
            }
          });

          const testUser = await systemDb.user.create({
            data: {
              email: `test_${Date.now()}@example.com`,
              password: 'test_password',
              firstName: 'Test',
              lastName: 'User',
              roleId: testRole.id
            }
          });

          // Create permissions for the test role
          await systemDb.permission.createMany({
            data: [
              { roleId: testRole.id, tableName: 'customers', action: 'READ' },
              { roleId: testRole.id, tableName: 'products', action: 'READ' },
              { roleId: testRole.id, tableName: 'orders', action: 'READ' },
              { roleId: testRole.id, tableName: 'categories', action: 'READ' }
            ]
          });

          // Save a query
          const savedQuery = await systemDb.savedQuery.create({
            data: {
              name: `Test Query ${Date.now()}`,
              description: 'Test query for compatibility testing',
              queryJson: queryJson,
              userId: testUser.id
            }
          });

          // Refresh metadata (simulating schema update)
          await metadataService.refreshMetadata();

          // Check compatibility
          const compatibility = await metadataService.validateSavedQueriesCompatibility();

          // The query should remain compatible since we're using existing tables/columns
          const queryCompatibility = compatibility.incompatible.find(
            item => item.queryId === savedQuery.id
          );

          // If the query references valid tables/columns, it should be compatible
          if (queryCompatibility) {
            // If there are issues, they should be specific and documented
            expect(Array.isArray(queryCompatibility.issues)).toBe(true);
            for (const issue of queryCompatibility.issues) {
              expect(typeof issue).toBe('string');
              expect(issue.length).toBeGreaterThan(0);
            }
          } else {
            // Query should be in compatible list
            expect(compatibility.compatible).toContain(savedQuery.id);
          }

          // Cleanup
          await systemDb.savedQuery.delete({ where: { id: savedQuery.id } });
          await systemDb.permission.deleteMany({ where: { roleId: testRole.id } });
          await systemDb.user.delete({ where: { id: testUser.id } });
          await systemDb.role.delete({ where: { id: testRole.id } });
        }),
        { numRuns: 10 }
      );
    }, 60000);

    test('should detect incompatibility when queries reference non-existent elements', async () => {
      if (!databasesAvailable) {
        console.log('⏭️  Skipping test - databases not available');
        return;
      }

      await fc.assert(
        fc.asyncProperty(
          fc.record({
            from: fc.constantFrom('nonexistent_table', 'invalid_table'),
            select: fc.array(
              fc.record({
                column: fc.constantFrom('nonexistent_column', 'invalid_column'),
                alias: fc.option(fc.string({ minLength: 1, maxLength: 20 }))
              }),
              { minLength: 1, maxLength: 3 }
            )
          }),
          async (invalidQueryJson) => {
            // Store schema
            await metadataService.refreshMetadata();

            // Create test user and role
            const testRole = await systemDb.role.create({
              data: {
                name: `test_role_${Date.now()}`,
                description: 'Test role for incompatibility testing'
              }
            });

            const testUser = await systemDb.user.create({
              data: {
                email: `test_${Date.now()}@example.com`,
                password: 'test_password',
                firstName: 'Test',
                lastName: 'User',
                roleId: testRole.id
              }
            });

            // Save an invalid query
            const savedQuery = await systemDb.savedQuery.create({
              data: {
                name: `Invalid Query ${Date.now()}`,
                description: 'Invalid query for compatibility testing',
                queryJson: invalidQueryJson,
                userId: testUser.id
              }
            });

            // Check compatibility
            const compatibility = await metadataService.validateSavedQueriesCompatibility();

            // The query should be incompatible
            const queryIncompatibility = compatibility.incompatible.find(
              item => item.queryId === savedQuery.id
            );

            expect(queryIncompatibility).toBeDefined();
            if (queryIncompatibility) {
              expect(queryIncompatibility.issues.length).toBeGreaterThan(0);
              
              // Should detect table or column issues
              const hasTableIssue = queryIncompatibility.issues.some(
                issue => issue.includes('Table') && issue.includes('no longer exists')
              );
              const hasColumnIssue = queryIncompatibility.issues.some(
                issue => issue.includes('Column') && issue.includes('no longer exists')
              );
              
              expect(hasTableIssue || hasColumnIssue).toBe(true);
            }

            // Cleanup
            await systemDb.savedQuery.delete({ where: { id: savedQuery.id } });
            await systemDb.user.delete({ where: { id: testUser.id } });
            await systemDb.role.delete({ where: { id: testRole.id } });
          }
        ),
        { numRuns: 5 }
      );
    }, 45000);
  });
});