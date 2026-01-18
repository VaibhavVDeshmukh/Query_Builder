// Query execution service - integrates validation, permission checking, and execution

import { ClientDatabase } from '../database/clients';
import { QueryValidator } from './validation';
import { PrismaQueryTranslator, TranslationResult } from './translator';
import { QueryJSON, QueryContext, QueryResult, ValidationResult, UserPermissions } from './types';
import { PermissionAction } from '../generated/system-client';

export interface QueryExecutionOptions {
  timeoutMs?: number;
  maxRows?: number;
  enableLogging?: boolean;
}

export interface QueryExecutionResult {
  success: boolean;
  result?: QueryResult;
  error?: QueryExecutionError;
  metadata: QueryExecutionMetadata;
}

export interface QueryExecutionError {
  code: string;
  message: string;
  details?: Record<string, any>;
}

export interface QueryExecutionMetadata {
  executionTime: number;
  validationTime: number;
  permissionCheckTime: number;
  queryTranslationTime: number;
  databaseExecutionTime: number;
  rowsReturned: number;
  wasTimedOut: boolean;
  cacheHit?: boolean;
}

/**
 * Query Execution Service
 * Handles the complete query execution pipeline with validation, permissions, and security
 */
export class QueryExecutionService {
  private static readonly DEFAULT_TIMEOUT_MS = 30000; // 30 seconds
  private static readonly MAX_ROWS_HARD_LIMIT = 100000;
  private static readonly QUERY_TIMEOUT_ERROR = 'QUERY_TIMEOUT';
  private static readonly PERMISSION_DENIED_ERROR = 'PERMISSION_DENIED';
  private static readonly VALIDATION_ERROR = 'VALIDATION_ERROR';
  private static readonly TRANSLATION_ERROR = 'TRANSLATION_ERROR';
  private static readonly EXECUTION_ERROR = 'EXECUTION_ERROR';

  /**
   * Execute a query with full validation and permission checking
   */
  static async executeQuery(
    queryJson: unknown,
    context: QueryContext,
    options: QueryExecutionOptions = {}
  ): Promise<QueryExecutionResult> {
    const startTime = Date.now();
    const metadata: QueryExecutionMetadata = {
      executionTime: 0,
      validationTime: 0,
      permissionCheckTime: 0,
      queryTranslationTime: 0,
      databaseExecutionTime: 0,
      rowsReturned: 0,
      wasTimedOut: false
    };

    try {
      // Set up timeout
      const timeoutMs = options.timeoutMs || context.timeoutMs || this.DEFAULT_TIMEOUT_MS;
      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => {
          metadata.wasTimedOut = true;
          reject(new Error('Query execution timeout'));
        }, timeoutMs);
      });

      // Execute query with timeout
      const result = await Promise.race([
        this.executeQueryInternal(queryJson, context, options, metadata),
        timeoutPromise
      ]);

      metadata.executionTime = Date.now() - startTime;
      return {
        success: true,
        result,
        metadata
      };

    } catch (error) {
      metadata.executionTime = Date.now() - startTime;
      
      if (metadata.wasTimedOut) {
        return {
          success: false,
          error: {
            code: this.QUERY_TIMEOUT_ERROR,
            message: `Query execution timed out after ${options.timeoutMs || this.DEFAULT_TIMEOUT_MS}ms`,
            details: { timeoutMs: options.timeoutMs || this.DEFAULT_TIMEOUT_MS }
          },
          metadata
        };
      }

      return {
        success: false,
        error: this.formatError(error),
        metadata
      };
    }
  }

  /**
   * Internal query execution logic
   */
  private static async executeQueryInternal(
    queryJson: unknown,
    context: QueryContext,
    options: QueryExecutionOptions,
    metadata: QueryExecutionMetadata
  ): Promise<QueryResult> {
    // Step 1: Validate query JSON structure (basic schema validation only)
    const validationStart = Date.now();
    const validationResult = QueryValidator.validateQuery(queryJson);
    metadata.validationTime = Date.now() - validationStart;

    if (!validationResult.isValid) {
      const error = new Error(`Validation failed: ${validationResult.errors.map(e => e.message || e).join(', ')}`);
      (error as any).code = this.VALIDATION_ERROR;
      throw error;
    }

    const query = queryJson as QueryJSON;

    // Step 2: Validate business rules (non-schema validations)
    const businessValidation = await this.validateBusinessRules(query);
    if (!businessValidation.isValid) {
      const error = new Error(`Business rule validation failed: ${businessValidation.errors.map(e => e.message || e).join(', ')}`);
      (error as any).code = this.VALIDATION_ERROR;
      throw error;
    }

    // Step 3: Check permissions
    const permissionStart = Date.now();
    const permissionResult = await this.checkQueryPermissions(query, context);
    metadata.permissionCheckTime = Date.now() - permissionStart;

    if (!permissionResult.allowed) {
      const error = new Error(`Permission denied: ${permissionResult.violations.join(', ')}`);
      (error as any).code = this.PERMISSION_DENIED_ERROR;
      throw error;
    }

    // Step 4: Apply row limits
    const effectiveLimit = this.calculateEffectiveLimit(query, context, options);
    const queryWithLimit = { ...query, limit: effectiveLimit };

    // Step 5: Translate to Prisma query
    const translationStart = Date.now();
    const translationResult = await this.translateQuery(queryWithLimit);
    metadata.queryTranslationTime = Date.now() - translationStart;

    if (!translationResult) {
      const error = new Error('Query translation returned empty result');
      (error as any).code = this.TRANSLATION_ERROR;
      throw error;
    }

    // Step 6: Execute query
    const executionStart = Date.now();
    const result = await this.executePrismaQuery(translationResult, context);
    metadata.databaseExecutionTime = Date.now() - executionStart;
    metadata.rowsReturned = result.data.length;

    return result;
  }

  /**
   * Validate business rules and constraints
   */
  private static async validateBusinessRules(query: QueryJSON): Promise<ValidationResult> {
    const errors: any[] = [];

    // Check for complex joins that might cause performance issues
    if (query.joins && query.joins.length > 5) {
      errors.push({
        field: 'joins',
        message: 'Too many joins - maximum 5 allowed',
        code: 'TOO_MANY_JOINS'
      });
    }

    // Check for potentially expensive operations
    if (query.where && query.where.some(w => w.operator === 'LIKE' && typeof w.value === 'string' && w.value.startsWith('%'))) {
      errors.push({
        field: 'where',
        message: 'Leading wildcard LIKE operations are not allowed for performance reasons',
        code: 'LEADING_WILDCARD_LIKE'
      });
    }

    // Validate aggregation with groupBy
    if (query.select.some(s => s.aggregation) && (!query.groupBy || query.groupBy.length === 0)) {
      const nonAggregatedColumns = query.select.filter(s => !s.aggregation);
      if (nonAggregatedColumns.length > 0) {
        errors.push({
          field: 'select',
          message: 'Non-aggregated columns require GROUP BY clause',
          code: 'MISSING_GROUP_BY'
        });
      }
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Check query permissions against user's RBAC permissions
   * NOTE: Authentication/RBAC disabled - always allow all queries
   */
  private static async checkQueryPermissions(
    query: QueryJSON,
    context: QueryContext
  ): Promise<{ allowed: boolean; violations: string[] }> {
    // Authentication and RBAC disabled - allow all queries
    return { allowed: true, violations: [] };
  }

  /**
   * Calculate effective row limit based on user permissions and query
   */
  private static calculateEffectiveLimit(
    query: QueryJSON,
    context: QueryContext,
    options: QueryExecutionOptions
  ): number {
    const limits = [
      query.limit,
      options.maxRows,
      context.maxRowLimit,
      this.MAX_ROWS_HARD_LIMIT
    ].filter(limit => limit !== undefined && limit > 0) as number[];

    return Math.min(...limits);
  }

  /**
   * Translate query to Prisma operations with better error handling
   */
  private static async translateQuery(query: QueryJSON): Promise<TranslationResult> {
    try {
      // Attempt translation without pre-validation
      // Let the translator handle schema validation
      const result = PrismaQueryTranslator.translateQuery(query);
      
      if (!result) {
        const error = new Error('Translation returned null or undefined');
        (error as any).code = this.TRANSLATION_ERROR;
        throw error;
      }

      return result;
    } catch (error) {
      // Enhanced error handling with more context
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      const translationError = new Error(`Query translation failed: ${errorMessage}`);
      (translationError as any).code = this.TRANSLATION_ERROR;
      (translationError as any).details = {
        originalError: errorMessage,
        query: {
          from: query.from,
          selectCount: query.select?.length || 0,
          hasJoins: !!query.joins?.length,
          hasWhere: !!query.where?.length,
          hasGroupBy: !!query.groupBy?.length
        }
      };
      throw translationError;
    }
  }

  /**
   * Execute Prisma query against client database
   */
  private static async executePrismaQuery(
    translation: TranslationResult,
    context: QueryContext
  ): Promise<QueryResult> {
    try {
      const clientDb = ClientDatabase.getInstance();
      const startTime = Date.now();

      // Validate that the model exists in the database
      if (!(clientDb as any)[translation.model]) {
        const error = new Error(`Model '${translation.model}' not found in database schema`);
        (error as any).code = this.EXECUTION_ERROR;
        throw error;
      }

      let data: any[];
      let totalCount = 0;

      if (translation.isAggregation && translation.aggregationFields) {
        // Execute aggregation query
        const aggregateResult = await (clientDb as any)[translation.model].aggregate({
          ...translation.options,
          ...translation.aggregationFields
        });

        // Format aggregation result
        data = [this.formatAggregationResult(aggregateResult)];
        totalCount = 1;
      } else {
        // Execute regular query
        data = await (clientDb as any)[translation.model].findMany(translation.options);
        
        // Get total count if needed (for pagination)
        if (translation.options.take || translation.options.skip) {
          totalCount = await (clientDb as any)[translation.model].count({
            where: translation.options.where
          });
        } else {
          totalCount = data.length;
        }
      }

      const executionTime = Date.now() - startTime;
      return PrismaQueryTranslator.formatResult(data, executionTime, totalCount);

    } catch (error) {
      // Enhanced error handling for database errors
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      const executionError = new Error(`Database execution error: ${errorMessage}`);
      (executionError as any).code = this.EXECUTION_ERROR;
      (executionError as any).details = {
        model: translation.model,
        isAggregation: translation.isAggregation,
        originalError: errorMessage
      };
      throw executionError;
    }
  }

  /**
   * Format aggregation result for consistent output
   */
  private static formatAggregationResult(aggregateResult: any): Record<string, any> {
    const formatted: Record<string, any> = {};

    // Handle count
    if (aggregateResult._count !== undefined) {
      if (typeof aggregateResult._count === 'object') {
        Object.entries(aggregateResult._count).forEach(([key, value]) => {
          formatted[`count_${key}`] = value;
        });
      } else {
        formatted.count = aggregateResult._count;
      }
    }

    // Handle other aggregations
    ['_sum', '_avg', '_min', '_max'].forEach(aggType => {
      if (aggregateResult[aggType]) {
        Object.entries(aggregateResult[aggType]).forEach(([key, value]) => {
          const aggName = aggType.substring(1); // Remove underscore
          formatted[`${aggName}_${key}`] = value;
        });
      }
    });

    return formatted;
  }

  /**
   * Format error for consistent error responses
   */
  private static formatError(error: any): QueryExecutionError {
    if (error.code) {
      return {
        code: error.code,
        message: error.message,
        details: error.details || {}
      };
    }

    // Map common Prisma errors
    if (error.code === 'P2002') {
      return {
        code: 'UNIQUE_CONSTRAINT_VIOLATION',
        message: 'Unique constraint violation',
        details: { prismaError: error.message }
      };
    }

    if (error.code === 'P2025') {
      return {
        code: 'RECORD_NOT_FOUND',
        message: 'Record not found',
        details: { prismaError: error.message }
      };
    }

    if (error.code === 'P2003') {
      return {
        code: 'FOREIGN_KEY_CONSTRAINT',
        message: 'Foreign key constraint violation',
        details: { prismaError: error.message }
      };
    }

    if (error.code === 'P2010') {
      return {
        code: 'RAW_QUERY_FAILED',
        message: 'Raw query execution failed',
        details: { prismaError: error.message }
      };
    }

    if (error.code === 'P2021') {
      return {
        code: 'TABLE_NOT_FOUND',
        message: 'Table does not exist in the database',
        details: { prismaError: error.message }
      };
    }

    if (error.code === 'P2022') {
      return {
        code: 'COLUMN_NOT_FOUND',
        message: 'Column does not exist in the database',
        details: { prismaError: error.message }
      };
    }

    // Default error formatting
    return {
      code: this.EXECUTION_ERROR,
      message: error.message || 'Unknown execution error',
      details: { originalError: error.toString() }
    };
  }

  /**
   * Validate query context
   */
  static validateQueryContext(context: QueryContext): ValidationResult {
    const errors: any[] = [];

    if (!context.maxRowLimit || context.maxRowLimit <= 0) {
      errors.push({
        field: 'maxRowLimit',
        message: 'Max row limit must be positive',
        code: 'INVALID_ROW_LIMIT'
      });
    }

    if (context.timeoutMs !== undefined && context.timeoutMs <= 0) {
      errors.push({
        field: 'timeoutMs',
        message: 'Timeout must be positive',
        code: 'INVALID_TIMEOUT'
      });
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Get query execution statistics
   */
  static async getExecutionStats(userId?: string, timeRange?: { start: Date; end: Date }): Promise<{
    totalQueries: number;
    successfulQueries: number;
    failedQueries: number;
    averageExecutionTime: number;
    totalRowsReturned: number;
  }> {
    try {
      const { systemDb } = await import('../database/clients');
      
      const whereClause: any = {};
      if (userId) {
        whereClause.userId = userId;
      }
      if (timeRange) {
        whereClause.createdAt = {
          gte: timeRange.start,
          lte: timeRange.end
        };
      }

      const stats = await systemDb.queryLog.aggregate({
        where: whereClause,
        _count: { id: true },
        _avg: { executionTime: true },
        _sum: { rowCount: true }
      });

      const successCount = await systemDb.queryLog.count({
        where: { ...whereClause, success: true }
      });

      const failedCount = await systemDb.queryLog.count({
        where: { ...whereClause, success: false }
      });

      return {
        totalQueries: stats._count.id || 0,
        successfulQueries: successCount,
        failedQueries: failedCount,
        averageExecutionTime: stats._avg.executionTime || 0,
        totalRowsReturned: stats._sum.rowCount || 0
      };
    } catch (error) {
      throw new Error(`Failed to get execution stats: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Health check for query execution service
   */
  static async healthCheck(): Promise<{ healthy: boolean; details: Record<string, any> }> {
    try {
      const clientDbHealth = await ClientDatabase.healthCheck();
      const { SystemDatabase } = await import('../database/clients');
      const systemDbHealth = await SystemDatabase.healthCheck();

      return {
        healthy: clientDbHealth && systemDbHealth,
        details: {
          clientDatabase: clientDbHealth,
          systemDatabase: systemDbHealth,
          timestamp: new Date().toISOString()
        }
      };
    } catch (error) {
      return {
        healthy: false,
        details: {
          error: error instanceof Error ? error.message : 'Unknown error',
          timestamp: new Date().toISOString()
        }
      };
    }
  }
}