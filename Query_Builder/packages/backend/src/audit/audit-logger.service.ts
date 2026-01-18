import { systemDb } from '../database/clients';
import { Request } from 'express';
import { QueryJSON } from '../query/types';
import { ExportFormat } from '../generated/system-client';

// Audit event types
export enum AuditEventType {
  // Query events
  QUERY_EXECUTED = 'QUERY_EXECUTED',
  QUERY_VALIDATION_FAILED = 'QUERY_VALIDATION_FAILED',
  QUERY_PERMISSION_DENIED = 'QUERY_PERMISSION_DENIED',
  
  // Export events
  EXPORT_GENERATED = 'EXPORT_GENERATED',
  EXPORT_DOWNLOADED = 'EXPORT_DOWNLOADED',
  EXPORT_FAILED = 'EXPORT_FAILED',
  EXPORT_LIMIT_EXCEEDED = 'EXPORT_LIMIT_EXCEEDED',
  
  // Authentication events
  USER_LOGIN_SUCCESS = 'USER_LOGIN_SUCCESS',
  USER_LOGIN_FAILED = 'USER_LOGIN_FAILED',
  USER_LOGOUT = 'USER_LOGOUT',
  TOKEN_REFRESH = 'TOKEN_REFRESH',
  TOKEN_EXPIRED = 'TOKEN_EXPIRED',
  
  // Security events
  SECURITY_VIOLATION = 'SECURITY_VIOLATION',
  RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED',
  UNAUTHORIZED_ACCESS_ATTEMPT = 'UNAUTHORIZED_ACCESS_ATTEMPT',
  SUSPICIOUS_ACTIVITY_DETECTED = 'SUSPICIOUS_ACTIVITY_DETECTED',
  
  // Saved query events
  SAVED_QUERY_CREATED = 'SAVED_QUERY_CREATED',
  SAVED_QUERY_UPDATED = 'SAVED_QUERY_UPDATED',
  SAVED_QUERY_DELETED = 'SAVED_QUERY_DELETED',
  SAVED_QUERY_SHARED = 'SAVED_QUERY_SHARED',
  
  // System events
  SYSTEM_ERROR = 'SYSTEM_ERROR',
  DATABASE_ERROR = 'DATABASE_ERROR',
  CONFIGURATION_CHANGED = 'CONFIGURATION_CHANGED',
}

// Audit event severity levels
export enum AuditSeverity {
  INFO = 'INFO',
  WARNING = 'WARNING',
  ERROR = 'ERROR',
  CRITICAL = 'CRITICAL',
}

// Base audit log entry interface
export interface AuditLogEntry {
  id?: string;
  eventType: AuditEventType;
  severity: AuditSeverity;
  userId?: string;
  sessionId?: string;
  ipAddress: string;
  userAgent?: string;
  endpoint?: string;
  method?: string;
  requestId?: string;
  message: string;
  details?: Record<string, any>;
  timestamp: Date;
  duration?: number; // milliseconds
  success: boolean;
  errorMessage?: string;
  metadata?: Record<string, any>;
}

// Query execution audit details
export interface QueryExecutionAuditDetails {
  queryJson: QueryJSON;
  executionTime: number;
  rowCount: number;
  tablesAccessed: string[];
  columnsAccessed: string[];
  userRole: string;
  permissions: string[];
  queryComplexity?: number;
  cacheHit?: boolean;
}

// Export audit details
export interface ExportAuditDetails {
  format: ExportFormat;
  rowCount: number;
  fileSize: number;
  filename: string;
  downloadUrl?: string;
  expiresAt: Date;
  tablesExported: string[];
  userRole: string;
}

// Authentication audit details
export interface AuthenticationAuditDetails {
  email?: string;
  loginMethod: string;
  tokenType?: string;
  expiresAt?: Date;
  failureReason?: string;
  previousLoginAt?: Date;
  deviceInfo?: Record<string, any>;
}

// Security violation audit details
export interface SecurityViolationAuditDetails {
  violationType: string;
  resource?: string;
  action?: string;
  reason: string;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  automaticResponse?: string;
  requiresInvestigation: boolean;
}

/**
 * Comprehensive Audit Logger Service
 * Handles centralized logging of all system activities with complete context
 */
export class AuditLoggerService {
  private static readonly MAX_DETAILS_SIZE = 10000; // Maximum size for details JSON
  private static readonly MAX_MESSAGE_LENGTH = 1000;
  private static readonly RETENTION_DAYS = 365; // Default retention period

  /**
   * Log query execution with complete context
   */
  static async logQueryExecution(
    req: Request,
    queryJson: QueryJSON,
    result: {
      success: boolean;
      executionTime: number;
      rowCount?: number;
      errorMessage?: string;
    },
    additionalContext?: Record<string, any>
  ): Promise<void> {
    try {
      const details: QueryExecutionAuditDetails = {
        queryJson,
        executionTime: result.executionTime,
        rowCount: result.rowCount || 0,
        tablesAccessed: this.extractTablesFromQuery(queryJson),
        columnsAccessed: this.extractColumnsFromQuery(queryJson),
        userRole: req.user?.role?.name || 'unknown',
        permissions: await this.getUserPermissionsList(req.user?.id),
        queryComplexity: this.calculateQueryComplexity(queryJson),
        ...additionalContext,
      };

      const auditEntry: AuditLogEntry = {
        eventType: result.success ? AuditEventType.QUERY_EXECUTED : AuditEventType.QUERY_VALIDATION_FAILED,
        severity: result.success ? AuditSeverity.INFO : AuditSeverity.WARNING,
        userId: req.user?.id,
        sessionId: this.extractSessionId(req),
        ipAddress: this.extractIpAddress(req),
        userAgent: req.get('User-Agent'),
        endpoint: req.originalUrl,
        method: req.method,
        requestId: this.extractRequestId(req),
        message: result.success 
          ? `Query executed successfully in ${result.executionTime}ms, returned ${result.rowCount} rows`
          : `Query execution failed: ${result.errorMessage}`,
        details: this.sanitizeDetails(details),
        timestamp: new Date(),
        duration: result.executionTime,
        success: result.success,
        errorMessage: result.errorMessage,
      };

      await this.storeAuditLog(auditEntry);
    } catch (error) {
      console.error('Failed to log query execution audit:', error);
      // Fallback logging to prevent audit failures from breaking the main flow
      await this.logSystemError('AUDIT_LOGGING_FAILED', error as Error, req);
    }
  }

  /**
   * Log export operations with metadata
   */
  static async logExportOperation(
    req: Request,
    exportDetails: {
      format: ExportFormat;
      rowCount: number;
      fileSize: number;
      filename: string;
      success: boolean;
      errorMessage?: string;
      downloadUrl?: string;
      expiresAt?: Date;
    },
    tablesExported: string[]
  ): Promise<void> {
    try {
      const details: ExportAuditDetails = {
        format: exportDetails.format,
        rowCount: exportDetails.rowCount,
        fileSize: exportDetails.fileSize,
        filename: exportDetails.filename,
        downloadUrl: exportDetails.downloadUrl,
        expiresAt: exportDetails.expiresAt || new Date(),
        tablesExported,
        userRole: req.user?.role?.name || 'unknown',
      };

      const auditEntry: AuditLogEntry = {
        eventType: exportDetails.success ? AuditEventType.EXPORT_GENERATED : AuditEventType.EXPORT_FAILED,
        severity: exportDetails.success ? AuditSeverity.INFO : AuditSeverity.ERROR,
        userId: req.user?.id,
        sessionId: this.extractSessionId(req),
        ipAddress: this.extractIpAddress(req),
        userAgent: req.get('User-Agent'),
        endpoint: req.originalUrl,
        method: req.method,
        requestId: this.extractRequestId(req),
        message: exportDetails.success
          ? `Export generated: ${exportDetails.format} file with ${exportDetails.rowCount} rows (${exportDetails.fileSize} bytes)`
          : `Export failed: ${exportDetails.errorMessage}`,
        details: this.sanitizeDetails(details),
        timestamp: new Date(),
        success: exportDetails.success,
        errorMessage: exportDetails.errorMessage,
      };

      await this.storeAuditLog(auditEntry);
    } catch (error) {
      console.error('Failed to log export operation audit:', error);
      await this.logSystemError('AUDIT_LOGGING_FAILED', error as Error, req);
    }
  }

  /**
   * Log authentication events
   */
  static async logAuthenticationEvent(
    req: Request,
    eventType: AuditEventType,
    authDetails: {
      email?: string;
      success: boolean;
      errorMessage?: string;
      tokenExpiresAt?: Date;
      loginMethod?: string;
    }
  ): Promise<void> {
    try {
      const details: AuthenticationAuditDetails = {
        email: authDetails.email,
        loginMethod: authDetails.loginMethod || 'jwt',
        tokenType: 'Bearer',
        expiresAt: authDetails.tokenExpiresAt,
        failureReason: authDetails.errorMessage,
        deviceInfo: {
          userAgent: req.get('User-Agent'),
          acceptLanguage: req.get('Accept-Language'),
          acceptEncoding: req.get('Accept-Encoding'),
        },
      };

      const auditEntry: AuditLogEntry = {
        eventType,
        severity: authDetails.success ? AuditSeverity.INFO : AuditSeverity.WARNING,
        userId: req.user?.id,
        sessionId: this.extractSessionId(req),
        ipAddress: this.extractIpAddress(req),
        userAgent: req.get('User-Agent'),
        endpoint: req.originalUrl,
        method: req.method,
        requestId: this.extractRequestId(req),
        message: this.getAuthenticationMessage(eventType, authDetails),
        details: this.sanitizeDetails(details),
        timestamp: new Date(),
        success: authDetails.success,
        errorMessage: authDetails.errorMessage,
      };

      await this.storeAuditLog(auditEntry);
    } catch (error) {
      console.error('Failed to log authentication event audit:', error);
      await this.logSystemError('AUDIT_LOGGING_FAILED', error as Error, req);
    }
  }

  /**
   * Log security violations with detailed context
   */
  static async logSecurityViolation(
    req: Request,
    violationType: string,
    details: {
      resource?: string;
      action?: string;
      reason: string;
      riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
      automaticResponse?: string;
      requiresInvestigation?: boolean;
    }
  ): Promise<void> {
    try {
      const violationDetails: SecurityViolationAuditDetails = {
        violationType,
        resource: details.resource,
        action: details.action,
        reason: details.reason,
        riskLevel: details.riskLevel,
        automaticResponse: details.automaticResponse,
        requiresInvestigation: details.requiresInvestigation || details.riskLevel === 'CRITICAL',
      };

      const severity = this.mapRiskLevelToSeverity(details.riskLevel);

      const auditEntry: AuditLogEntry = {
        eventType: AuditEventType.SECURITY_VIOLATION,
        severity,
        userId: req.user?.id,
        sessionId: this.extractSessionId(req),
        ipAddress: this.extractIpAddress(req),
        userAgent: req.get('User-Agent'),
        endpoint: req.originalUrl,
        method: req.method,
        requestId: this.extractRequestId(req),
        message: `Security violation: ${violationType} - ${details.reason}`,
        details: this.sanitizeDetails(violationDetails),
        timestamp: new Date(),
        success: false,
        errorMessage: details.reason,
      };

      await this.storeAuditLog(auditEntry);

      // For critical violations, also log to console for immediate visibility
      if (details.riskLevel === 'CRITICAL') {
        console.error('🚨 CRITICAL SECURITY VIOLATION:', {
          type: violationType,
          user: req.user?.id,
          ip: this.extractIpAddress(req),
          endpoint: req.originalUrl,
          reason: details.reason,
        });
      }
    } catch (error) {
      console.error('Failed to log security violation audit:', error);
      await this.logSystemError('AUDIT_LOGGING_FAILED', error as Error, req);
    }
  }

  /**
   * Log saved query operations
   */
  static async logSavedQueryOperation(
    req: Request,
    eventType: AuditEventType,
    queryDetails: {
      queryId?: string;
      queryName: string;
      operation: 'create' | 'update' | 'delete' | 'share';
      success: boolean;
      errorMessage?: string;
      targetUserId?: string; // For sharing operations
    }
  ): Promise<void> {
    try {
      const auditEntry: AuditLogEntry = {
        eventType,
        severity: queryDetails.success ? AuditSeverity.INFO : AuditSeverity.WARNING,
        userId: req.user?.id,
        sessionId: this.extractSessionId(req),
        ipAddress: this.extractIpAddress(req),
        userAgent: req.get('User-Agent'),
        endpoint: req.originalUrl,
        method: req.method,
        requestId: this.extractRequestId(req),
        message: `Saved query ${queryDetails.operation}: ${queryDetails.queryName}`,
        details: this.sanitizeDetails({
          queryId: queryDetails.queryId,
          queryName: queryDetails.queryName,
          operation: queryDetails.operation,
          targetUserId: queryDetails.targetUserId,
          userRole: req.user?.role?.name,
        }),
        timestamp: new Date(),
        success: queryDetails.success,
        errorMessage: queryDetails.errorMessage,
      };

      await this.storeAuditLog(auditEntry);
    } catch (error) {
      console.error('Failed to log saved query operation audit:', error);
      await this.logSystemError('AUDIT_LOGGING_FAILED', error as Error, req);
    }
  }

  /**
   * Log system errors and exceptions
   */
  static async logSystemError(
    errorType: string,
    error: Error,
    req?: Request,
    additionalContext?: Record<string, any>
  ): Promise<void> {
    try {
      const auditEntry: AuditLogEntry = {
        eventType: AuditEventType.SYSTEM_ERROR,
        severity: AuditSeverity.ERROR,
        userId: req?.user?.id,
        sessionId: req ? this.extractSessionId(req) : undefined,
        ipAddress: req ? this.extractIpAddress(req) : 'system',
        userAgent: req?.get('User-Agent'),
        endpoint: req?.originalUrl,
        method: req?.method,
        requestId: req ? this.extractRequestId(req) : undefined,
        message: `System error: ${errorType} - ${error.message}`,
        details: this.sanitizeDetails({
          errorType,
          errorName: error.name,
          errorStack: error.stack?.substring(0, 2000), // Limit stack trace size
          ...additionalContext,
        }),
        timestamp: new Date(),
        success: false,
        errorMessage: error.message,
      };

      await this.storeAuditLog(auditEntry);
    } catch (auditError) {
      // Last resort - log to console if audit logging completely fails
      console.error('CRITICAL: Audit logging system failure:', auditError);
      console.error('Original error that failed to log:', error);
    }
  }

  /**
   * Get audit logs with filtering and pagination
   */
  static async getAuditLogs(options: {
    userId?: string;
    eventTypes?: AuditEventType[];
    severity?: AuditSeverity[];
    startDate?: Date;
    endDate?: Date;
    ipAddress?: string;
    endpoint?: string;
    success?: boolean;
    limit?: number;
    offset?: number;
    sortBy?: 'timestamp' | 'severity' | 'eventType';
    sortOrder?: 'asc' | 'desc';
  }): Promise<{
    logs: AuditLogEntry[];
    totalCount: number;
  }> {
    // For now, we'll use the existing QueryLog table to store audit logs
    // In production, this would use a dedicated audit_logs table
    const whereClause: any = {};

    if (options.userId) {
      whereClause.userId = options.userId;
    }

    if (options.startDate || options.endDate) {
      whereClause.createdAt = {};
      if (options.startDate) {
        whereClause.createdAt.gte = options.startDate;
      }
      if (options.endDate) {
        whereClause.createdAt.lte = options.endDate;
      }
    }

    if (options.success !== undefined) {
      whereClause.success = options.success;
    }

    const orderBy: any = {};
    const sortField = options.sortBy === 'timestamp' ? 'createdAt' : 'createdAt';
    orderBy[sortField] = options.sortOrder || 'desc';

    const [logs, totalCount] = await Promise.all([
      systemDb.queryLog.findMany({
        where: whereClause,
        orderBy,
        take: options.limit || 100,
        skip: options.offset || 0,
      }),
      systemDb.queryLog.count({
        where: whereClause,
      }),
    ]);

    // Convert QueryLog records to AuditLogEntry format
    const auditLogs: AuditLogEntry[] = logs.map(log => ({
      id: log.id,
      eventType: this.extractEventTypeFromQueryLog(log),
      severity: log.success ? AuditSeverity.INFO : AuditSeverity.ERROR,
      ipAddress: 'unknown', // Not stored in QueryLog
      message: log.errorMessage || 'Query executed',
      details: log.queryJson as any,
      timestamp: log.createdAt,
      duration: log.executionTime,
      success: log.success,
      errorMessage: log.errorMessage || undefined,
    }));

    return { logs: auditLogs, totalCount };
  }

  /**
   * Get audit statistics for dashboard
   */
  static async getAuditStatistics(timeRange: {
    startDate: Date;
    endDate: Date;
  }): Promise<{
    totalEvents: number;
    eventsByType: Record<string, number>;
    eventsBySeverity: Record<string, number>;
    successRate: number;
    topUsers: Array<{ userId: string; eventCount: number }>;
    topEndpoints: Array<{ endpoint: string; eventCount: number }>;
    errorTrends: Array<{ date: string; errorCount: number }>;
  }> {
    // This would be implemented with proper audit logs table
    // For now, return basic statistics from QueryLog
    const totalEvents = await systemDb.queryLog.count({
      where: {
        createdAt: {
          gte: timeRange.startDate,
          lte: timeRange.endDate,
        },
      },
    });

    const successfulEvents = await systemDb.queryLog.count({
      where: {
        createdAt: {
          gte: timeRange.startDate,
          lte: timeRange.endDate,
        },
        success: true,
      },
    });

    const successRate = totalEvents > 0 ? (successfulEvents / totalEvents) * 100 : 0;

    return {
      totalEvents,
      eventsByType: { QUERY_EXECUTED: totalEvents },
      eventsBySeverity: { INFO: successfulEvents, ERROR: totalEvents - successfulEvents },
      successRate,
      topUsers: [],
      topEndpoints: [],
      errorTrends: [],
    };
  }

  /**
   * Clean up old audit logs based on retention policy
   */
  static async cleanupOldAuditLogs(retentionDays: number = this.RETENTION_DAYS): Promise<number> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - retentionDays);

    // For now, clean up old QueryLog entries
    const result = await systemDb.queryLog.deleteMany({
      where: {
        createdAt: {
          lt: cutoffDate,
        },
      },
    });

    return result.count;
  }

  // Private helper methods

  private static extractTablesFromQuery(queryJson: QueryJSON): string[] {
    const tables = new Set<string>();
    
    if (queryJson.from) {
      tables.add(queryJson.from);
    }
    
    if (queryJson.joins) {
      queryJson.joins.forEach(join => {
        if (join.table) {
          tables.add(join.table);
        }
      });
    }
    
    return Array.from(tables);
  }

  private static extractColumnsFromQuery(queryJson: QueryJSON): string[] {
    const columns = new Set<string>();
    
    if (queryJson.select) {
      queryJson.select.forEach(select => {
        if (select.column) {
          columns.add(select.column);
        }
      });
    }
    
    return Array.from(columns);
  }

  private static calculateQueryComplexity(queryJson: QueryJSON): number {
    let complexity = 1;
    
    // Add complexity for joins
    if (queryJson.joins) {
      complexity += queryJson.joins.length * 2;
    }
    
    // Add complexity for where clauses
    if (queryJson.where) {
      complexity += queryJson.where.length;
    }
    
    // Add complexity for aggregations
    if (queryJson.select) {
      const aggregations = queryJson.select.filter(s => s.aggregation);
      complexity += aggregations.length;
    }
    
    return complexity;
  }

  private static async getUserPermissionsList(userId?: string): Promise<string[]> {
    if (!userId) return [];
    
    try {
      const user = await systemDb.user.findUnique({
        where: { id: userId },
        include: {
          role: {
            include: {
              permissions: true,
            },
          },
        },
      });
      
      return user?.role?.permissions?.map(p => `${p.action}:${p.tableName}`) || [];
    } catch {
      return [];
    }
  }

  private static extractSessionId(req: Request): string | undefined {
    // Extract session ID from JWT token or session cookie
    return req.headers['x-session-id'] as string || undefined;
  }

  private static extractIpAddress(req: Request): string {
    return req.ip || 
           req.connection.remoteAddress || 
           req.socket.remoteAddress || 
           (req.connection as any)?.socket?.remoteAddress || 
           'unknown';
  }

  private static extractRequestId(req: Request): string | undefined {
    return req.headers['x-request-id'] as string || undefined;
  }

  private static sanitizeDetails(details: any): any {
    if (!details) return null;
    
    const serialized = JSON.stringify(details);
    if (serialized.length > this.MAX_DETAILS_SIZE) {
      return {
        ...details,
        _truncated: true,
        _originalSize: serialized.length,
      };
    }
    
    return details;
  }

  private static getAuthenticationMessage(eventType: AuditEventType, authDetails: any): string {
    switch (eventType) {
      case AuditEventType.USER_LOGIN_SUCCESS:
        return `User login successful: ${authDetails.email}`;
      case AuditEventType.USER_LOGIN_FAILED:
        return `User login failed: ${authDetails.email} - ${authDetails.errorMessage}`;
      case AuditEventType.USER_LOGOUT:
        return 'User logout';
      case AuditEventType.TOKEN_REFRESH:
        return 'JWT token refreshed';
      case AuditEventType.TOKEN_EXPIRED:
        return 'JWT token expired';
      default:
        return `Authentication event: ${eventType}`;
    }
  }

  private static mapRiskLevelToSeverity(riskLevel: string): AuditSeverity {
    switch (riskLevel) {
      case 'LOW':
        return AuditSeverity.INFO;
      case 'MEDIUM':
        return AuditSeverity.WARNING;
      case 'HIGH':
        return AuditSeverity.ERROR;
      case 'CRITICAL':
        return AuditSeverity.CRITICAL;
      default:
        return AuditSeverity.WARNING;
    }
  }

  private static async storeAuditLog(auditEntry: AuditLogEntry): Promise<void> {
    try {
      // For now, store in QueryLog table with special markers
      // In production, this would use a dedicated audit_logs table
      await systemDb.queryLog.create({
        data: {
          queryJson: {
            auditLog: true,
            eventType: auditEntry.eventType,
            severity: auditEntry.severity,
            ipAddress: auditEntry.ipAddress,
            userAgent: auditEntry.userAgent,
            endpoint: auditEntry.endpoint,
            method: auditEntry.method,
            requestId: auditEntry.requestId,
            sessionId: auditEntry.sessionId,
            details: auditEntry.details,
            metadata: auditEntry.metadata,
          },
          executionTime: auditEntry.duration || 0,
          rowCount: 0,
          success: auditEntry.success,
          errorMessage: auditEntry.errorMessage || auditEntry.message,
          createdAt: auditEntry.timestamp,
        },
      });
    } catch (error) {
      console.error('Failed to store audit log in database:', error);
      // Don't throw to avoid breaking the main application flow
    }
  }

  private static extractEventTypeFromQueryLog(log: any): AuditEventType {
    const queryJson = log.queryJson as any;
    if (queryJson?.auditLog && queryJson?.eventType) {
      return queryJson.eventType;
    }
    return AuditEventType.QUERY_EXECUTED;
  }
}

// Export convenience functions for common audit operations
export const logExportOperation = AuditLoggerService.logExportOperation.bind(AuditLoggerService);
export const logAuthenticationEvent = AuditLoggerService.logAuthenticationEvent.bind(AuditLoggerService);
export const logSecurityViolation = AuditLoggerService.logSecurityViolation.bind(AuditLoggerService);
export const logSavedQueryOperation = AuditLoggerService.logSavedQueryOperation.bind(AuditLoggerService);
export const logSystemError = AuditLoggerService.logSystemError.bind(AuditLoggerService);

export default AuditLoggerService;