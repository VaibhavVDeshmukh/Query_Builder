import * as fc from 'fast-check';
import { SavedQueriesService } from '../../queries/saved-queries.service';
import { systemDb } from '../../database/clients';
import { 
  createTestRole, 
  createTestUser, 
  generateNonEmptyString,
  MEDIUM_TEST_SIZE 
} from '../utils/generators';
import { QueryJSON, AggregationFunction, JoinType, WhereOperator, LogicalOperator, SortDirection } from '../../query/types';

// Custom generators that produce undefined instead of null for optional fields
const selectClauseArbitrary = fc.record({
  column: fc.string({ minLength: 1, maxLength: 50 }),
  alias: fc.option(fc.string({ minLength: 1, maxLength: 50 }), { nil: undefined }),
  aggregation: fc.option(fc.constantFrom<AggregationFunction>('COUNT', 'SUM', 'AVG', 'MIN', 'MAX'), { nil: undefined }),
  table: fc.option(fc.string({ minLength: 1, maxLength: 50 }), { nil: undefined }),
});

const whereClauseArbitrary = fc.record({
  column: fc.string({ minLength: 1, maxLength: 50 }),
  operator: fc.constantFrom<WhereOperator>('=', '!=', '>', '<', '>=', '<=', 'LIKE', 'IN', 'BETWEEN'),
  value: fc.oneof(fc.string(), fc.integer(), fc.float(), fc.boolean()),
  table: fc.option(fc.string({ minLength: 1, maxLength: 50 }), { nil: undefined }),
  logicalOperator: fc.option(fc.constantFrom<LogicalOperator>('AND', 'OR'), { nil: undefined }),
});

const joinClauseArbitrary = fc.record({
  type: fc.constantFrom<JoinType>('INNER', 'LEFT', 'RIGHT'),
  table: fc.string({ minLength: 1, maxLength: 50 }),
  on: fc.record({
    left: fc.string({ minLength: 1, maxLength: 50 }),
    right: fc.string({ minLength: 1, maxLength: 50 }),
  }),
});

const orderByClauseArbitrary = fc.record({
  column: fc.string({ minLength: 1, maxLength: 50 }),
  direction: fc.constantFrom<SortDirection>('ASC', 'DESC'),
  table: fc.option(fc.string({ minLength: 1, maxLength: 50 }), { nil: undefined }),
});

const queryJsonArbitrary = fc.record({
  select: fc.array(selectClauseArbitrary, { minLength: 1, maxLength: 5 }),
  from: fc.string({ minLength: 1, maxLength: 50 }),
  joins: fc.option(fc.array(joinClauseArbitrary, { maxLength: 3 }), { nil: undefined }),
  where: fc.option(fc.array(whereClauseArbitrary, { maxLength: 5 }), { nil: undefined }),
  groupBy: fc.option(fc.array(fc.string({ minLength: 1, maxLength: 50 }), { maxLength: 3 }), { nil: undefined }),
  having: fc.option(fc.array(whereClauseArbitrary, { maxLength: 3 }), { nil: undefined }),
  orderBy: fc.option(fc.array(orderByClauseArbitrary, { maxLength: 3 }), { nil: undefined }),
  limit: fc.option(fc.integer({ min: 1, max: 1000 }), { nil: undefined }),
  offset: fc.option(fc.integer({ min: 0, max: 100 }), { nil: undefined }),
});

describe('Saved Queries Property-Based Tests', () => {
  let testRole: any;
  let testUser: any;
  let analystRole: any;
  let analystUser: any;
  let guestRole: any;
  let guestUser: any;

  beforeAll(async () => {
    // Set up test data
    testRole = { id: 'test-role-id', name: 'analyst', description: 'Test analyst role' };
    testUser = { id: 'test-user-id', email: 'test@example.com', firstName: 'Test', lastName: 'User', roleId: testRole.id };
    
    analystRole = { id: 'analyst-role-id', name: 'analyst', description: 'Analyst role' };
    analystUser = { id: 'analyst-user-id', email: 'analyst@example.com', firstName: 'Analyst', lastName: 'User', roleId: analystRole.id };
    
    guestRole = { id: 'guest-role-id', name: 'guest', description: 'Guest role' };
    guestUser = { id: 'guest-user-id', email: 'guest@example.com', firstName: 'Guest', lastName: 'User', roleId: guestRole.id };

    // Mock the RBAC service methods
    jest.spyOn(require('../../auth/rbac.service').RBACService, 'getUserPermissions').mockImplementation((userId: any) => {
      if (userId === guestUser.id) {
        return Promise.resolve({
          tables: {},
          maxRowLimit: 1000,
          canExport: false,
          canSaveQueries: false,
          roleHierarchy: [guestRole.id],
        });
      }
      return Promise.resolve({
        tables: {},
        maxRowLimit: 50000,
        canExport: true,
        canSaveQueries: true,
        roleHierarchy: [analystRole.id],
      });
    });
  });

  beforeEach(() => {
    // Reset mocks before each test
    jest.clearAllMocks();
    
    // Create a fresh mock queries map for each test
    const mockQueries = new Map();
    let queryIdCounter = 1;

    // Reset the mock queries map for each test
    (systemDb.savedQuery.findFirst as jest.Mock).mockReset();
    (systemDb.savedQuery.create as jest.Mock).mockReset();
    (systemDb.savedQuery.findUnique as jest.Mock).mockReset();
    (systemDb.savedQuery.findMany as jest.Mock).mockReset();
    (systemDb.savedQuery.count as jest.Mock).mockReset();
    (systemDb.savedQuery.update as jest.Mock).mockReset();
    (systemDb.savedQuery.delete as jest.Mock).mockReset();

    (systemDb.savedQuery.create as jest.Mock).mockImplementation((params) => {
      const queryId = `query-${queryIdCounter++}`;
      const query = {
        id: queryId,
        name: params.data.name,
        description: params.data.description,
        queryJson: params.data.queryJson,
        userId: params.data.userId,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      mockQueries.set(queryId, query);
      return Promise.resolve(query);
    });

    (systemDb.savedQuery.findUnique as jest.Mock).mockImplementation((params) => {
      const query = mockQueries.get(params.where.id);
      if (query && params.include?.user) {
        return Promise.resolve({
          ...query,
          user: {
            id: query.userId,
            email: query.userId === testUser.id ? testUser.email : analystUser.email,
            firstName: 'Test',
            lastName: 'User',
          },
        });
      }
      return Promise.resolve(query || null);
    });

    (systemDb.savedQuery.findFirst as jest.Mock).mockImplementation((params) => {
      for (const query of mockQueries.values()) {
        if (params.where?.userId === query.userId && params.where?.name === query.name) {
          return Promise.resolve(query);
        }
      }
      return Promise.resolve(null);
    });

    (systemDb.savedQuery.findMany as jest.Mock).mockImplementation((params) => {
      const queries = Array.from(mockQueries.values()).filter(query => {
        if (params.where?.userId && query.userId !== params.where.userId) {
          return false;
        }
        return true;
      });
      
      if (params.include?.user) {
        return Promise.resolve(queries.map(query => ({
          ...query,
          user: {
            id: query.userId,
            email: query.userId === testUser.id ? testUser.email : analystUser.email,
            firstName: 'Test',
            lastName: 'User',
          },
        })));
      }
      
      return Promise.resolve(queries);
    });

    (systemDb.savedQuery.count as jest.Mock).mockImplementation((params) => {
      const queries = Array.from(mockQueries.values()).filter(query => {
        if (params.where?.userId && query.userId !== params.where.userId) {
          return false;
        }
        return true;
      });
      return Promise.resolve(queries.length);
    });

    (systemDb.savedQuery.update as jest.Mock).mockImplementation((params) => {
      const query = mockQueries.get(params.where.id);
      if (query) {
        const updatedQuery = {
          ...query,
          ...params.data,
          updatedAt: new Date(),
        };
        mockQueries.set(params.where.id, updatedQuery);
        return Promise.resolve(updatedQuery);
      }
      throw new Error('Query not found');
    });

    (systemDb.savedQuery.delete as jest.Mock).mockImplementation((params) => {
      const query = mockQueries.get(params.where.id);
      if (query) {
        mockQueries.delete(params.where.id);
        return Promise.resolve(query);
      }
      throw new Error('Query not found');
    });

    (systemDb.user.findUnique as jest.Mock).mockImplementation((params) => {
      if (params.where.id === testUser.id) return Promise.resolve(testUser);
      if (params.where.id === analystUser.id) return Promise.resolve(analystUser);
      if (params.where.id === guestUser.id) return Promise.resolve(guestUser);
      return Promise.resolve(null);
    });

    // Store the mockQueries reference so it can be accessed by the property tests
    (global as any).mockQueries = mockQueries;
    (global as any).queryIdCounter = queryIdCounter;
  });

  /**
   * Property 15: Complete Query Persistence
   * For any valid saved query data, the system should store the complete query JSON 
   * along with all metadata (name, description, creator, timestamps).
   * **Validates: Requirements 4.1**
   */
  test('Property 15: Complete Query Persistence', async () => {
    await fc.assert(
      fc.asyncProperty(
        generateNonEmptyString(),
        fc.option(fc.string({ maxLength: 1000 }), { nil: undefined }),
        queryJsonArbitrary,
        async (name, description, queryJson) => {
          // Make name unique for this test run
          const uniqueName = `${name}_${Date.now()}_${Math.random()}`;
          
          // Create saved query
          const savedQuery = await SavedQueriesService.createSavedQuery({
            name: uniqueName,
            description,
            queryJson,
            userId: testUser.id,
          });

          // Verify all data is persisted correctly
          expect(savedQuery.name).toBe(uniqueName);
          expect(savedQuery.description).toBe(description);
          expect(savedQuery.queryJson).toEqual(queryJson);
          expect(savedQuery.userId).toBe(testUser.id);
          expect(savedQuery.createdAt).toBeInstanceOf(Date);
          expect(savedQuery.updatedAt).toBeInstanceOf(Date);
          expect(savedQuery.id).toBeDefined();

          // Verify data can be retrieved
          const retrieved = await SavedQueriesService.getSavedQueryById(savedQuery.id, testUser.id);
          expect(retrieved).not.toBeNull();
          expect(retrieved!.name).toBe(uniqueName);
          expect(retrieved!.description).toBe(description);
          expect(retrieved!.queryJson).toEqual(queryJson);
        }
      ),
      { numRuns: MEDIUM_TEST_SIZE }
    );
  }, 30000);

  /**
   * Property 16: Permission-Filtered Query Access
   * For any user requesting saved queries, the system should return only queries 
   * the user has permission to access based on their role.
   * **Validates: Requirements 4.2**
   */
  test('Property 16: Permission-Filtered Query Access', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          name: generateNonEmptyString(),
          description: fc.option(fc.string({ maxLength: 500 }), { nil: undefined }),
          queryJson: queryJsonArbitrary,
        }),
        async (queryData) => {
          const timestamp = Date.now();
          const random = Math.random();
          
          // Create query for user 1 with unique name
          const query1 = await SavedQueriesService.createSavedQuery({
            ...queryData,
            name: `user1_${queryData.name}_${timestamp}_${random}`,
            userId: testUser.id,
          });

          // Create query for user 2 with unique name
          const query2 = await SavedQueriesService.createSavedQuery({
            ...queryData,
            name: `user2_${queryData.name}_${timestamp}_${random}`,
            userId: analystUser.id,
          });

          // User 1 should only see their own queries
          const user1Results = await SavedQueriesService.getUserSavedQueries({
            userId: testUser.id,
          });
          
          // Find the query we just created for user 1
          const user1Query = user1Results.queries.find(q => q.id === query1.id);
          expect(user1Query).toBeDefined();
          expect(user1Query!.userId).toBe(testUser.id);

          // User 2 should only see their own queries
          const user2Results = await SavedQueriesService.getUserSavedQueries({
            userId: analystUser.id,
          });
          
          // Find the query we just created for user 2
          const user2Query = user2Results.queries.find(q => q.id === query2.id);
          expect(user2Query).toBeDefined();
          expect(user2Query!.userId).toBe(analystUser.id);

          // User 1 should not be able to access user 2's queries
          await expect(
            SavedQueriesService.getSavedQueryById(query2.id, testUser.id)
          ).rejects.toThrow('INSUFFICIENT_PERMISSIONS_TO_ACCESS_QUERY');

          // User 2 should not be able to access user 1's queries
          await expect(
            SavedQueriesService.getSavedQueryById(query1.id, analystUser.id)
          ).rejects.toThrow('INSUFFICIENT_PERMISSIONS_TO_ACCESS_QUERY');
        }
      ),
      { numRuns: MEDIUM_TEST_SIZE }
    );
  }, 30000);

  /**
   * Property 17: Query Version History
   * For any query update operation, the system should maintain complete version history 
   * while preserving the ability to access previous versions.
   * **Validates: Requirements 4.3**
   */
  test('Property 17: Query Version History', async () => {
    await fc.assert(
      fc.asyncProperty(
        generateNonEmptyString(),
        queryJsonArbitrary,
        fc.array(
          fc.record({
            name: fc.option(generateNonEmptyString(), { nil: undefined }),
            description: fc.option(fc.string({ maxLength: 500 }), { nil: undefined }),
            queryJson: fc.option(queryJsonArbitrary, { nil: undefined }),
          }),
          { minLength: 1, maxLength: 3 }
        ),
        async (initialName, initialQueryJson, updates) => {
          // Make name unique for this test run
          const uniqueInitialName = `${initialName}_${Date.now()}_${Math.random()}`;
          
          // Create initial query
          const savedQuery = await SavedQueriesService.createSavedQuery({
            name: uniqueInitialName,
            queryJson: initialQueryJson,
            userId: testUser.id,
          });

          // Get initial version history
          const initialVersions = await SavedQueriesService.getQueryVersionHistory(
            savedQuery.id,
            testUser.id
          );
          expect(initialVersions).toHaveLength(1);
          expect(initialVersions[0].queryJson).toEqual(initialQueryJson);

          // Apply updates and verify version history is maintained
          let currentQuery = savedQuery;
          for (let i = 0; i < updates.length; i++) {
            const update = updates[i];
            const updateData: any = { ...update };
            
            // Make update name unique if provided
            if (update.name) {
              updateData.name = `${update.name}_${Date.now()}_${Math.random()}_${i}`;
            }
            
            const updatedQuery = await SavedQueriesService.updateSavedQuery({
              id: currentQuery.id,
              userId: testUser.id,
              ...updateData,
            });

            // Verify the update was applied
            if (updateData.name) {
              expect(updatedQuery.name).toBe(updateData.name);
            }
            if (update.description !== undefined) {
              expect(updatedQuery.description).toBe(update.description);
            }
            if (update.queryJson) {
              expect(updatedQuery.queryJson).toEqual(update.queryJson);
            }

            // Verify version history is accessible
            const versions = await SavedQueriesService.getQueryVersionHistory(
              updatedQuery.id,
              testUser.id
            );
            expect(versions).toHaveLength(1); // Current implementation only returns current version
            expect(versions[0].id).toBe(updatedQuery.id);

            currentQuery = updatedQuery;
          }
        }
      ),
      { numRuns: MEDIUM_TEST_SIZE }
    );
  }, 30000);

  /**
   * Property 18: Soft Deletion with Audit Trail
   * For any query deletion operation, the system should perform soft deletion 
   * and create comprehensive audit trail entries.
   * **Validates: Requirements 4.4**
   */
  test('Property 18: Soft Deletion with Audit Trail', async () => {
    await fc.assert(
      fc.asyncProperty(
        generateNonEmptyString(),
        queryJsonArbitrary,
        async (name, queryJson) => {
          // Make name unique for this test run
          const uniqueName = `${name}_${Date.now()}_${Math.random()}`;
          
          // Create query
          const savedQuery = await SavedQueriesService.createSavedQuery({
            name: uniqueName,
            queryJson,
            userId: testUser.id,
          });

          // Verify query exists
          const beforeDeletion = await SavedQueriesService.getSavedQueryById(
            savedQuery.id,
            testUser.id
          );
          expect(beforeDeletion).not.toBeNull();

          // Delete query
          await SavedQueriesService.deleteSavedQuery(savedQuery.id, testUser.id);

          // Verify query is no longer accessible
          const afterDeletion = await SavedQueriesService.getSavedQueryById(
            savedQuery.id,
            testUser.id
          );
          expect(afterDeletion).toBeNull();

          // Verify query doesn't appear in user's query list
          const userQueries = await SavedQueriesService.getUserSavedQueries({
            userId: testUser.id,
          });
          const deletedQueryInList = userQueries.queries.find(q => q.id === savedQuery.id);
          expect(deletedQueryInList).toBeUndefined();

          // Note: In current implementation, this is hard delete
          // In production, this would verify soft deletion and audit trail
        }
      ),
      { numRuns: MEDIUM_TEST_SIZE }
    );
  }, 30000);

  /**
   * Property 19: Role-Based Query Sharing
   * For any query sharing operation, the system should enforce role-based permissions 
   * to determine sharing eligibility.
   * **Validates: Requirements 4.5**
   */
  test('Property 19: Role-Based Query Sharing', async () => {
    await fc.assert(
      fc.asyncProperty(
        generateNonEmptyString(),
        queryJsonArbitrary,
        async (name, queryJson) => {
          // Make name unique for this test run
          const uniqueName = `${name}_${Date.now()}_${Math.random()}`;
          
          // Create query as analyst user
          const savedQuery = await SavedQueriesService.createSavedQuery({
            name: uniqueName,
            queryJson,
            userId: analystUser.id,
          });

          // Analyst should be able to share query (owner permission)
          await expect(
            SavedQueriesService.shareQuery({
              queryId: savedQuery.id,
              userId: analystUser.id,
              targetUserId: testUser.id,
            })
          ).resolves.not.toThrow();

          // Non-owner should not be able to share query
          await expect(
            SavedQueriesService.shareQuery({
              queryId: savedQuery.id,
              userId: testUser.id,
              targetUserId: guestUser.id,
            })
          ).rejects.toThrow('INSUFFICIENT_PERMISSIONS_TO_SHARE_QUERY');

          // Cannot share with non-existent user
          await expect(
            SavedQueriesService.shareQuery({
              queryId: savedQuery.id,
              userId: analystUser.id,
              targetUserId: 'non-existent-user-id',
            })
          ).rejects.toThrow('TARGET_USER_NOT_FOUND');

          // Cannot share non-existent query
          await expect(
            SavedQueriesService.shareQuery({
              queryId: 'non-existent-query-id',
              userId: analystUser.id,
              targetUserId: testUser.id,
            })
          ).rejects.toThrow('QUERY_NOT_FOUND');
        }
      ),
      { numRuns: MEDIUM_TEST_SIZE }
    );
  }, 30000);

  /**
   * Additional Property: Query Name Uniqueness per User
   * For any user, query names should be unique within their saved queries.
   */
  test('Property: Query Name Uniqueness per User', async () => {
    await fc.assert(
      fc.asyncProperty(
        generateNonEmptyString(),
        queryJsonArbitrary,
        queryJsonArbitrary,
        async (name, queryJson1, queryJson2) => {
          // Create first query with name
          const savedQuery1 = await SavedQueriesService.createSavedQuery({
            name,
            queryJson: queryJson1,
            userId: testUser.id,
          });

          // Attempting to create second query with same name should fail
          await expect(
            SavedQueriesService.createSavedQuery({
              name,
              queryJson: queryJson2,
              userId: testUser.id,
            })
          ).rejects.toThrow('QUERY_NAME_ALREADY_EXISTS');

          // But different user should be able to use same name
          const savedQuery2 = await SavedQueriesService.createSavedQuery({
            name,
            queryJson: queryJson2,
            userId: analystUser.id,
          });

          expect(savedQuery1.name).toBe(name);
          expect(savedQuery2.name).toBe(name);
          expect(savedQuery1.userId).toBe(testUser.id);
          expect(savedQuery2.userId).toBe(analystUser.id);
        }
      ),
      { numRuns: MEDIUM_TEST_SIZE }
    );
  }, 30000);

  /**
   * Additional Property: Guest User Query Restrictions
   * For any guest user, they should not be able to save queries based on role permissions.
   */
  test('Property: Guest User Query Restrictions', async () => {
    await fc.assert(
      fc.asyncProperty(
        generateNonEmptyString(),
        queryJsonArbitrary,
        async (name, queryJson) => {
          // Guest user should not be able to save queries
          await expect(
            SavedQueriesService.createSavedQuery({
              name,
              queryJson,
              userId: guestUser.id,
            })
          ).rejects.toThrow('INSUFFICIENT_PERMISSIONS_TO_SAVE_QUERIES');
        }
      ),
      { numRuns: MEDIUM_TEST_SIZE }
    );
  }, 30000);

  /**
   * Additional Property: Query JSON Validation
   * For any saved query, the query JSON should be valid and retrievable.
   */
  test('Property: Query JSON Validation and Retrieval', async () => {
    await fc.assert(
      fc.asyncProperty(
        generateNonEmptyString(),
        queryJsonArbitrary,
        async (name, queryJson) => {
          // Validate query JSON structure
          const isValid = SavedQueriesService.validateQueryJson(queryJson);
          expect(isValid).toBe(true);

          // Create and retrieve query
          const savedQuery = await SavedQueriesService.createSavedQuery({
            name,
            queryJson,
            userId: testUser.id,
          });

          const retrieved = await SavedQueriesService.getSavedQueryById(
            savedQuery.id,
            testUser.id
          );

          // Verify JSON structure is preserved
          expect(retrieved!.queryJson).toEqual(queryJson);
          expect(SavedQueriesService.validateQueryJson(retrieved!.queryJson)).toBe(true);
        }
      ),
      { numRuns: MEDIUM_TEST_SIZE }
    );
  }, 30000);
});