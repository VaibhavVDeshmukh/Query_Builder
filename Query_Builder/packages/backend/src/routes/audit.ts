import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { AuditLoggerService, AuditEventType, AuditSeverity } from '../audit/audit-logger.service';

const router = Router();

// Authentication disabled - no middleware applied

// Validation schemas
const AuditLogQuerySchema = z.object({
  userId: z.string().optional(),
  eventTypes: z.array(z.nativeEnum(AuditEventType)).optional(),
  severity: z.array(z.nativeEnum(AuditSeverity)).optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  ipAddress: z.string().optional(),
  endpoint: z.string().optional(),
  success: z.boolean().optional(),
  limit: z.number().min(1).max(1000).optional(),
  offset: z.number().min(0).optional(),
  sortBy: z.enum(['timestamp', 'severity', 'eventType']).optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
  search: z.string().optional(),
});

const RetentionPolicySchema = z.object({
  retentionDays: z.number().min(1).max(2555), // Max ~7 years
});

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
  pagination?: {
    total: number;
    limit: number;
    offset: number;
    hasMore: boolean;
  };
}

/**
 * Generate a unique request ID for error tracking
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
function createSuccessResponse<T>(
  data: T,
  pagination?: { total: number; limit: number; offset: number }
): SuccessResponse<T> {
  const response: SuccessResponse<T> = {
    success: true,
    data,
    timestamp: new Date().toISOString(),
  };

  if (pagination) {
    response.pagination = {
      ...pagination,
      hasMore: pagination.offset + pagination.limit < pagination.total,
    };
  }

  return response;
}

/**
 * GET /audit/logs
 * Retrieve audit logs with filtering and pagination
 * Authentication disabled - open access
 */
router.get('/logs', async (req: Request, res: Response) => {
  try {
    const userId = 'anonymous'; // Authentication disabled

    // Validate query parameters
    const validationResult = AuditLogQuerySchema.safeParse(req.query);
    if (!validationResult.success) {
      return res.status(400).json(
        createErrorResponse(
          'VALIDATION_ERROR',
          'Invalid query parameters',
          { errors: validationResult.error.errors }
        )
      );
    }

    const queryParams = validationResult.data;

    // Build query options
    const queryOptions = {
      userId: queryParams.userId,
      eventTypes: queryParams.eventTypes,
      severity: queryParams.severity,
      startDate: queryParams.startDate ? new Date(queryParams.startDate) : undefined,
      endDate: queryParams.endDate ? new Date(queryParams.endDate) : undefined,
      ipAddress: queryParams.ipAddress,
      endpoint: queryParams.endpoint,
      success: queryParams.success,
      limit: queryParams.limit || 50,
      offset: queryParams.offset || 0,
      sortBy: queryParams.sortBy || 'timestamp',
      sortOrder: queryParams.sortOrder || 'desc',
    };

    // Get audit logs
    const result = await AuditLoggerService.getAuditLogs(queryOptions);

    // Filter logs by search term if provided
    let filteredLogs = result.logs;
    if (queryParams.search) {
      const searchTerm = queryParams.search.toLowerCase();
      filteredLogs = result.logs.filter(log =>
        log.message.toLowerCase().includes(searchTerm) ||
        log.eventType.toLowerCase().includes(searchTerm) ||
        log.endpoint?.toLowerCase().includes(searchTerm)
      );
    }

    res.json(
      createSuccessResponse(
        {
          logs: filteredLogs,
          summary: {
            totalLogs: result.totalCount,
            filteredCount: filteredLogs.length,
            dateRange: {
              start: queryOptions.startDate,
              end: queryOptions.endDate,
            },
          },
        },
        {
          total: result.totalCount,
          limit: queryOptions.limit,
          offset: queryOptions.offset,
        }
      )
    );
  } catch (error) {
    console.error('Audit logs retrieval error:', error);
    
    await AuditLoggerService.logSystemError(
      'AUDIT_LOG_RETRIEVAL_ERROR',
      error as Error,
      req,
      { operation: 'get_audit_logs' }
    );

    res.status(500).json(
      createErrorResponse(
        'AUDIT_RETRIEVAL_ERROR',
        'Failed to retrieve audit logs',
        { details: error instanceof Error ? error.message : 'Unknown error' }
      )
    );
  }
});

/**
 * GET /audit/stats
 * Get audit log statistics for dashboard
 * Authentication disabled - open access
 */
router.get('/stats', async (req: Request, res: Response) => {
  try {
    // Parse date range from query parameters
    const startDate = req.query.startDate 
      ? new Date(req.query.startDate as string)
      : new Date(Date.now() - 24 * 60 * 60 * 1000); // Default: last 24 hours
    
    const endDate = req.query.endDate 
      ? new Date(req.query.endDate as string)
      : new Date(); // Default: now

    // Validate date range
    if (startDate >= endDate) {
      return res.status(400).json(
        createErrorResponse(
          'INVALID_DATE_RANGE',
          'Start date must be before end date'
        )
      );
    }

    // Get audit statistics
    const stats = await AuditLoggerService.getAuditStatistics({
      startDate,
      endDate,
    });

    res.json(
      createSuccessResponse({
        statistics: stats,
        dateRange: {
          start: startDate,
          end: endDate,
        },
        generatedAt: new Date(),
      })
    );
  } catch (error) {
    console.error('Audit statistics error:', error);
    
    await AuditLoggerService.logSystemError(
      'AUDIT_STATS_ERROR',
      error as Error,
      req,
      { operation: 'get_audit_stats' }
    );

    res.status(500).json(
      createErrorResponse(
        'AUDIT_STATS_ERROR',
        'Failed to retrieve audit statistics',
        { details: error instanceof Error ? error.message : 'Unknown error' }
      )
    );
  }
});

/**
 * GET /audit/events/types
 * Get available audit event types and severities
 * Authentication disabled - open access
 */
router.get('/events/types', async (req: Request, res: Response) => {
  try {
    // Return available event types and severities
    const eventTypes = Object.values(AuditEventType).map(type => ({
      value: type,
      label: type.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase()),
      category: type.split('_')[0].toLowerCase(),
    }));

    const severityLevels = Object.values(AuditSeverity).map(severity => ({
      value: severity,
      label: severity.toLowerCase().replace(/\b\w/g, l => l.toUpperCase()),
      color: getSeverityColor(severity),
    }));

    res.json(
      createSuccessResponse({
        eventTypes,
        severityLevels,
        categories: [
          { value: 'query', label: 'Query Operations' },
          { value: 'export', label: 'Export Operations' },
          { value: 'user', label: 'Authentication' },
          { value: 'security', label: 'Security Events' },
          { value: 'saved', label: 'Saved Queries' },
          { value: 'system', label: 'System Events' },
        ],
      })
    );
  } catch (error) {
    console.error('Event types retrieval error:', error);
    
    res.status(500).json(
      createErrorResponse(
        'EVENT_TYPES_ERROR',
        'Failed to retrieve event types',
        { details: error instanceof Error ? error.message : 'Unknown error' }
      )
    );
  }
});

/**
 * POST /audit/retention/cleanup
 * Clean up old audit logs based on retention policy
 * Authentication disabled - open access
 */
router.post('/retention/cleanup', async (req: Request, res: Response) => {
  try {
    const userId = 'anonymous'; // Authentication disabled

    // Validate request body
    const validationResult = RetentionPolicySchema.safeParse(req.body);
    if (!validationResult.success) {
      return res.status(400).json(
        createErrorResponse(
          'VALIDATION_ERROR',
          'Invalid retention policy parameters',
          { errors: validationResult.error.errors }
        )
      );
    }

    const { retentionDays } = validationResult.data;

    // Perform cleanup
    const deletedCount = await AuditLoggerService.cleanupOldAuditLogs(retentionDays);

    // Log the cleanup operation
    await AuditLoggerService.logSystemError(
      'AUDIT_LOG_CLEANUP',
      new Error(`Audit log cleanup completed: ${deletedCount} records deleted`),
      req,
      {
        operation: 'audit_cleanup',
        retentionDays,
        deletedCount,
        performedBy: userId,
      }
    );

    res.json(
      createSuccessResponse({
        deletedCount,
        retentionDays,
        cleanupDate: new Date(),
        performedBy: userId,
      })
    );
  } catch (error) {
    console.error('Audit cleanup error:', error);
    
    await AuditLoggerService.logSystemError(
      'AUDIT_CLEANUP_ERROR',
      error as Error,
      req,
      { operation: 'audit_cleanup' }
    );

    res.status(500).json(
      createErrorResponse(
        'AUDIT_CLEANUP_ERROR',
        'Failed to cleanup audit logs',
        { details: error instanceof Error ? error.message : 'Unknown error' }
      )
    );
  }
});

/**
 * GET /audit/search
 * Advanced search across audit logs
 * Authentication disabled - open access
 */
router.get('/search', async (req: Request, res: Response) => {
  try {
    const userId = 'anonymous'; // Authentication disabled

    const searchTerm = req.query.q as string;
    if (!searchTerm || searchTerm.trim().length < 2) {
      return res.status(400).json(
        createErrorResponse(
          'INVALID_SEARCH_TERM',
          'Search term must be at least 2 characters long'
        )
      );
    }

    const limit = Math.min(parseInt(req.query.limit as string) || 20, 100);
    const offset = parseInt(req.query.offset as string) || 0;

    // Perform search
    const result = await AuditLoggerService.getAuditLogs({
      limit,
      offset,
      sortBy: 'timestamp',
      sortOrder: 'desc',
    });

    // Filter results by search term
    const searchTermLower = searchTerm.toLowerCase();
    const filteredLogs = result.logs.filter(log =>
      log.message.toLowerCase().includes(searchTermLower) ||
      log.eventType.toLowerCase().includes(searchTermLower) ||
      log.endpoint?.toLowerCase().includes(searchTermLower) ||
      log.ipAddress.toLowerCase().includes(searchTermLower) ||
      JSON.stringify(log.details || {}).toLowerCase().includes(searchTermLower)
    );

    res.json(
      createSuccessResponse(
        {
          logs: filteredLogs,
          searchTerm,
          totalMatches: filteredLogs.length,
        },
        {
          total: filteredLogs.length,
          limit,
          offset,
        }
      )
    );
  } catch (error) {
    console.error('Audit search error:', error);
    
    await AuditLoggerService.logSystemError(
      'AUDIT_SEARCH_ERROR',
      error as Error,
      req,
      { operation: 'audit_search', searchTerm: req.query.q }
    );

    res.status(500).json(
      createErrorResponse(
        'AUDIT_SEARCH_ERROR',
        'Failed to search audit logs',
        { details: error instanceof Error ? error.message : 'Unknown error' }
      )
    );
  }
});

/**
 * GET /audit/export
 * Export audit logs to CSV format
 * Authentication disabled - open access
 */
router.get('/export', async (req: Request, res: Response) => {
  try {
    const userId = 'anonymous'; // Authentication disabled

    // Parse query parameters for filtering
    const startDate = req.query.startDate 
      ? new Date(req.query.startDate as string)
      : new Date(Date.now() - 7 * 24 * 60 * 60 * 1000); // Default: last 7 days
    
    const endDate = req.query.endDate 
      ? new Date(req.query.endDate as string)
      : new Date();

    // Get audit logs for export
    const result = await AuditLoggerService.getAuditLogs({
      startDate,
      endDate,
      limit: 10000, // Max export limit
      offset: 0,
      sortBy: 'timestamp',
      sortOrder: 'desc',
    });

    // Convert to CSV format
    const csvHeaders = [
      'Timestamp',
      'Event Type',
      'Severity',
      'User ID',
      'IP Address',
      'Endpoint',
      'Method',
      'Success',
      'Message',
      'Duration (ms)',
    ];

    const csvRows = result.logs.map(log => [
      log.timestamp.toISOString(),
      log.eventType,
      log.severity,
      log.userId || '',
      log.ipAddress,
      log.endpoint || '',
      log.method || '',
      log.success ? 'true' : 'false',
      `"${log.message.replace(/"/g, '""')}"`, // Escape quotes
      log.duration || '',
    ]);

    const csvContent = [
      csvHeaders.join(','),
      ...csvRows.map(row => row.join(','))
    ].join('\n');

    // Set CSV headers
    const filename = `audit_logs_${startDate.toISOString().split('T')[0]}_to_${endDate.toISOString().split('T')[0]}.csv`;
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Cache-Control', 'no-cache');

    // Log the export operation
    await AuditLoggerService.logExportOperation(
      req,
      {
        format: 'CSV' as any,
        rowCount: result.logs.length,
        fileSize: Buffer.byteLength(csvContent, 'utf8'),
        filename,
        success: true,
      },
      ['audit_logs']
    );

    res.send(csvContent);
  } catch (error) {
    console.error('Audit export error:', error);
    
    await AuditLoggerService.logSystemError(
      'AUDIT_EXPORT_ERROR',
      error as Error,
      req,
      { operation: 'audit_export' }
    );

    res.status(500).json(
      createErrorResponse(
        'AUDIT_EXPORT_ERROR',
        'Failed to export audit logs',
        { details: error instanceof Error ? error.message : 'Unknown error' }
      )
    );
  }
});

// Helper function to get severity color for UI
function getSeverityColor(severity: AuditSeverity): string {
  switch (severity) {
    case AuditSeverity.INFO:
      return '#3B82F6'; // Blue
    case AuditSeverity.WARNING:
      return '#F59E0B'; // Yellow
    case AuditSeverity.ERROR:
      return '#EF4444'; // Red
    case AuditSeverity.CRITICAL:
      return '#DC2626'; // Dark Red
    default:
      return '#6B7280'; // Gray
  }
}

export default router;