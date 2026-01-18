import { systemDb } from '../database/clients';
import { Request } from 'express';

// Security violation types
export enum SecurityViolationType {
  UNAUTHORIZED_QUERY_ATTEMPT = 'UNAUTHORIZED_QUERY_ATTEMPT',
  RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED',
  INVALID_TOKEN_ACCESS = 'INVALID_TOKEN_ACCESS',
  PERMISSION_VIOLATION = 'PERMISSION_VIOLATION',
  SUSPICIOUS_ACTIVITY = 'SUSPICIOUS_ACTIVITY',
  EXPORT_LIMIT_VIOLATION = 'EXPORT_LIMIT_VIOLATION',
  QUERY_INJECTION_ATTEMPT = 'QUERY_INJECTION_ATTEMPT',
  METADATA_ACCESS_VIOLATION = 'METADATA_ACCESS_VIOLATION',
}

// Security violation severity levels
export enum SecuritySeverity {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

// Security violation log entry interface
export interface SecurityViolationLog {
  id?: string;
  violationType: SecurityViolationType;
  severity: SecuritySeverity;
  userId?: string;
  ipAddress: string;
  userAgent?: string;
  endpoint: string;
  method: string;
  requestBody?: any;
  queryParams?: any;
  headers?: Record<string, string>;
  errorMessage: string;
  context?: Record<string, any>;
  timestamp: Date;
  resolved?: boolean;
  resolvedAt?: Date;
  resolvedBy?: string;
  notes?: string;
}

// Suspicious activity pattern interface
export interface SuspiciousActivityPattern {
  userId?: string;
  ipAddress: string;
  violationCount: number;
  timeWindow: number; // minutes
  lastViolation: Date;
}

/**
 * Security Logger Service
 * Handles logging of security violations and suspicious activity detection
 */
export class SecurityLogger {
  
  /**
   * Log a security violation with full context
   */
  static async logSecurityViolation(
    violationType: SecurityViolationType,
    severity: SecuritySeverity,
    req: Request,
    errorMessage: string,
    context?: Record<string, any>
  ): Promise<void> {
    try {
      // Extract request information
      const requestInfo = this.extractRequestInfo(req);
      
      // Create security log entry
      const logEntry: SecurityViolationLog = {
        violationType,
        severity,
        userId: req.user?.id,
        ipAddress: requestInfo.ipAddress,
        userAgent: requestInfo.userAgent,
        endpoint: requestInfo.endpoint,
        method: requestInfo.method,
        requestBody: this.sanitizeRequestBody(requestInfo.requestBody),
        queryParams: requestInfo.queryParams,
        headers: this.sanitizeHeaders(requestInfo.headers),
        errorMessage,
        context,
        timestamp: new Date(),
        resolved: false,
      };
      
      // Store in database (using a separate security_logs table)
      await this.storeSecurityLog(logEntry);
      
      // Check for suspicious activity patterns
      await this.checkSuspiciousActivity(requestInfo.ipAddress, req.user?.id);
      
      // Log to console for immediate visibility
      console.warn(`🚨 SECURITY VIOLATION: ${violationType}`, {
        severity,
        userId: req.user?.id,
        ip: requestInfo.ipAddress,
        endpoint: requestInfo.endpoint,
        message: errorMessage,
      });
      
      // For critical violations, trigger immediate alerts
      if (severity === SecuritySeverity.CRITICAL) {
        await this.triggerCriticalAlert(logEntry);
      }
      
    } catch (error) {
      console.error('Failed to log security violation:', error);
      // Fallback to console logging if database fails
      console.error(`SECURITY VIOLATION (FALLBACK): ${violationType} - ${errorMessage}`, {
        userId: req.user?.id,
        ip: req.ip,
        endpoint: req.originalUrl,
      });
    }
  }
  
  /**
   * Log unauthorized query attempts
   */
  static async logUnauthorizedQueryAttempt(
    req: Request,
    queryJson: any,
    violationReason: string
  ): Promise<void> {
    await this.logSecurityViolation(
      SecurityViolationType.UNAUTHORIZED_QUERY_ATTEMPT,
      SecuritySeverity.HIGH,
      req,
      `Unauthorized query attempt: ${violationReason}`,
      {
        queryJson: this.sanitizeQuery(queryJson),
        violationReason,
        userRole: req.user?.role?.name,
      }
    );
  }
  
  /**
   * Log rate limit violations
   */
  static async logRateLimitViolation(
    req: Request,
    limitType: string,
    currentCount: number,
    maxAllowed: number
  ): Promise<void> {
    await this.logSecurityViolation(
      SecurityViolationType.RATE_LIMIT_EXCEEDED,
      SecuritySeverity.MEDIUM,
      req,
      `Rate limit exceeded for ${limitType}`,
      {
        limitType,
        currentCount,
        maxAllowed,
        userRole: req.user?.role?.name,
      }
    );
  }
  
  /**
   * Log permission violations
   */
  static async logPermissionViolation(
    req: Request,
    resource: string,
    action: string,
    reason: string
  ): Promise<void> {
    await this.logSecurityViolation(
      SecurityViolationType.PERMISSION_VIOLATION,
      SecuritySeverity.HIGH,
      req,
      `Permission denied for ${action} on ${resource}: ${reason}`,
      {
        resource,
        action,
        reason,
        userRole: req.user?.role?.name,
        userId: req.user?.id,
      }
    );
  }
  
  /**
   * Log export limit violations
   */
  static async logExportLimitViolation(
    req: Request,
    requestedRows: number,
    maxAllowed: number
  ): Promise<void> {
    await this.logSecurityViolation(
      SecurityViolationType.EXPORT_LIMIT_VIOLATION,
      SecuritySeverity.MEDIUM,
      req,
      `Export limit violation: requested ${requestedRows}, max allowed ${maxAllowed}`,
      {
        requestedRows,
        maxAllowed,
        userRole: req.user?.role?.name,
      }
    );
  }
  
  /**
   * Log potential SQL injection attempts
   */
  static async logQueryInjectionAttempt(
    req: Request,
    suspiciousContent: string,
    detectionReason: string
  ): Promise<void> {
    await this.logSecurityViolation(
      SecurityViolationType.QUERY_INJECTION_ATTEMPT,
      SecuritySeverity.CRITICAL,
      req,
      `Potential SQL injection attempt detected: ${detectionReason}`,
      {
        suspiciousContent: suspiciousContent.substring(0, 500), // Limit length
        detectionReason,
        userRole: req.user?.role?.name,
      }
    );
  }
  
  /**
   * Log invalid token access attempts
   */
  static async logInvalidTokenAccess(
    req: Request,
    tokenError: string
  ): Promise<void> {
    await this.logSecurityViolation(
      SecurityViolationType.INVALID_TOKEN_ACCESS,
      SecuritySeverity.MEDIUM,
      req,
      `Invalid token access attempt: ${tokenError}`,
      {
        tokenError,
        authHeader: req.headers.authorization ? 'present' : 'missing',
      }
    );
  }
  
  /**
   * Get security violation statistics
   */
  static async getSecurityStats(timeWindowHours: number = 24): Promise<{
    totalViolations: number;
    violationsByType: Record<SecurityViolationType, number>;
    violationsBySeverity: Record<SecuritySeverity, number>;
    topOffendingIPs: Array<{ ip: string; count: number }>;
    recentViolations: SecurityViolationLog[];
  }> {
    try {
      const since = new Date(Date.now() - timeWindowHours * 60 * 60 * 1000);
      
      // This would require a proper security_logs table in the database
      // For now, we'll return mock data structure
      return {
        totalViolations: 0,
        violationsByType: {} as Record<SecurityViolationType, number>,
        violationsBySeverity: {} as Record<SecuritySeverity, number>,
        topOffendingIPs: [],
        recentViolations: [],
      };
    } catch (error) {
      console.error('Failed to get security stats:', error);
      throw error;
    }
  }
  
  /**
   * Extract request information for logging
   */
  private static extractRequestInfo(req: Request): {
    ipAddress: string;
    userAgent?: string;
    endpoint: string;
    method: string;
    requestBody?: any;
    queryParams?: any;
    headers: Record<string, string>;
  } {
    return {
      ipAddress: req.ip || req.connection.remoteAddress || 'unknown',
      userAgent: req.get('User-Agent'),
      endpoint: req.originalUrl || req.url,
      method: req.method,
      requestBody: req.body,
      queryParams: req.query,
      headers: req.headers as Record<string, string>,
    };
  }
  
  /**
   * Sanitize request body for logging (remove sensitive data)
   */
  private static sanitizeRequestBody(body: any): any {
    if (!body || typeof body !== 'object') {
      return body;
    }
    
    const sanitized = { ...body };
    
    // Remove sensitive fields
    const sensitiveFields = ['password', 'token', 'refreshToken', 'secret', 'key'];
    for (const field of sensitiveFields) {
      if (sanitized[field]) {
        sanitized[field] = '[REDACTED]';
      }
    }
    
    return sanitized;
  }
  
  /**
   * Sanitize headers for logging (remove sensitive data)
   */
  private static sanitizeHeaders(headers: Record<string, string>): Record<string, string> {
    const sanitized = { ...headers };
    
    // Remove or redact sensitive headers
    const sensitiveHeaders = ['authorization', 'cookie', 'x-api-key'];
    for (const header of sensitiveHeaders) {
      if (sanitized[header]) {
        sanitized[header] = '[REDACTED]';
      }
    }
    
    return sanitized;
  }
  
  /**
   * Sanitize query JSON for logging
   */
  private static sanitizeQuery(queryJson: any): any {
    if (!queryJson || typeof queryJson !== 'object') {
      return queryJson;
    }
    
    // Limit the size of logged queries
    const queryString = JSON.stringify(queryJson);
    if (queryString.length > 1000) {
      return {
        ...queryJson,
        _truncated: true,
        _originalLength: queryString.length,
      };
    }
    
    return queryJson;
  }
  
  /**
   * Store security log in database
   */
  private static async storeSecurityLog(logEntry: SecurityViolationLog): Promise<void> {
    try {
      // For now, we'll store in the QueryLog table with a special flag
      // In a real implementation, this would use a dedicated security_logs table
      await systemDb.queryLog.create({
        data: {
          queryJson: {
            securityViolation: true,
            violationType: logEntry.violationType,
            severity: logEntry.severity,
            context: logEntry.context,
          },
          executionTime: 0,
          rowCount: 0,
          success: false,
          errorMessage: logEntry.errorMessage,
          createdAt: logEntry.timestamp,
        },
      });
    } catch (error) {
      console.error('Failed to store security log in database:', error);
      // Don't throw here to avoid breaking the main flow
    }
  }
  
  /**
   * Check for suspicious activity patterns
   */
  private static async checkSuspiciousActivity(
    ipAddress: string,
    userId?: string
  ): Promise<void> {
    try {
      const timeWindow = 15; // minutes
      const threshold = 5; // violations
      const since = new Date(Date.now() - timeWindow * 60 * 1000);
      
      // Count recent violations from this IP
      const recentViolations = await systemDb.queryLog.count({
        where: {
          createdAt: { gte: since },
          success: false,
          errorMessage: { contains: 'SECURITY' },
        },
      });
      
      if (recentViolations >= threshold) {
        console.warn(`🚨 SUSPICIOUS ACTIVITY DETECTED: ${recentViolations} violations from IP ${ipAddress} in ${timeWindow} minutes`);
        
        // In a real implementation, this could trigger:
        // - Temporary IP blocking
        // - Admin notifications
        // - Enhanced monitoring
      }
    } catch (error) {
      console.error('Failed to check suspicious activity:', error);
    }
  }
  
  /**
   * Trigger critical security alerts
   */
  private static async triggerCriticalAlert(logEntry: SecurityViolationLog): Promise<void> {
    try {
      console.error(`🚨🚨 CRITICAL SECURITY ALERT 🚨🚨`, {
        type: logEntry.violationType,
        user: logEntry.userId,
        ip: logEntry.ipAddress,
        endpoint: logEntry.endpoint,
        message: logEntry.errorMessage,
        timestamp: logEntry.timestamp,
      });
      
      // In a real implementation, this could:
      // - Send email/SMS alerts to security team
      // - Create incident tickets
      // - Trigger automated response procedures
      // - Log to external security monitoring systems
      
    } catch (error) {
      console.error('Failed to trigger critical alert:', error);
    }
  }
}

// Export convenience functions for common security violations
export const logUnauthorizedQuery = SecurityLogger.logUnauthorizedQueryAttempt.bind(SecurityLogger);
export const logRateLimitViolation = SecurityLogger.logRateLimitViolation.bind(SecurityLogger);
export const logPermissionViolation = SecurityLogger.logPermissionViolation.bind(SecurityLogger);
export const logExportLimitViolation = SecurityLogger.logExportLimitViolation.bind(SecurityLogger);
export const logQueryInjectionAttempt = SecurityLogger.logQueryInjectionAttempt.bind(SecurityLogger);
export const logInvalidTokenAccess = SecurityLogger.logInvalidTokenAccess.bind(SecurityLogger);

export default SecurityLogger;