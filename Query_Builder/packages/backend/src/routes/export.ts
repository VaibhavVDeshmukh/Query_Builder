// Export API routes for CSV and Excel generation

import { Router, Request, Response } from 'express';
import * as fs from 'fs/promises';
import { z } from 'zod';
import { ExportService } from '../export/export.service';
import { QueryExecutionService } from '../query/execution.service';
import { ExportFormat } from '../generated/system-client';
import { QueryJSON, QueryContext } from '../query/types';

const router = Router();

// Authentication disabled - no middleware applied
// Validation schemas
const ExportRequestSchema = z.object({
  queryJson: z.object({
    select: z.array(z.object({
      column: z.string(),
      alias: z.string().optional(),
      aggregation: z.enum(['COUNT', 'SUM', 'AVG', 'MIN', 'MAX']).optional(),
      table: z.string().optional()
    })),
    from: z.string(),
    joins: z.array(z.object({
      type: z.enum(['INNER', 'LEFT', 'RIGHT']),
      table: z.string(),
      on: z.object({
        left: z.string(),
        right: z.string()
      })
    })).optional(),
    where: z.array(z.object({
      column: z.string(),
      operator: z.enum(['=', '!=', '>', '<', '>=', '<=', 'LIKE', 'IN', 'BETWEEN']),
      value: z.any(),
      table: z.string().optional(),
      logicalOperator: z.enum(['AND', 'OR']).optional()
    })).optional(),
    groupBy: z.array(z.string()).optional(),
    having: z.array(z.object({
      column: z.string(),
      operator: z.enum(['=', '!=', '>', '<', '>=', '<=', 'LIKE', 'IN', 'BETWEEN']),
      value: z.any(),
      table: z.string().optional(),
      logicalOperator: z.enum(['AND', 'OR']).optional()
    })).optional(),
    orderBy: z.array(z.object({
      column: z.string(),
      direction: z.enum(['ASC', 'DESC']),
      table: z.string().optional()
    })).optional(),
    limit: z.number().optional(),
    offset: z.number().optional()
  }),
  filename: z.string().optional(),
  options: z.object({
    maxRows: z.number().optional(),
    includeHeaders: z.boolean().optional(),
    dateFormat: z.string().optional(),
    numberFormat: z.string().optional()
  }).optional()
});

const DownloadParamsSchema = z.object({
  exportId: z.string(),
  t: z.string().optional(),
  h: z.string().optional(),
  f: z.string().optional()
});

/**
 * POST /export/csv
 * Generate CSV export from query results
 */
router.post('/csv', async (req: Request, res: Response) => {
  try {
    // Validate request body
    const validationResult = ExportRequestSchema.safeParse(req.body);
    if (!validationResult.success) {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid request body',
          details: validationResult.error.errors
        }
      });
    }

    const { queryJson, filename, options } = validationResult.data;
    const userId = 'anonymous'; // Authentication disabled

    // Execute query to get results
    const queryContext: QueryContext = {
      maxRowLimit: 100000,
      timeoutMs: 30000
    };

    const queryResult = await QueryExecutionService.executeQuery(
      queryJson,
      queryContext,
      { enableLogging: true }
    );

    if (!queryResult.success || !queryResult.result) {
      return res.status(400).json({
        error: {
          code: 'QUERY_EXECUTION_ERROR',
          message: 'Failed to execute query for export',
          details: queryResult.error
        }
      });
    }

    // Generate CSV export
    const exportResult = await ExportService.generateCSVExport({
      queryResult: queryResult.result,
      format: ExportFormat.CSV,
      userId,
      filename
    }, options);

    res.json({
      success: true,
      export: {
        id: exportResult.id,
        downloadUrl: exportResult.downloadUrl,
        fileSize: exportResult.fileSize,
        expiresAt: exportResult.expiresAt,
        rowCount: queryResult.result.data.length
      }
    });

  } catch (error) {
    console.error('CSV export error:', error);
    
    if (error instanceof Error) {
      if (error.message.includes('export limit') || error.message.includes('permissions')) {
        return res.status(403).json({
          error: {
            code: 'EXPORT_FORBIDDEN',
            message: error.message
          }
        });
      }
    }

    res.status(500).json({
      error: {
        code: 'EXPORT_ERROR',
        message: 'Failed to generate CSV export',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    });
  }
});

/**
 * POST /export/excel
 * Generate Excel export from query results
 */
router.post('/excel', async (req: Request, res: Response) => {
  try {
    // Validate request body
    const validationResult = ExportRequestSchema.safeParse(req.body);
    if (!validationResult.success) {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid request body',
          details: validationResult.error.errors
        }
      });
    }

    const { queryJson, filename, options } = validationResult.data;
    const userId = 'anonymous'; // Authentication disabled

    // Execute query to get results
    const queryContext: QueryContext = {
      maxRowLimit: 100000,
      timeoutMs: 30000
    };

    const queryResult = await QueryExecutionService.executeQuery(
      queryJson,
      queryContext,
      { enableLogging: true }
    );

    if (!queryResult.success || !queryResult.result) {
      return res.status(400).json({
        error: {
          code: 'QUERY_EXECUTION_ERROR',
          message: 'Failed to execute query for export',
          details: queryResult.error
        }
      });
    }

    // Generate Excel export
    const exportResult = await ExportService.generateExcelExport({
      queryResult: queryResult.result,
      format: ExportFormat.XLSX,
      userId,
      filename
    }, options);

    res.json({
      success: true,
      export: {
        id: exportResult.id,
        downloadUrl: exportResult.downloadUrl,
        fileSize: exportResult.fileSize,
        expiresAt: exportResult.expiresAt,
        rowCount: queryResult.result.data.length
      }
    });

  } catch (error) {
    console.error('Excel export error:', error);
    
    if (error instanceof Error) {
      if (error.message.includes('export limit') || error.message.includes('permissions')) {
        return res.status(403).json({
          error: {
            code: 'EXPORT_FORBIDDEN',
            message: error.message
          }
        });
      }
    }

    res.status(500).json({
      error: {
        code: 'EXPORT_ERROR',
        message: 'Failed to generate Excel export',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    });
  }
});

/**
 * GET /export/:id/download
 * Download export file with security validation
 */
router.get('/:exportId/download', async (req: Request, res: Response) => {
  try {
    const { exportId } = req.params;
    const { t, h, f } = req.query;
    const userId = 'anonymous'; // Authentication disabled

    // Validate download parameters
    const paramsValidation = DownloadParamsSchema.safeParse({
      exportId,
      t: t as string,
      h: h as string,
      f: f as string
    });

    if (!paramsValidation.success) {
      return res.status(400).json({
        error: {
          code: 'INVALID_DOWNLOAD_PARAMS',
          message: 'Invalid download parameters'
        }
      });
    }

    // Validate security hash if provided
    if (t && h) {
      const isValidHash = ExportService.validateDownloadUrl(exportId, t as string, h as string);
      if (!isValidHash) {
        return res.status(403).json({
          error: {
            code: 'INVALID_DOWNLOAD_LINK',
            message: 'Invalid or expired download link'
          }
        });
      }
    }

    // Get export file
    const exportFile = await ExportService.getExport(exportId, userId);
    if (!exportFile) {
      return res.status(404).json({
        error: {
          code: 'EXPORT_NOT_FOUND',
          message: 'Export not found or expired'
        }
      });
    }

    // Check if file exists
    try {
      await fs.access(exportFile.filePath);
    } catch {
      return res.status(404).json({
        error: {
          code: 'FILE_NOT_FOUND',
          message: 'Export file not found on disk'
        }
      });
    }

    // Set appropriate headers for file download
    res.setHeader('Content-Type', exportFile.mimeType);
    res.setHeader('Content-Disposition', `attachment; filename="${exportFile.filename}"`);
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');

    // Stream file to response
    const fileBuffer = await fs.readFile(exportFile.filePath);
    res.send(fileBuffer);

  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({
      error: {
        code: 'DOWNLOAD_ERROR',
        message: 'Failed to download export file',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    });
  }
});

/**
 * GET /export/history
 * Get user's export history
 */
router.get('/history', async (req: Request, res: Response) => {
  try {
    const userId = 'anonymous'; // Authentication disabled
    const limit = parseInt(req.query.limit as string) || 50;

    const exports = await ExportService.getUserExports(userId, limit);

    res.json({
      success: true,
      exports
    });

  } catch (error) {
    console.error('Export history error:', error);
    res.status(500).json({
      error: {
        code: 'HISTORY_ERROR',
        message: 'Failed to get export history',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    });
  }
});

/**
 * GET /export/stats
 * Get user's export statistics
 */
router.get('/stats', async (req: Request, res: Response) => {
  try {
    const userId = 'anonymous'; // Authentication disabled
    const { startDate, endDate } = req.query;

    let timeRange: { start: Date; end: Date } | undefined;
    if (startDate && endDate) {
      timeRange = {
        start: new Date(startDate as string),
        end: new Date(endDate as string)
      };
    }

    const stats = await ExportService.getExportStats(userId, timeRange);

    res.json({
      success: true,
      stats
    });

  } catch (error) {
    console.error('Export stats error:', error);
    res.status(500).json({
      error: {
        code: 'STATS_ERROR',
        message: 'Failed to get export statistics',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    });
  }
});

/**
 * DELETE /export/cleanup
 * Admin endpoint to cleanup expired exports
 */
router.delete('/cleanup', async (req: Request, res: Response) => {
  try {
    // Authentication disabled - allow cleanup for all users
    const deletedCount = await ExportService.cleanupExpiredExports();

    res.json({
      success: true,
      deletedCount
    });

  } catch (error) {
    console.error('Cleanup error:', error);
    res.status(500).json({
      error: {
        code: 'CLEANUP_ERROR',
        message: 'Failed to cleanup expired exports',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    });
  }
});

export default router;