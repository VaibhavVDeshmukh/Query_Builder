import { systemDb } from '../database/clients';
import { PermissionAction, Permission, Role } from '../generated/system-client';

// Permission check result
export interface PermissionResult {
  allowed: boolean;
  reason?: string;
}

// User permissions summary
export interface UserPermissions {
  tables: Record<string, TablePermission>;
  maxRowLimit: number;
  canExport: boolean;
  canSaveQueries: boolean;
  roleHierarchy: string[];
}

// Table-level permissions
export interface TablePermission {
  read: boolean;
  export: boolean;
  columns: Record<string, ColumnPermission>;
}

// Column-level permissions
export interface ColumnPermission {
  read: boolean;
}

// Role hierarchy cache
interface RoleHierarchy {
  roleId: string;
  parentRoles: string[];
  allPermissions: Permission[];
}

/**
 * Role-Based Access Control Service
 * Handles permission checking, role hierarchy, and access control
 */
export class RBACService {
  private static roleHierarchyCache = new Map<string, RoleHierarchy>();
  private static cacheExpiry = new Map<string, number>();
  private static readonly CACHE_TTL = 5 * 60 * 1000; // 5 minutes

  /**
   * Check if user has permission for a specific table and action
   */
  static async checkTablePermission(
    userId: string,
    tableName: string,
    action: PermissionAction
  ): Promise<PermissionResult> {
    try {
      const userPermissions = await this.getUserPermissions(userId);
      const tablePermission = userPermissions.tables[tableName];

      if (!tablePermission) {
        return {
          allowed: false,
          reason: `No permissions found for table: ${tableName}`,
        };
      }

      const hasPermission = action === PermissionAction.READ 
        ? tablePermission.read 
        : tablePermission.export;

      return {
        allowed: hasPermission,
        reason: hasPermission ? undefined : `Insufficient permissions for ${action} on table: ${tableName}`,
      };
    } catch (error) {
      return {
        allowed: false,
        reason: `Permission check failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      };
    }
  }

  /**
   * Check if user has permission for a specific column
   */
  static async checkColumnPermission(
    userId: string,
    tableName: string,
    columnName: string
  ): Promise<PermissionResult> {
    try {
      const userPermissions = await this.getUserPermissions(userId);
      const tablePermission = userPermissions.tables[tableName];

      if (!tablePermission) {
        return {
          allowed: false,
          reason: `No permissions found for table: ${tableName}`,
        };
      }

      // If no specific column permissions, inherit from table
      const columnPermission = tablePermission.columns[columnName];
      if (!columnPermission) {
        return {
          allowed: tablePermission.read,
          reason: tablePermission.read ? undefined : `No column permission for: ${tableName}.${columnName}`,
        };
      }

      return {
        allowed: columnPermission.read,
        reason: columnPermission.read ? undefined : `Insufficient column permission for: ${tableName}.${columnName}`,
      };
    } catch (error) {
      return {
        allowed: false,
        reason: `Column permission check failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      };
    }
  }

  /**
   * Get comprehensive user permissions with role hierarchy
   */
  static async getUserPermissions(userId: string): Promise<UserPermissions> {
    // Get user with role
    const user = await systemDb.user.findUnique({
      where: { id: userId },
      include: { role: true },
    });

    if (!user) {
      throw new Error('USER_NOT_FOUND');
    }

    // Get role hierarchy and permissions
    const roleHierarchy = await this.getRoleHierarchy(user.roleId);
    
    // Build permissions map
    const tables: Record<string, TablePermission> = {};
    
    // Process all permissions from role hierarchy
    for (const permission of roleHierarchy.allPermissions) {
      const tableName = permission.tableName;
      
      // Initialize table permission if not exists
      if (!tables[tableName]) {
        tables[tableName] = {
          read: false,
          export: false,
          columns: {},
        };
      }

      // Set table-level permissions
      if (!permission.columnName) {
        if (permission.action === PermissionAction.READ) {
          tables[tableName].read = true;
        } else if (permission.action === PermissionAction.EXPORT) {
          tables[tableName].export = true;
        }
      } else {
        // Set column-level permissions
        const columnName = permission.columnName;
        if (!tables[tableName].columns[columnName]) {
          tables[tableName].columns[columnName] = { read: false };
        }
        
        if (permission.action === PermissionAction.READ) {
          tables[tableName].columns[columnName].read = true;
        }
      }
    }

    // Determine role-based limits and capabilities
    const { maxRowLimit, canExport, canSaveQueries } = this.getRoleCapabilities(user.role.name);

    return {
      tables,
      maxRowLimit,
      canExport,
      canSaveQueries,
      roleHierarchy: roleHierarchy.parentRoles,
    };
  }

  /**
   * Get role hierarchy with caching and inheritance support
   */
  private static async getRoleHierarchy(roleId: string): Promise<RoleHierarchy> {
    // Check cache
    const cached = this.roleHierarchyCache.get(roleId);
    const cacheTime = this.cacheExpiry.get(roleId);
    
    if (cached && cacheTime && Date.now() < cacheTime) {
      return cached;
    }

    // Build hierarchy with inheritance support
    const role = await systemDb.role.findUnique({
      where: { id: roleId },
      include: { permissions: true },
    });

    if (!role) {
      throw new Error('ROLE_NOT_FOUND');
    }

    // Get inherited permissions from role hierarchy
    const { parentRoles, allPermissions } = await this.buildRoleInheritance(role);

    const hierarchy: RoleHierarchy = {
      roleId,
      parentRoles,
      allPermissions,
    };

    // Cache the result
    this.roleHierarchyCache.set(roleId, hierarchy);
    this.cacheExpiry.set(roleId, Date.now() + this.CACHE_TTL);

    return hierarchy;
  }

  /**
   * Build role inheritance hierarchy and collect all permissions
   */
  private static async buildRoleInheritance(role: Role & { permissions: Permission[] }): Promise<{
    parentRoles: string[];
    allPermissions: Permission[];
  }> {
    // Define role hierarchy (could be moved to database configuration)
    const roleHierarchy: Record<string, string[]> = {
      'admin': ['admin', 'analyst', 'viewer', 'guest'],
      'analyst': ['analyst', 'viewer', 'guest'],
      'viewer': ['viewer', 'guest'],
      'guest': ['guest'],
    };

    const roleName = role.name.toLowerCase();
    const inheritedRoles = roleHierarchy[roleName] || [roleName];
    
    // Collect permissions from all inherited roles
    const allPermissions: Permission[] = [...role.permissions];
    const parentRoles: string[] = [role.id];

    // Get permissions from inherited roles
    for (const inheritedRoleName of inheritedRoles) {
      if (inheritedRoleName !== roleName) {
        const inheritedRole = await systemDb.role.findFirst({
          where: { name: { equals: inheritedRoleName, mode: 'insensitive' } },
          include: { permissions: true },
        });

        if (inheritedRole) {
          parentRoles.push(inheritedRole.id);
          // Add permissions that don't already exist
          for (const permission of inheritedRole.permissions) {
            const exists = allPermissions.some(p => 
              p.tableName === permission.tableName &&
              p.columnName === permission.columnName &&
              p.action === permission.action
            );
            if (!exists) {
              allPermissions.push(permission);
            }
          }
        }
      }
    }

    return { parentRoles, allPermissions };
  }

  /**
   * Get role-based capabilities and limits
   */
  private static getRoleCapabilities(roleName: string): {
    maxRowLimit: number;
    canExport: boolean;
    canSaveQueries: boolean;
  } {
    // Define role-based limits (could be moved to database configuration)
    const roleConfig: Record<string, { maxRowLimit: number; canExport: boolean; canSaveQueries: boolean }> = {
      'admin': { maxRowLimit: 100000, canExport: true, canSaveQueries: true },
      'analyst': { maxRowLimit: 50000, canExport: true, canSaveQueries: true },
      'viewer': { maxRowLimit: 10000, canExport: false, canSaveQueries: true },
      'guest': { maxRowLimit: 1000, canExport: false, canSaveQueries: false },
    };

    return roleConfig[roleName.toLowerCase()] || roleConfig['guest'];
  }

  /**
   * Check multiple table permissions at once
   */
  static async checkMultipleTablePermissions(
    userId: string,
    tableActions: Array<{ tableName: string; action: PermissionAction }>
  ): Promise<Record<string, PermissionResult>> {
    const results: Record<string, PermissionResult> = {};
    
    for (const { tableName, action } of tableActions) {
      const key = `${tableName}:${action}`;
      results[key] = await this.checkTablePermission(userId, tableName, action);
    }

    return results;
  }

  /**
   * Check multiple column permissions at once
   */
  static async checkMultipleColumnPermissions(
    userId: string,
    columns: Array<{ tableName: string; columnName: string }>
  ): Promise<Record<string, PermissionResult>> {
    const results: Record<string, PermissionResult> = {};
    
    for (const { tableName, columnName } of columns) {
      const key = `${tableName}.${columnName}`;
      results[key] = await this.checkColumnPermission(userId, tableName, columnName);
    }

    return results;
  }

  /**
   * Get all accessible tables for a user
   */
  static async getAccessibleTables(userId: string): Promise<string[]> {
    const permissions = await this.getUserPermissions(userId);
    return Object.keys(permissions.tables).filter(
      tableName => permissions.tables[tableName].read
    );
  }

  /**
   * Get all accessible columns for a user and table
   */
  static async getAccessibleColumns(userId: string, tableName: string): Promise<string[]> {
    const permissions = await this.getUserPermissions(userId);
    const tablePermission = permissions.tables[tableName];
    
    if (!tablePermission || !tablePermission.read) {
      return [];
    }

    // If table has read permission but no specific column restrictions, allow all
    const columnPermissions = tablePermission.columns;
    if (Object.keys(columnPermissions).length === 0) {
      // Would need to query actual table schema to get all columns
      // For now, return empty array to indicate "all columns allowed"
      return [];
    }

    // Return only columns with explicit read permission
    return Object.keys(columnPermissions).filter(
      columnName => columnPermissions[columnName].read
    );
  }

  /**
   * Check if user has any of the specified roles
   */
  static async hasAnyRole(userId: string, roleNames: string[]): Promise<boolean> {
    const user = await systemDb.user.findUnique({
      where: { id: userId },
      include: { role: true },
    });

    if (!user) {
      return false;
    }

    const userRoleName = user.role.name.toLowerCase();
    return roleNames.some(roleName => roleName.toLowerCase() === userRoleName);
  }

  /**
   * Check if user has specific role or inherits from it
   */
  static async hasRoleOrInherits(userId: string, roleName: string): Promise<boolean> {
    const userPermissions = await this.getUserPermissions(userId);
    const roleHierarchy = userPermissions.roleHierarchy;
    
    // Get all role names from hierarchy
    const roleNames = await Promise.all(
      roleHierarchy.map(async (roleId) => {
        const role = await systemDb.role.findUnique({ where: { id: roleId } });
        return role?.name.toLowerCase();
      })
    );

    return roleNames.includes(roleName.toLowerCase());
  }

  /**
   * Get user's effective permissions (including inherited)
   */
  static async getEffectivePermissions(userId: string): Promise<{
    tablePermissions: Array<{ tableName: string; actions: PermissionAction[] }>;
    columnPermissions: Array<{ tableName: string; columnName: string; actions: PermissionAction[] }>;
  }> {
    const userPermissions = await this.getUserPermissions(userId);
    const tablePermissions: Record<string, Set<PermissionAction>> = {};
    const columnPermissions: Record<string, Set<PermissionAction>> = {};

    // Process all permissions from role hierarchy
    const roleHierarchy = await this.getRoleHierarchy(
      (await systemDb.user.findUnique({ where: { id: userId }, include: { role: true } }))!.roleId
    );

    for (const permission of roleHierarchy.allPermissions) {
      if (!permission.columnName) {
        // Table-level permission
        if (!tablePermissions[permission.tableName]) {
          tablePermissions[permission.tableName] = new Set();
        }
        tablePermissions[permission.tableName].add(permission.action);
      } else {
        // Column-level permission
        const key = `${permission.tableName}.${permission.columnName}`;
        if (!columnPermissions[key]) {
          columnPermissions[key] = new Set();
        }
        columnPermissions[key].add(permission.action);
      }
    }

    return {
      tablePermissions: Object.entries(tablePermissions).map(([tableName, actions]) => ({
        tableName,
        actions: Array.from(actions),
      })),
      columnPermissions: Object.entries(columnPermissions).map(([key, actions]) => {
        const [tableName, columnName] = key.split('.');
        return {
          tableName,
          columnName,
          actions: Array.from(actions),
        };
      }),
    };
  }

  /**
   * Bulk permission check for multiple resources
   */
  static async bulkPermissionCheck(
    userId: string,
    checks: Array<{
      type: 'table' | 'column';
      tableName: string;
      columnName?: string;
      action: PermissionAction;
    }>
  ): Promise<Array<{ check: any; result: PermissionResult }>> {
    const results: Array<{ check: any; result: PermissionResult }> = [];

    for (const check of checks) {
      let result: PermissionResult;
      
      if (check.type === 'table') {
        result = await this.checkTablePermission(userId, check.tableName, check.action);
      } else {
        result = await this.checkColumnPermission(userId, check.tableName, check.columnName!);
      }

      results.push({ check, result });
    }

    return results;
  }

  /**
   * Check if user can perform action on any table
   */
  static async canPerformActionOnAnyTable(userId: string, action: PermissionAction): Promise<boolean> {
    const userPermissions = await this.getUserPermissions(userId);
    
    for (const tablePermission of Object.values(userPermissions.tables)) {
      if (action === PermissionAction.READ && tablePermission.read) {
        return true;
      }
      if (action === PermissionAction.EXPORT && tablePermission.export) {
        return true;
      }
    }

    return false;
  }

  /**
   * Clear role hierarchy cache (useful for testing or when roles change)
   */
  static clearCache(): void {
    this.roleHierarchyCache.clear();
    this.cacheExpiry.clear();
  }

  /**
   * Refresh user permissions cache
   */
  static async refreshUserPermissions(userId: string): Promise<void> {
    const user = await systemDb.user.findUnique({
      where: { id: userId },
      include: { role: true },
    });

    if (user) {
      // Clear cache for user's role
      this.roleHierarchyCache.delete(user.roleId);
      this.cacheExpiry.delete(user.roleId);
    }
  }

  /**
   * Get permission summary for debugging/admin purposes
   */
  static async getPermissionSummary(userId: string): Promise<{
    user: { id: string; email: string; role: string };
    capabilities: { maxRowLimit: number; canExport: boolean; canSaveQueries: boolean };
    tableCount: number;
    permissionCount: number;
    inheritedRoles: string[];
  }> {
    const user = await systemDb.user.findUnique({
      where: { id: userId },
      include: { role: true },
    });

    if (!user) {
      throw new Error('USER_NOT_FOUND');
    }

    const userPermissions = await this.getUserPermissions(userId);
    const capabilities = this.getRoleCapabilities(user.role.name);

    return {
      user: {
        id: user.id,
        email: user.email,
        role: user.role.name,
      },
      capabilities,
      tableCount: Object.keys(userPermissions.tables).length,
      permissionCount: Object.values(userPermissions.tables).reduce(
        (count, table) => count + Object.keys(table.columns).length + 1, 0
      ),
      inheritedRoles: userPermissions.roleHierarchy,
    };
  }

  /**
   * Validate query permissions for a complex query
   */
  static async validateQueryPermissions(
    userId: string,
    queryTables: string[],
    queryColumns: Array<{ table: string; column: string }>
  ): Promise<{ allowed: boolean; violations: string[] }> {
    const violations: string[] = [];

    // Check table permissions
    for (const tableName of queryTables) {
      const result = await this.checkTablePermission(userId, tableName, PermissionAction.READ);
      if (!result.allowed) {
        violations.push(`Table access denied: ${tableName} - ${result.reason}`);
      }
    }

    // Check column permissions
    for (const { table, column } of queryColumns) {
      const result = await this.checkColumnPermission(userId, table, column);
      if (!result.allowed) {
        violations.push(`Column access denied: ${table}.${column} - ${result.reason}`);
      }
    }

    return {
      allowed: violations.length === 0,
      violations,
    };
  }
}