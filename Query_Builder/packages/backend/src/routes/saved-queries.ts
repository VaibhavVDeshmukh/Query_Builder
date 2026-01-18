import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { CreateSavedQueryRequest, SavedQueriesService, UpdateSavedQueryRequest } from '../queries/saved-queries.service';

const router = Router();
// Authentication disabled - no middleware applied
// Zod schemas for request validation
const QueryJsonSchema = z.object({
  select: z.array(z.object({
    column: z.string(),
    alias: z.string().optional(),
    aggregation: z.enum(['COUNT', 'SUM', 'AVG', 'MIN', 'MAX']).optional(),
    table: z.string().optional(),
  })),
  from: z.string(),
  joins: z.array(z.object({
    type: z.enum(['INNER', 'LEFT', 'RIGHT']),
    table: z.string(),
    on: z.object({
      left: z.string(),
      right: z.string(),
    }),
  })).optional(),
  where: z.array(z.object({
    column: z.string(),
    operator: z.enum(['=', '!=', '>', '<', '>=', '<=', 'LIKE', 'IN', 'BETWEEN']),
    value: z.any(),
    table: z.string().optional(),
    logicalOperator: z.enum(['AND', 'OR']).optional(),
  })).optional(),
  groupBy: z.array(z.string()).optional(),
  having: z.array(z.object({
    column: z.string(),
    operator: z.enum(['=', '!=', '>', '<', '>=', '<=', 'LIKE', 'IN', 'BETWEEN']),
    value: z.any(),
    table: z.string().optional(),
    logicalOperator: z.enum(['AND', 'OR']).optional(),
  })).optional(),
  orderBy: z.array(z.object({
    column: z.string(),
    direction: z.enum(['ASC', 'DESC']),
    table: z.string().optional(),
  })).optional(),
  limit: z.number().optional(),
  offset: z.number().optional(),
});

const CreateSavedQuerySchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().max(1000).optional(),
  queryJson: QueryJsonSchema,
});

export type CreateSavedQueryType = z.infer<typeof CreateSavedQuerySchema>;

const UpdateSavedQuerySchema = z.object({
  name: z.string().min(1).max(255).optional(),
  description: z.string().max(1000).optional(),
  queryJson: QueryJsonSchema.optional(),
});

export type UpdateSavedQueryType = z.infer<typeof UpdateSavedQuerySchema>;

const QueryListSchema = z.object({
  limit: z.coerce.number().min(1).max(100).default(50),
  offset: z.coerce.number().min(0).default(0),
  search: z.string().optional(),
  sortBy: z.enum(['name', 'createdAt', 'updatedAt']).default('updatedAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

const ShareQuerySchema = z.object({
  targetUserId: z.string(),
});

const DuplicateQuerySchema = z.object({
  newName: z.string().min(1).max(255).optional(),
});

const SearchQueriesSchema = z.object({
  q: z.string().min(1),
  limit: z.coerce.number().min(1).max(50).default(20),
  offset: z.coerce.number().min(0).default(0),
  includeShared: z.coerce.boolean().default(false),
});



/**
 * POST /queries/save - Save a new query
 */
router.post('/save', async (req: Request, res: Response) => {
  try {
    const validatedData = CreateSavedQuerySchema.parse(req.body);
    const body: CreateSavedQueryRequest   = {
         ...validatedData,
    }
    const savedQuery = await SavedQueriesService.createSavedQuery(body);

    res.status(201).json({
      success: true,
      data: savedQuery,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: 'VALIDATION_ERROR',
        details: error.errors,
      });
    }

    if (error instanceof Error) {
      switch (error.message) {
        case 'INSUFFICIENT_PERMISSIONS_TO_SAVE_QUERIES':
          return res.status(403).json({
            success: false,
            error: 'INSUFFICIENT_PERMISSIONS',
            message: 'You do not have permission to save queries',
          });
        case 'QUERY_NAME_ALREADY_EXISTS':
          return res.status(409).json({
            success: false,
            error: 'QUERY_NAME_EXISTS',
            message: 'A query with this name already exists',
          });
        default:
          console.error('Error saving query:', error);
          return res.status(500).json({
            success: false,
            error: 'INTERNAL_ERROR',
            message: 'Failed to save query',
          });
      }
    }

    res.status(500).json({
      success: false,
      error: 'UNKNOWN_ERROR',
      message: 'An unexpected error occurred',
    });
  }
});

/**
 * GET /queries/my - Get user's saved queries
 */
router.get('/my', async (req: Request, res: Response) => {
  try {
    const validatedQuery = QueryListSchema.parse(req.query);

    const result = await SavedQueriesService.getUserSavedQueries({
      ...validatedQuery,
    });

    res.json({
      success: true,
      data: result.queries,
      pagination: {
        total: result.totalCount,
        limit: validatedQuery.limit,
        offset: validatedQuery.offset,
        hasMore: validatedQuery.offset + validatedQuery.limit < result.totalCount,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: 'VALIDATION_ERROR',
        details: error.errors,
      });
    }

    console.error('Error fetching user queries:', error);
    res.status(500).json({
      success: false,
      error: 'INTERNAL_ERROR',
      message: 'Failed to fetch queries',
    });
  }
});

/**
 * GET /queries/:id - Get specific saved query
 */
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const queryId = req.params.id;
    const userId = 'anonymous'; // Authentication disabled

    const savedQuery = await SavedQueriesService.getSavedQueryById(queryId, userId);

    if (!savedQuery) {
      return res.status(404).json({
        success: false,
        error: 'QUERY_NOT_FOUND',
        message: 'Query not found',
      });
    }

    res.json({
      success: true,
      data: savedQuery,
    });
  } catch (error) {
    if (error instanceof Error) {
      switch (error.message) {
        case 'INSUFFICIENT_PERMISSIONS_TO_ACCESS_QUERY':
          return res.status(403).json({
            success: false,
            error: 'INSUFFICIENT_PERMISSIONS',
            message: 'You do not have permission to access this query',
          });
        default:
          console.error('Error fetching query:', error);
          return res.status(500).json({
            success: false,
            error: 'INTERNAL_ERROR',
            message: 'Failed to fetch query',
          });
      }
    }

    res.status(500).json({
      success: false,
      error: 'UNKNOWN_ERROR',
      message: 'An unexpected error occurred',
    });
  }
});

/**
 * PUT /queries/:id - Update saved query
 */
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const queryId = req.params.id;
    const userId = 'anonymous'; // Authentication disabled
    const validatedData = UpdateSavedQuerySchema.parse(req.body);
    const body:UpdateSavedQueryRequest = {
      id: queryId,
      userId,
      ...validatedData,
    }
    const updatedQuery = await SavedQueriesService.updateSavedQuery(body);

    res.json({
      success: true,
      data: updatedQuery,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: 'VALIDATION_ERROR',
        details: error.errors,
      });
    }

    if (error instanceof Error) {
      switch (error.message) {
        case 'QUERY_NOT_FOUND':
          return res.status(404).json({
            success: false,
            error: 'QUERY_NOT_FOUND',
            message: 'Query not found',
          });
        case 'INSUFFICIENT_PERMISSIONS_TO_UPDATE_QUERY':
          return res.status(403).json({
            success: false,
            error: 'INSUFFICIENT_PERMISSIONS',
            message: 'You do not have permission to update this query',
          });
        case 'QUERY_NAME_ALREADY_EXISTS':
          return res.status(409).json({
            success: false,
            error: 'QUERY_NAME_EXISTS',
            message: 'A query with this name already exists',
          });
        default:
          console.error('Error updating query:', error);
          return res.status(500).json({
            success: false,
            error: 'INTERNAL_ERROR',
            message: 'Failed to update query',
          });
      }
    }

    res.status(500).json({
      success: false,
      error: 'UNKNOWN_ERROR',
      message: 'An unexpected error occurred',
    });
  }
});

/**
 * DELETE /queries/:id - Delete saved query (soft delete)
 */
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const queryId = req.params.id;
    const userId = 'anonymous'; // Authentication disabled

    await SavedQueriesService.deleteSavedQuery(queryId, userId);

    res.json({
      success: true,
      message: 'Query deleted successfully',
    });
  } catch (error) {
    if (error instanceof Error) {
      switch (error.message) {
        case 'QUERY_NOT_FOUND':
          return res.status(404).json({
            success: false,
            error: 'QUERY_NOT_FOUND',
            message: 'Query not found',
          });
        case 'INSUFFICIENT_PERMISSIONS_TO_DELETE_QUERY':
          return res.status(403).json({
            success: false,
            error: 'INSUFFICIENT_PERMISSIONS',
            message: 'You do not have permission to delete this query',
          });
        default:
          console.error('Error deleting query:', error);
          return res.status(500).json({
            success: false,
            error: 'INTERNAL_ERROR',
            message: 'Failed to delete query',
          });
      }
    }

    res.status(500).json({
      success: false,
      error: 'UNKNOWN_ERROR',
      message: 'An unexpected error occurred',
    });
  }
});

/**
 * GET /queries/:id/versions - Get query version history
 */
router.get('/:id/versions', async (req: Request, res: Response) => {
  try {
    const queryId = req.params.id;
    const userId = 'anonymous'; // Authentication disabled

    const versions = await SavedQueriesService.getQueryVersionHistory(queryId, userId);

    res.json({
      success: true,
      data: versions,
    });
  } catch (error) {
    if (error instanceof Error) {
      switch (error.message) {
        case 'QUERY_NOT_FOUND':
          return res.status(404).json({
            success: false,
            error: 'QUERY_NOT_FOUND',
            message: 'Query not found',
          });
        default:
          console.error('Error fetching query versions:', error);
          return res.status(500).json({
            success: false,
            error: 'INTERNAL_ERROR',
            message: 'Failed to fetch query versions',
          });
      }
    }

    res.status(500).json({
      success: false,
      error: 'UNKNOWN_ERROR',
      message: 'An unexpected error occurred',
    });
  }
});

/**
 * POST /queries/:id/share - Share query with another user
 */
router.post('/:id/share', async (req: Request, res: Response) => {
  try {
    const queryId = req.params.id;
    const userId = 'anonymous'; // Authentication disabled
    const validatedData = ShareQuerySchema.parse(req.body);

    await SavedQueriesService.shareQuery({
      queryId,
      userId,
      targetUserId: validatedData.targetUserId,
    });

    res.json({
      success: true,
      message: 'Query shared successfully',
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: 'VALIDATION_ERROR',
        details: error.errors,
      });
    }

    if (error instanceof Error) {
      switch (error.message) {
        case 'QUERY_NOT_FOUND':
          return res.status(404).json({
            success: false,
            error: 'QUERY_NOT_FOUND',
            message: 'Query not found',
          });
        case 'INSUFFICIENT_PERMISSIONS_TO_SHARE_QUERY':
          return res.status(403).json({
            success: false,
            error: 'INSUFFICIENT_PERMISSIONS',
            message: 'You do not have permission to share this query',
          });
        case 'TARGET_USER_NOT_FOUND':
          return res.status(404).json({
            success: false,
            error: 'USER_NOT_FOUND',
            message: 'Target user not found',
          });
        default:
          console.error('Error sharing query:', error);
          return res.status(500).json({
            success: false,
            error: 'INTERNAL_ERROR',
            message: 'Failed to share query',
          });
      }
    }

    res.status(500).json({
      success: false,
      error: 'UNKNOWN_ERROR',
      message: 'An unexpected error occurred',
    });
  }
});

/**
 * GET /queries/shared - Get queries shared with user
 */
router.get('/shared', async (req: Request, res: Response) => {
  try {
    const userId = 'anonymous'; // Authentication disabled

    const sharedQueries = await SavedQueriesService.getSharedQueries(userId);

    res.json({
      success: true,
      data: sharedQueries,
    });
  } catch (error) {
    console.error('Error fetching shared queries:', error);
    res.status(500).json({
      success: false,
      error: 'INTERNAL_ERROR',
      message: 'Failed to fetch shared queries',
    });
  }
});

/**
 * POST /queries/:id/duplicate - Duplicate a saved query
 */
router.post('/:id/duplicate', async (req: Request, res: Response) => {
  try {
    const queryId = req.params.id;
    const userId = 'anonymous'; // Authentication disabled
    const validatedData = DuplicateQuerySchema.parse(req.body);

    const duplicatedQuery = await SavedQueriesService.duplicateQuery(
      queryId,
      userId,
      validatedData.newName
    );

    res.status(201).json({
      success: true,
      data: duplicatedQuery,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: 'VALIDATION_ERROR',
        details: error.errors,
      });
    }

    if (error instanceof Error) {
      switch (error.message) {
        case 'QUERY_NOT_FOUND':
          return res.status(404).json({
            success: false,
            error: 'QUERY_NOT_FOUND',
            message: 'Query not found',
          });
        case 'QUERY_NAME_ALREADY_EXISTS':
          return res.status(409).json({
            success: false,
            error: 'QUERY_NAME_EXISTS',
            message: 'A query with this name already exists',
          });
        default:
          console.error('Error duplicating query:', error);
          return res.status(500).json({
            success: false,
            error: 'INTERNAL_ERROR',
            message: 'Failed to duplicate query',
          });
      }
    }

    res.status(500).json({
      success: false,
      error: 'UNKNOWN_ERROR',
      message: 'An unexpected error occurred',
    });
  }
});

/**
 * GET /queries/search - Search queries
 */
router.get('/search', async (req: Request, res: Response) => {
  try {
    const validatedQuery = SearchQueriesSchema.parse(req.query);
    const userId = 'anonymous'; // Authentication disabled

    const result = await SavedQueriesService.searchQueries(
      userId,
      validatedQuery.q,
      {
        limit: validatedQuery.limit,
        offset: validatedQuery.offset,
        includeShared: validatedQuery.includeShared,
      }
    );

    res.json({
      success: true,
      data: result.queries,
      pagination: {
        total: result.totalCount,
        limit: validatedQuery.limit,
        offset: validatedQuery.offset,
        hasMore: validatedQuery.offset + validatedQuery.limit < result.totalCount,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: 'VALIDATION_ERROR',
        details: error.errors,
      });
    }

    console.error('Error searching queries:', error);
    res.status(500).json({
      success: false,
      error: 'INTERNAL_ERROR',
      message: 'Failed to search queries',
    });
  }
});

/**
 * GET /queries/statistics - Get user's query statistics
 */
router.get('/statistics', async (req: Request, res: Response) => {
  try {
    const userId = 'anonymous'; // Authentication disabled

    const statistics = await SavedQueriesService.getQueryStatistics(userId);

    res.json({
      success: true,
      data: statistics,
    });
  } catch (error) {
    console.error('Error fetching query statistics:', error);
    res.status(500).json({
      success: false,
      error: 'INTERNAL_ERROR',
      message: 'Failed to fetch query statistics',
    });
  }
});

export default router;