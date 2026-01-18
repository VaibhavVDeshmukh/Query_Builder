import { Router, Request, Response } from 'express';
import { MetadataService } from '../schema/metadata.service';
import { metadataRateLimit } from '../middleware/rateLimiting';
import { z } from 'zod';

/**
 * Schema Introspection API Endpoints
 * 
 * Provides REST API endpoints for retrieving and managing database schema metadata.
 * Authentication and authorization removed for open access.
 * 
 * Requirements: 3.4
 */

const router = Router();
const metadataService = new MetadataService();

/**
 * GET /metadata
 * Retrieves current database schema metadata (no authentication required)
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    // Get full schema
    const schema = await metadataService.getCurrentMetadata();
    
    // Build permissions object - grant full access to all tables
    const permissions: any = {
      tables: {},
      maxRowLimit: 10000 // Default max row limit
    };
    
    // Grant access to all tables and columns
    for (const table of schema.tables) {
      permissions.tables[table.name] = {
        read: true,
        columns: {}
      };
      
      // Mark all columns as accessible
      for (const column of table.columns) {
        permissions.tables[table.name].columns[column.name] = true;
      }
    }
    
    res.json({
      success: true,
      data: {
        schema,
        permissions
      },
      message: 'Metadata retrieved successfully'
    });
  } catch (error) {
    console.error('Failed to retrieve metadata:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'METADATA_RETRIEVAL_FAILED',
        message: 'Failed to retrieve database metadata',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    });
  }
});

/**
 * GET /metadata/user
 * Retrieves all metadata (authentication removed)
 */
router.get('/user', async (req: Request, res: Response) => {
  try {
    const tables = await metadataService.getCurrentMetadata();
    
    res.json({
      success: true,
      data: {
        tables: tables.tables,
        lastUpdated: tables.lastUpdated
      },
      message: 'User metadata retrieved successfully'
    });
  } catch (error) {
    console.error('Failed to retrieve user metadata:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'USER_METADATA_RETRIEVAL_FAILED',
        message: 'Failed to retrieve user-specific metadata',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    });
  }
});

/**
 * POST /metadata/refresh
 * Triggers a refresh of database schema metadata (no authentication required)
 */
router.post('/refresh', metadataRateLimit, async (req: Request, res: Response) => {
  try {
    console.log('Metadata refresh initiated');
    
    const refreshedMetadata = await metadataService.refreshMetadata();
    
    // Validate saved queries compatibility after refresh
    const compatibility = await metadataService.validateSavedQueriesCompatibility();
    
    res.json({
      success: true,
      data: {
        metadata: refreshedMetadata,
        compatibility: {
          compatibleQueries: compatibility.compatible.length,
          incompatibleQueries: compatibility.incompatible.length,
          issues: compatibility.incompatible
        }
      },
      message: `Metadata refreshed successfully. Discovered ${refreshedMetadata.tables.length} tables.`
    });
  } catch (error) {
    console.error('Failed to refresh metadata:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'METADATA_REFRESH_FAILED',
        message: 'Failed to refresh database metadata',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    });
  }
});

/**
 * GET /metadata/tables/:tableName
 * Retrieves detailed information for a specific table (no authentication required)
 */
router.get('/tables/:tableName', async (req: Request, res: Response) => {
  try {
    const { tableName } = req.params;

    // Validate table name parameter
    const tableNameSchema = z.string().min(1).max(100).regex(/^[a-zA-Z_][a-zA-Z0-9_]*$/);
    const validationResult = tableNameSchema.safeParse(tableName);
    
    if (!validationResult.success) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_TABLE_NAME',
          message: 'Invalid table name format',
          details: validationResult.error.errors
        }
      });
    }

    // Get table metadata
    const tableMetadata = await metadataService.getTableMetadata(tableName);
    
    if (!tableMetadata) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'TABLE_NOT_FOUND',
          message: `Table '${tableName}' not found`
        }
      });
    }

    res.json({
      success: true,
      data: tableMetadata,
      message: `Table metadata for '${tableName}' retrieved successfully`
    });
  } catch (error) {
    console.error(`Failed to retrieve table metadata for ${req.params.tableName}:`, error);
    res.status(500).json({
      success: false,
      error: {
        code: 'TABLE_METADATA_RETRIEVAL_FAILED',
        message: 'Failed to retrieve table metadata',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    });
  }
});

/**
 * GET /metadata/status
 * Retrieves metadata status and health information
 */
router.get('/status', async (req: Request, res: Response) => {
  try {
    const isStale = await metadataService.isMetadataStale(24); // 24 hours threshold
    const metadata = await metadataService.getCurrentMetadata();
    
    res.json({
      success: true,
      data: {
        isStale,
        lastUpdated: metadata.lastUpdated,
        tableCount: metadata.tables.length,
        relationshipCount: metadata.relationships.length,
        activeTableCount: metadata.tables.filter(t => t.isActive).length
      },
      message: 'Metadata status retrieved successfully'
    });
  } catch (error) {
    console.error('Failed to retrieve metadata status:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'METADATA_STATUS_FAILED',
        message: 'Failed to retrieve metadata status',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    });
  }
});

/**
 * GET /metadata/compatibility
 * Checks compatibility of saved queries with current schema (no authentication required)
 */
router.get('/compatibility', async (req: Request, res: Response) => {
  try {
    const compatibility = await metadataService.validateSavedQueriesCompatibility();
    
    res.json({
      success: true,
      data: {
        summary: {
          total: compatibility.compatible.length + compatibility.incompatible.length,
          compatible: compatibility.compatible.length,
          incompatible: compatibility.incompatible.length
        },
        compatibleQueries: compatibility.compatible,
        incompatibleQueries: compatibility.incompatible
      },
      message: 'Compatibility check completed successfully'
    });
  } catch (error) {
    console.error('Failed to check compatibility:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'COMPATIBILITY_CHECK_FAILED',
        message: 'Failed to check saved queries compatibility',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    });
  }
});

/**
 * GET /metadata/tables/:tableName/columns/:columnName
 * Retrieves detailed information for a specific column (no authentication required)
 */
router.get('/tables/:tableName/columns/:columnName', async (req: Request, res: Response) => {
  try {
    const { tableName, columnName } = req.params;

    // Validate parameters
    const nameSchema = z.string().min(1).max(100).regex(/^[a-zA-Z_][a-zA-Z0-9_]*$/);
    
    if (!nameSchema.safeParse(tableName).success || !nameSchema.safeParse(columnName).success) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_PARAMETERS',
          message: 'Invalid table or column name format'
        }
      });
    }

    // Get table metadata
    const tableMetadata = await metadataService.getTableMetadata(tableName);
    const column = tableMetadata?.columns.find(col => col.name === columnName);
    
    if (!column) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'COLUMN_NOT_FOUND',
          message: `Column '${columnName}' not found in table '${tableName}'`
        }
      });
    }

    res.json({
      success: true,
      data: column,
      message: `Column metadata for '${tableName}.${columnName}' retrieved successfully`
    });
  } catch (error) {
    console.error(`Failed to retrieve column metadata for ${req.params.tableName}.${req.params.columnName}:`, error);
    res.status(500).json({
      success: false,
      error: {
        code: 'COLUMN_METADATA_RETRIEVAL_FAILED',
        message: 'Failed to retrieve column metadata',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    });
  }
});

export default router;