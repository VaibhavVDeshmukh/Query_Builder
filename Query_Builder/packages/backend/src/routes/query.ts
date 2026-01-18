import { Router, Request, Response } from 'express';
import { QueryExecutionService, QueryExecutionOptions } from '../query/execution.service';
import { QueryContext, QueryJSON } from '../query/types';
import { QueryResultFormatter, FormattingOptions } from '../query/formatter';
import { queryRateLimit } from '../middleware/rateLimiting';
import { z } from 'zod';

/**
 * Query Execution API Endpoints
 * 
 * Provides REST API endpoints for executing database queries through the Query Builder Platform.
 * Authentication and authorization removed for open access.
 * 
 * Requirements: 2.1, 2.2, 2.3, 2.5, 8.2
 */

const router = Router();

// Error response interface
interface ErrorResponse {
  error: {
    code: string;
    message: string;
    details?: Record<string, any>;
    timestamp: string;
    requestId: string;
  };
}

// Success response interface
interface SuccessResponse<T = any> {
  success: true;
  data: T;
  timestamp: string;
  requestId: string;
}

/**
 * Generate a unique request ID for tracking
 */
function generateRequestId(): string {
  return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Create standardized error response
 */
function createErrorResponse(
  code: string,
  message: string,
  details?: Record<string, any>
): ErrorResponse {
  return {
    error: {
      code,
      message,
      details,
      timestamp: new Date().toISOString(),
      requestId: generateRequestId(),
    },
  };
}

/**
 * Create standardized success response
 */
function createSuccessResponse<T>(data: T): SuccessResponse<T> {
  return {
    success: true,
    data,
    timestamp: new Date().toISOString(),
    requestId: generateRequestId(),
  };
}

// Request validation schema
const queryExecutionRequestSchema = z.object({
  query: z.object({}).passthrough(), // Will be validated by QueryValidator
  options: z.object({
    timeoutMs: z.number().int().min(1000).max(300000).optional(), // 1s to 5min
    maxRows: z.number().int().min(1).max(100000).optional(),
    enableLogging: z.boolean().optional().default(true),
    format: z.enum(['json', 'csv', 'excel']).optional().default('json')
  }).optional().default({}),
  formatting: z.object({
    page: z.number().int().min(1).optional().default(1),
    pageSize: z.number().int().min(1).max(1000).optional().default(50),
    includeMetadata: z.boolean().optional().default(true),
    formatDates: z.boolean().optional().default(true),
    formatNumbers: z.boolean().optional().default(true),
    locale: z.string().optional().default('en-US')
  }).optional().default({})
});

/**
 * POST /query/run
 * Execute a query with full validation, security, and execution logic
 * 
 * Requirements: 2.1, 2.2, 2.3, 2.5
 */
router.post('/run', queryRateLimit, async (req: Request, res: Response) => {
  const startTime = Date.now();
  
  try {
    // Validate request body
    const validationResult = queryExecutionRequestSchema.safeParse(req.body);
    if (!validationResult.success) {
      return res.status(400).json(
        createErrorResponse(
          'VALIDATION_ERROR',
          'Invalid request format',
          { 
            validationErrors: validationResult.error.errors,
            expectedFormat: {
              query: 'QueryJSON object',
              options: 'Optional execution options'
            }
          }
        )
      );
    }

    const { query, options, formatting } = validationResult.data;

    // Build query context with full permissions (no authentication)
    const queryContext: QueryContext = {
      maxRowLimit: 10000,
      timeoutMs: options.timeoutMs || 30000
    };

    // Validate query context
    const contextValidation = QueryExecutionService.validateQueryContext(queryContext);
    if (!contextValidation.isValid) {
      return res.status(400).json(
        createErrorResponse(
          'INVALID_CONTEXT',
          'Invalid query execution context',
          { errors: contextValidation.errors }
        )
      );
    }

    // Execute query
    const executionOptions: QueryExecutionOptions = {
      timeoutMs: options.timeoutMs,
      maxRows: options.maxRows,
      enableLogging: options.enableLogging
    };

    const executionResult = await QueryExecutionService.executeQuery(
      query,
      queryContext,
      executionOptions
    );

    if (!executionResult.success) {
      // Map execution errors to appropriate HTTP status codes
      let statusCode = 500;
      switch (executionResult.error?.code) {
        case 'VALIDATION_ERROR':
          statusCode = 400;
          break;
        case 'PERMISSION_DENIED':
          statusCode = 403;
          break;
        case 'QUERY_TIMEOUT':
          statusCode = 408;
          break;
        case 'TRANSLATION_ERROR':
          statusCode = 422;
          break;
        default:
          statusCode = 500;
      }

      return res.status(statusCode).json(
        createErrorResponse(
          executionResult.error?.code || 'EXECUTION_ERROR',
          executionResult.error?.message || 'Query execution failed',
          {
            ...executionResult.error?.details,
            metadata: executionResult.metadata
          }
        )
      );
    }

    // Format successful response
    const formattingOptions: FormattingOptions = {
      page: formatting.page,
      pageSize: formatting.pageSize,
      includeMetadata: formatting.includeMetadata,
      formatDates: formatting.formatDates,
      formatNumbers: formatting.formatNumbers,
      locale: formatting.locale
    };

    // Format the result based on requested format
    let responseData: any;
    
    if (options.format === 'csv') {
      const csvData = QueryResultFormatter.formatForCSV(executionResult.result!);
      responseData = {
        format: 'csv',
        data: csvData.rows,
        headers: csvData.headers,
        metadata: {
          ...executionResult.metadata,
          totalExecutionTime: Date.now() - startTime,
          csvMetadata: csvData.metadata
        }
      };
    } else if (options.format === 'excel') {
      const excelData = QueryResultFormatter.formatForExcel(executionResult.result!);
      responseData = {
        format: 'excel',
        worksheetData: excelData.worksheetData,
        columnTypes: excelData.columnTypes,
        metadata: {
          ...executionResult.metadata,
          totalExecutionTime: Date.now() - startTime,
          excelMetadata: excelData.metadata
        }
      };
    } else {
      // Default JSON format with full formatting
      const formattedResult = QueryResultFormatter.formatResult(
        executionResult.result!,
        formattingOptions
      );
      
      responseData = {
        format: 'json',
        result: formattedResult,
        metadata: {
          ...executionResult.metadata,
          totalExecutionTime: Date.now() - startTime
        }
      };
    }

    // Return formatted response
    res.json(createSuccessResponse(responseData));

  } catch (error) {
    console.error('Query execution error:', error);

    // Handle specific error types
    if (error instanceof Error) {
      return res.status(500).json(
        createErrorResponse(
          'EXECUTION_ERROR',
          'Query execution failed',
          {
            error: error.message,
            totalExecutionTime: Date.now() - startTime
          }
        )
      );
    }

    res.status(500).json(
      createErrorResponse(
        'INTERNAL_SERVER_ERROR',
        'An unexpected error occurred during query execution',
        { totalExecutionTime: Date.now() - startTime }
      )
    );
  }
});

/**
 * POST /query/validate
 * Validate a query without executing it
 */
router.post('/validate', async (req: Request, res: Response) => {
  try {
    const { query } = req.body;

    if (!query) {
      return res.status(400).json(
        createErrorResponse(
          'VALIDATION_ERROR',
          'Query is required',
          { missingFields: { query: true } }
        )
      );
    }

    // Perform validation without execution
    const { QueryValidator } = await import('../query/validation');
    const validationResult = QueryValidator.validateQuery(query);

    if (!validationResult.isValid) {
      return res.status(400).json(
        createErrorResponse(
          'VALIDATION_FAILED',
          'Query validation failed',
          { errors: validationResult.errors }
        )
      );
    }

    // Check permissions
    const { PrismaQueryTranslator } = await import('../query/translator');
    const translatabilityCheck = PrismaQueryTranslator.validateTranslatability(query as QueryJSON);

    res.json(
      createSuccessResponse({
        valid: true,
        translatable: translatabilityCheck.isValid,
        issues: translatabilityCheck.errors,
        message: 'Query validation completed successfully'
      })
    );

  } catch (error) {
    console.error('Query validation error:', error);
    res.status(500).json(
      createErrorResponse(
        'VALIDATION_ERROR',
        'Query validation failed',
        { error: error instanceof Error ? error.message : 'Unknown error' }
      )
    );
  }
});

/**
 * GET /query/stats
 * Get query execution statistics for the current user
 */
router.get('/stats', async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json(
        createErrorResponse(
          'AUTHENTICATION_REQUIRED',
          'User authentication required'
        )
      );
    }

    // Parse optional time range parameters
    const { start, end } = req.query;
    let timeRange: { start: Date; end: Date } | undefined;

    if (start && end) {
      try {
        timeRange = {
          start: new Date(start as string),
          end: new Date(end as string)
        };

        // Validate dates
        if (isNaN(timeRange.start.getTime()) || isNaN(timeRange.end.getTime())) {
          return res.status(400).json(
            createErrorResponse(
              'INVALID_DATE_RANGE',
              'Invalid start or end date format'
            )
          );
        }

        if (timeRange.start >= timeRange.end) {
          return res.status(400).json(
            createErrorResponse(
              'INVALID_DATE_RANGE',
              'Start date must be before end date'
            )
          );
        }
      } catch (error) {
        return res.status(400).json(
          createErrorResponse(
            'INVALID_DATE_RANGE',
            'Invalid date format. Use ISO 8601 format (YYYY-MM-DDTHH:mm:ss.sssZ)'
          )
        );
      }
    }

    const stats = await QueryExecutionService.getExecutionStats(userId, timeRange);

    res.json(
      createSuccessResponse({
        stats,
        timeRange: timeRange ? {
          start: timeRange.start.toISOString(),
          end: timeRange.end.toISOString()
        } : null,
        message: 'Query execution statistics retrieved successfully'
      })
    );

  } catch (error) {
    console.error('Failed to retrieve query stats:', error);
    res.status(500).json(
      createErrorResponse(
        'STATS_RETRIEVAL_FAILED',
        'Failed to retrieve query execution statistics',
        { error: error instanceof Error ? error.message : 'Unknown error' }
      )
    );
  }
});

/**
 * GET /query/health
 * Health check for query execution service
 */
router.get('/health', async (req: Request, res: Response) => {
  try {
    const healthCheck = await QueryExecutionService.healthCheck();

    if (healthCheck.healthy) {
      res.json(
        createSuccessResponse({
          status: 'healthy',
          details: healthCheck.details,
          message: 'Query execution service is healthy'
        })
      );
    } else {
      res.status(503).json(
        createErrorResponse(
          'SERVICE_UNHEALTHY',
          'Query execution service is not healthy',
          healthCheck.details
        )
      );
    }

  } catch (error) {
    console.error('Health check failed:', error);
    res.status(503).json(
      createErrorResponse(
        'HEALTH_CHECK_FAILED',
        'Failed to perform health check',
        { error: error instanceof Error ? error.message : 'Unknown error' }
      )
    );
  }
});

/**
 * Helper function to format query results for CSV export
 */
function formatResultsForCSV(queryResult: any): {
  headers: string[];
  rows: string[][];
} {
  if (!queryResult.data || queryResult.data.length === 0) {
    return {
      headers: [],
      rows: []
    };
  }

  // Extract headers from column metadata or first row
  const headers = queryResult.columns 
    ? queryResult.columns.map((col: any) => col.name)
    : Object.keys(queryResult.data[0]);

  // Convert data rows to string arrays
  const rows = queryResult.data.map((row: any) => 
    headers.map((header: string) => {
      const value = row[header];
      if (value === null || value === undefined) {
        return '';
      }
      if (typeof value === 'object') {
        return JSON.stringify(value);
      }
      return String(value);
    })
  );

  return {
    headers,
    rows
  };
}

export default router;

/**
 * POST /query/run/chunked
 * Execute a query and return results in chunks for large datasets
 * 
 * Requirements: 8.2
 */
router.post('/run/chunked', queryRateLimit, async (req: Request, res: Response) => {
  const startTime = Date.now();
  
  try {
    // Validate request body
    const chunkRequestSchema = queryExecutionRequestSchema.extend({
      chunkSize: z.number().int().min(100).max(5000).optional().default(1000)
    });
    
    const validationResult = chunkRequestSchema.safeParse(req.body);
    if (!validationResult.success) {
      return res.status(400).json(
        createErrorResponse(
          'VALIDATION_ERROR',
          'Invalid request format',
          { validationErrors: validationResult.error.errors }
        )
      );
    }

    const { query, options, formatting, chunkSize } = validationResult.data;
  

    const queryContext: QueryContext = {
      maxRowLimit: 10000,
      timeoutMs: options.timeoutMs || 30000
    };

    // Execute query
    const executionOptions: QueryExecutionOptions = {
      timeoutMs: options.timeoutMs,
      maxRows: options.maxRows,
      enableLogging: options.enableLogging
    };

    const executionResult = await QueryExecutionService.executeQuery(
      query,
      queryContext,
      executionOptions
    );

    if (!executionResult.success) {
      let statusCode = 500;
      switch (executionResult.error?.code) {
        case 'VALIDATION_ERROR':
          statusCode = 400;
          break;
        case 'PERMISSION_DENIED':
          statusCode = 403;
          break;
        case 'QUERY_TIMEOUT':
          statusCode = 408;
          break;
        case 'TRANSLATION_ERROR':
          statusCode = 422;
          break;
      }

      return res.status(statusCode).json(
        createErrorResponse(
          executionResult.error?.code || 'EXECUTION_ERROR',
          executionResult.error?.message || 'Query execution failed',
          {
            ...executionResult.error?.details,
            metadata: executionResult.metadata
          }
        )
      );
    }

    // Create chunked results
    const chunks = QueryResultFormatter.createChunkedResult(
      executionResult.result!,
      chunkSize
    );

    const responseData = {
      format: 'chunked',
      totalChunks: chunks.length,
      chunkSize,
      chunks,
      metadata: {
        ...executionResult.metadata,
        totalExecutionTime: Date.now() - startTime
      }
    };

    res.json(createSuccessResponse(responseData));

  } catch (error) {
    console.error('Chunked query execution error:', error);
    res.status(500).json(
      createErrorResponse(
        'EXECUTION_ERROR',
        'Chunked query execution failed',
        {
          error: error instanceof Error ? error.message : 'Unknown error',
          totalExecutionTime: Date.now() - startTime
        }
      )
    );
  }
});