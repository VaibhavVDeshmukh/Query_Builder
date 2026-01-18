import { Request, Response, NextFunction } from 'express';
import { JWTService, JWTPayload } from './jwt';
import { AuthService, UserWithRole } from './auth.service';
import { RBACService, PermissionResult } from './rbac.service';
import { PermissionAction } from '../generated/system-client';
import { systemDb } from '../database/clients';
import { SecurityLogger, logPermissionViolation, logInvalidTokenAccess } from '../security/securityLogger';

// Extend Express Request to include user information
declare global {
  namespace Express {
    interface Request {
      user?: UserWithRole;
      jwtPayload?: JWTPayload;
    }
  }
}

// Error response interface
interface ErrorResponse {
  error: {
    code: string;
    message: string;
    timestamp: string;
    requestId?: string;
  };
}

/**
 * Authentication Middleware
 * Validates JWT tokens and attaches user information to requests
 */
export class AuthMiddleware {
  /**
   * Middleware to authenticate requests using JWT tokens
   */
  static authenticate() {
    return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        // Extract token from Authorization header
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
          AuthMiddleware.sendUnauthorizedResponse(res, 'MISSING_TOKEN', 'Authorization token is required');
          return;
        }

        const token = authHeader.substring(7); // Remove 'Bearer ' prefix

        // Validate token and get user
        const user = await AuthService.validateSession(token);
        const jwtPayload = JWTService.validateAccessToken(token);

        // Attach user and payload to request
        req.user = user;
        req.jwtPayload = jwtPayload;

        next();
      } catch (error) {
        await AuthMiddleware.handleAuthError(res, error, req);
      }
    };
  }

  /**
   * Optional authentication middleware (doesn't fail if no token)
   */
  static optionalAuthenticate() {
    return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer ')) {
          const token = authHeader.substring(7);
          const user = await AuthService.validateSession(token);
          const jwtPayload = JWTService.validateAccessToken(token);
          
          req.user = user;
          req.jwtPayload = jwtPayload;
        }
        next();
      } catch (error) {
        // For optional auth, continue without user if token is invalid
        next();
      }
    };
  }

  /**
   * Middleware to check table permissions
   */
  static requireTablePermission(tableName: string, action: PermissionAction) {
    return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        if (!req.user) {
          this.sendUnauthorizedResponse(res, 'AUTHENTICATION_REQUIRED', 'User authentication is required');
          return;
        }

        const result = await RBACService.checkTablePermission(req.user.id, tableName, action);
        
        if (!result.allowed) {
          await logPermissionViolation(req, tableName, action, result.reason || 'Access denied');
          AuthMiddleware.sendForbiddenResponse(res, 'INSUFFICIENT_PERMISSIONS', result.reason || 'Access denied');
          return;
        }

        next();
      } catch (error) {
        await AuthMiddleware.handleAuthError(res, error, req);
      }
    };
  }

  /**
   * Middleware to check column permissions
   */
  static requireColumnPermission(tableName: string, columnName: string) {
    return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        if (!req.user) {
          this.sendUnauthorizedResponse(res, 'AUTHENTICATION_REQUIRED', 'User authentication is required');
          return;
        }

        const result = await RBACService.checkColumnPermission(req.user.id, tableName, columnName);
        
        if (!result.allowed) {
          await logPermissionViolation(req, `${tableName}.${columnName}`, 'READ', result.reason || 'Column access denied');
          this.sendForbiddenResponse(res, 'INSUFFICIENT_PERMISSIONS', result.reason || 'Column access denied');
          return;
        }

        next();
      } catch (error) {
        await this.handleAuthError(res, error, req);
      }
    };
  }

  /**
   * Middleware to check role-based permissions with inheritance
   */
  static requireRoleOrInherits(allowedRoles: string[]) {
    return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        if (!req.user) {
          this.sendUnauthorizedResponse(res, 'AUTHENTICATION_REQUIRED', 'User authentication is required');
          return;
        }

        // Check if user has any of the allowed roles or inherits from them
        let hasPermission = false;
        for (const roleName of allowedRoles) {
          if (await RBACService.hasRoleOrInherits(req.user.id, roleName)) {
            hasPermission = true;
            break;
          }
        }

        if (!hasPermission) {
          await logPermissionViolation(
            req, 
            'role_access', 
            allowedRoles.join(' or '), 
            `Required role: ${allowedRoles.join(' or ')}, current role: ${req.user.role.name}`
          );
          this.sendForbiddenResponse(
            res, 
            'INSUFFICIENT_ROLE', 
            `Required role: ${allowedRoles.join(' or ')}, current role: ${req.user.role.name}`
          );
          return;
        }

        next();
      } catch (error) {
        await this.handleAuthError(res, error, req);
      }
    };
  }

  /**
   * Middleware to check if user can export data
   */
  static requireExportPermission() {
    return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        if (!req.user) {
          this.sendUnauthorizedResponse(res, 'AUTHENTICATION_REQUIRED', 'User authentication is required');
          return;
        }

        const userPermissions = await RBACService.getUserPermissions(req.user.id);
        
        if (!userPermissions.canExport) {
          this.sendForbiddenResponse(res, 'EXPORT_NOT_ALLOWED', 'User does not have export permissions');
          return;
        }

        next();
      } catch (error) {
        await this.handleAuthError(res, error, req);
      }
    };
  }

  /**
   * Middleware to check if user can save queries
   */
  static requireSaveQueryPermission() {
    return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        if (!req.user) {
          this.sendUnauthorizedResponse(res, 'AUTHENTICATION_REQUIRED', 'User authentication is required');
          return;
        }

        const userPermissions = await RBACService.getUserPermissions(req.user.id);
        
        if (!userPermissions.canSaveQueries) {
          this.sendForbiddenResponse(res, 'SAVE_QUERY_NOT_ALLOWED', 'User does not have permission to save queries');
          return;
        }

        next();
      } catch (error) {
        await this.handleAuthError(res, error, req);
      }
    };
  }

  /**
   * Middleware to validate row limit for queries
   */
  static validateRowLimit() {
    return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        if (!req.user) {
          this.sendUnauthorizedResponse(res, 'AUTHENTICATION_REQUIRED', 'User authentication is required');
          return;
        }

        const { queryJson } = req.body;
        if (!queryJson || !queryJson.limit) {
          next();
          return;
        }

        const userPermissions = await RBACService.getUserPermissions(req.user.id);
        
        if (queryJson.limit > userPermissions.maxRowLimit) {
          this.sendForbiddenResponse(
            res, 
            'ROW_LIMIT_EXCEEDED', 
            `Query limit ${queryJson.limit} exceeds maximum allowed ${userPermissions.maxRowLimit}`
          );
          return;
        }

        next();
      } catch (error) {
        await this.handleAuthError(res, error, req);
      }
    };
  }

  /**
   * Middleware to check bulk permissions
   */
  static requireBulkPermissions(permissionChecks: Array<{
    type: 'table' | 'column';
    tableName: string;
    columnName?: string;
    action: PermissionAction;
  }>) {
    return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        if (!req.user) {
          this.sendUnauthorizedResponse(res, 'AUTHENTICATION_REQUIRED', 'User authentication is required');
          return;
        }

        const results = await RBACService.bulkPermissionCheck(req.user.id, permissionChecks);
        const violations = results.filter(r => !r.result.allowed);

        if (violations.length > 0) {
          const violationMessages = violations.map(v => v.result.reason).join(', ');
          this.sendForbiddenResponse(
            res,
            'BULK_PERMISSION_DENIED',
            `Permission violations: ${violationMessages}`
          );
          return;
        }

        next();
      } catch (error) {
        await this.handleAuthError(res, error, req);
      }
    };
  }

  /**
   * Middleware to check if user owns a resource
   */
  static requireResourceOwnership(resourceType: 'savedQuery' | 'export', resourceIdParam: string = 'id') {
    return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        if (!req.user) {
          this.sendUnauthorizedResponse(res, 'AUTHENTICATION_REQUIRED', 'User authentication is required');
          return;
        }

        const resourceId = req.params[resourceIdParam];
        if (!resourceId) {
          this.sendForbiddenResponse(res, 'RESOURCE_ID_REQUIRED', 'Resource ID is required');
          return;
        }

        let resource: any = null;
        
        if (resourceType === 'savedQuery') {
          resource = await systemDb.savedQuery.findUnique({
            where: { id: resourceId },
          });
        } else if (resourceType === 'export') {
          resource = await systemDb.export.findUnique({
            where: { id: resourceId },
          });
        }

        if (!resource) {
          this.sendForbiddenResponse(res, 'RESOURCE_NOT_FOUND', 'Resource not found');
          return;
        }

        if (resource.userId !== req.user.id) {
          // Check if user is admin (can access all resources)
          const isAdmin = await RBACService.hasRoleOrInherits(req.user.id, 'admin');
          if (!isAdmin) {
            this.sendForbiddenResponse(res, 'RESOURCE_ACCESS_DENIED', 'Access denied to this resource');
            return;
          }
        }

        next();
      } catch (error) {
        await this.handleAuthError(res, error, req);
      }
    };
  }

  /**
   * Middleware to check role-based permissions (exact match)
   */
  static requireRole(allowedRoles: string[]) {
    return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        if (!req.user) {
          this.sendUnauthorizedResponse(res, 'AUTHENTICATION_REQUIRED', 'User authentication is required');
          return;
        }

        const userRole = req.user.role.name.toLowerCase();
        const hasRequiredRole = allowedRoles.some(role => role.toLowerCase() === userRole);

        if (!hasRequiredRole) {
          this.sendForbiddenResponse(
            res, 
            'INSUFFICIENT_ROLE', 
            `Required role: ${allowedRoles.join(' or ')}, current role: ${req.user.role.name}`
          );
          return;
        }

        next();
      } catch (error) {
        await this.handleAuthError(res, error, req);
      }
    };
  }

  /**
   * Middleware to validate query permissions dynamically
   */
  static validateQueryPermissions() {
    return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        if (!req.user) {
          this.sendUnauthorizedResponse(res, 'AUTHENTICATION_REQUIRED', 'User authentication is required');
          return;
        }

        // Extract tables and columns from request body (assuming query JSON structure)
        const { queryJson } = req.body;
        if (!queryJson) {
          next();
          return;
        }

        // Parse query to extract tables and columns
        const { tables, columns } = this.parseQueryForPermissions(queryJson);

        // Validate permissions
        const result = await RBACService.validateQueryPermissions(req.user.id, tables, columns);

        if (!result.allowed) {
          await logPermissionViolation(req, 'query_execution', 'EXECUTE', `Query permission violations: ${result.violations.join(', ')}`);
          this.sendForbiddenResponse(
            res,
            'QUERY_PERMISSION_DENIED',
            `Query permission violations: ${result.violations.join(', ')}`
          );
          return;
        }

        next();
      } catch (error) {
        await this.handleAuthError(res, error, req);
      }
    };
  }

  /**
   * Parse query JSON to extract tables and columns for permission checking
   */
  private static parseQueryForPermissions(queryJson: any): {
    tables: string[];
    columns: Array<{ table: string; column: string }>;
  } {
    const tables = new Set<string>();
    const columns: Array<{ table: string; column: string }> = [];

    // Add main table
    if (queryJson.from) {
      tables.add(queryJson.from);
    }

    // Add joined tables
    if (queryJson.joins) {
      for (const join of queryJson.joins) {
        if (join.table) {
          tables.add(join.table);
        }
      }
    }

    // Add columns from select clause
    if (queryJson.select) {
      for (const selectItem of queryJson.select) {
        const table = selectItem.table || queryJson.from;
        if (table && selectItem.column) {
          columns.push({ table, column: selectItem.column });
        }
      }
    }

    // Add columns from where clause
    if (queryJson.where) {
      for (const whereItem of queryJson.where) {
        const table = whereItem.table || queryJson.from;
        if (table && whereItem.column) {
          columns.push({ table, column: whereItem.column });
        }
      }
    }

    // Add columns from order by clause
    if (queryJson.orderBy) {
      for (const orderItem of queryJson.orderBy) {
        const table = orderItem.table || queryJson.from;
        if (table && orderItem.column) {
          columns.push({ table, column: orderItem.column });
        }
      }
    }

    return {
      tables: Array.from(tables),
      columns,
    };
  }

  /**
   * Handle authentication errors
   */
  private static async handleAuthError(res: Response, error: unknown, req?: Request): Promise<void> {
    if (error instanceof Error) {
      // Log security violations for authentication errors
      if (req) {
        await logInvalidTokenAccess(req, error.message);
      }
      
      switch (error.message) {
        case 'TOKEN_EXPIRED':
          this.sendUnauthorizedResponse(res, 'TOKEN_EXPIRED', 'Access token has expired');
          break;
        case 'INVALID_TOKEN':
        case 'INVALID_TOKEN_TYPE':
          this.sendUnauthorizedResponse(res, 'INVALID_TOKEN', 'Invalid access token');
          break;
        case 'USER_NOT_FOUND':
          this.sendUnauthorizedResponse(res, 'USER_NOT_FOUND', 'User account not found');
          break;
        case 'TOKEN_USER_MISMATCH':
          this.sendUnauthorizedResponse(res, 'TOKEN_INVALID', 'Token data does not match user');
          break;
        default:
          this.sendUnauthorizedResponse(res, 'AUTHENTICATION_FAILED', 'Authentication failed');
      }
    } else {
      this.sendUnauthorizedResponse(res, 'AUTHENTICATION_ERROR', 'Authentication error occurred');
    }
  }

  /**
   * Send unauthorized response
   */
  private static sendUnauthorizedResponse(res: Response, code: string, message: string): void {
    const errorResponse: ErrorResponse = {
      error: {
        code,
        message,
        timestamp: new Date().toISOString(),
      },
    };
    res.status(401).json(errorResponse);
  }

  /**
   * Send forbidden response
   */
  private static sendForbiddenResponse(res: Response, code: string, message: string): void {
    const errorResponse: ErrorResponse = {
      error: {
        code,
        message,
        timestamp: new Date().toISOString(),
      },
    };
    res.status(403).json(errorResponse);
  }
}

// Export middleware functions for easier use
export const authenticate = AuthMiddleware.authenticate;
export const optionalAuthenticate = AuthMiddleware.optionalAuthenticate;
export const requireTablePermission = AuthMiddleware.requireTablePermission;
export const requireColumnPermission = AuthMiddleware.requireColumnPermission;
export const requireRole = AuthMiddleware.requireRole;
export const requireRoleOrInherits = AuthMiddleware.requireRoleOrInherits;
export const requireExportPermission = AuthMiddleware.requireExportPermission;
export const requireSaveQueryPermission = AuthMiddleware.requireSaveQueryPermission;
export const validateQueryPermissions = AuthMiddleware.validateQueryPermissions;
export const validateRowLimit = AuthMiddleware.validateRowLimit;
export const requireBulkPermissions = AuthMiddleware.requireBulkPermissions;
export const requireResourceOwnership = AuthMiddleware.requireResourceOwnership;
