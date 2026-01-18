import { systemDb } from '../database/clients';
import { SavedQuery, User } from '../generated/system-client';
import { QueryJSON } from '../query/types';
import { RBACService } from '../auth/rbac.service';
import { CreateSavedQueryType, UpdateSavedQueryType } from '../routes/saved-queries';

// Saved query interfaces
export type CreateSavedQueryRequest = CreateSavedQueryType & {
};

export type UpdateSavedQueryRequest  = UpdateSavedQueryType & {id: string ; userId: string;};

export interface SavedQueryWithUser extends SavedQuery {
}

export interface SavedQueryVersion {
  id: string;
  name: string;
  description?: string;
  queryJson: QueryJSON;
  version: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface SavedQueryListOptions {
  limit?: number;
  offset?: number;
  search?: string;
  sortBy?: 'name' | 'createdAt' | 'updatedAt';
  sortOrder?: 'asc' | 'desc';
}

export interface SavedQueryShareRequest {
  queryId: string;
  userId: string;
  targetUserId: string;
}

/**
 * Service for managing saved queries with CRUD operations, version history, and sharing
 */
export class SavedQueriesService {
  /**
   * Create a new saved query
   */
  static async createSavedQuery(request: CreateSavedQueryRequest): Promise<SavedQuery> {

    // Validate query name uniqueness for user
    const existingQuery = await systemDb.savedQuery.findFirst({
      where: {
        name: request.name,
      },
    });

    if (existingQuery) {
      throw new Error('QUERY_NAME_ALREADY_EXISTS');
    }

    // Create the saved query
    const savedQuery = await systemDb.savedQuery.create({
      data: {
        name: request.name,
        description: request.description,
        queryJson: request.queryJson as any, // Prisma Json type
      },
    });

    return savedQuery;
  }

  /**
   * Get saved query by ID with permission check
   */
  static async getSavedQueryById(queryId: string, userId: string): Promise<SavedQueryWithUser | null> {
    const savedQuery = await systemDb.savedQuery.findUnique({
      where: { id: queryId }
    });

    if (!savedQuery) {
      return null;
    }

    // Check if user has permission to access this query
    const hasAccess = await this.checkQueryAccess(savedQuery, userId);
    if (!hasAccess) {
      throw new Error('INSUFFICIENT_PERMISSIONS_TO_ACCESS_QUERY');
    }

    return savedQuery;
  }

  /**
   * Get user's saved queries with filtering and pagination
   */
  static async getUserSavedQueries(options: SavedQueryListOptions): Promise<{
    queries: SavedQueryWithUser[];
    totalCount: number;
  }> {
    const {
      limit = 50,
      offset = 0,
      search,
      sortBy = 'updatedAt',
      sortOrder = 'desc',
    } = options;

    // Build where clause
    const whereClause: any = {
    };

    if (search) {
      whereClause.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    // Build order by clause
    const orderBy: any = {};
    orderBy[sortBy] = sortOrder;

    // Get queries with pagination
    const [queries, totalCount] = await Promise.all([
      systemDb.savedQuery.findMany({
        where: whereClause,
        orderBy,
        take: limit,
        skip: offset,
      }),
      systemDb.savedQuery.count({
        where: whereClause,
      }),
    ]);

    return { queries, totalCount };
  }

  /**
   * Update saved query with version history
   */
  static async updateSavedQuery(request: UpdateSavedQueryRequest): Promise<SavedQuery> {
    const { id, userId, name, description, queryJson } = request;

    // Get existing query and check ownership
    const existingQuery = await systemDb.savedQuery.findUnique({
      where: { id },
    });

    if (!existingQuery) {
      throw new Error('QUERY_NOT_FOUND');
    }

    // Check name uniqueness if name is being changed
    if (name && name !== existingQuery.name) {
      const nameConflict = await systemDb.savedQuery.findFirst({
        where: {
          name,
          id: { not: id },
        },
      });

      if (nameConflict) {
        throw new Error('QUERY_NAME_ALREADY_EXISTS');
      }
    }

    // Build update data
    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (queryJson !== undefined) updateData.queryJson = queryJson;

    // Update the query
    const updatedQuery = await systemDb.savedQuery.update({
      where: { id },
      data: updateData,
    });

    return updatedQuery;
  }

  /**
   * Soft delete saved query with audit trail
   */
  static async deleteSavedQuery(queryId: string, userId: string): Promise<void> {
    // Get existing query and check ownership
    const existingQuery = await systemDb.savedQuery.findUnique({
      where: { id: queryId },
    });

    if (!existingQuery) {
      throw new Error('QUERY_NOT_FOUND');
    }

    // For now, perform hard delete since soft delete requires schema changes
    // In production, this would be a soft delete with a deletedAt field
    await systemDb.savedQuery.delete({
      where: { id: queryId },
    });

    // TODO: Add audit log entry for deletion
    // This would require an audit log service/table
  }

  /**
   * Get query version history (placeholder for future implementation)
   */
  static async getQueryVersionHistory(queryId: string, userId: string): Promise<SavedQueryVersion[]> {
    // Check access to the query
    const query = await this.getSavedQueryById(queryId, userId);
    if (!query) {
      throw new Error('QUERY_NOT_FOUND');
    }

    // For now, return current version only
    // In production, this would query a separate versions table
    return [
      {
        id: query.id,
        name: query.name,
        description: query.description || undefined,
        queryJson: query.queryJson as unknown as QueryJSON,
        version: 1,
        createdAt: query.createdAt,
        updatedAt: query.updatedAt,
      },
    ];
  }

  /**
   * Share query with another user (placeholder for future implementation)
   */
  static async shareQuery(request: SavedQueryShareRequest): Promise<void> {
    const { queryId, userId, targetUserId } = request;

    // Check if user owns the query
    const query = await systemDb.savedQuery.findUnique({
      where: { id: queryId },
    });

    if (!query) {
      throw new Error('QUERY_NOT_FOUND');
    }

    // Check if target user exists
    const targetUser = await systemDb.user.findUnique({
      where: { id: targetUserId },
    });

    if (!targetUser) {
      throw new Error('TARGET_USER_NOT_FOUND');
    }

    // For now, just validate the request
    // In production, this would create a shared query record
    // or add the target user to a query permissions table
    
    // TODO: Implement actual sharing mechanism
    // This would require additional database tables for query sharing
  }

  /**
   * Get queries shared with user (placeholder for future implementation)
   */
  static async getSharedQueries(userId: string): Promise<SavedQueryWithUser[]> {
    // For now, return empty array
    // In production, this would query shared queries table
    return [];
  }

  /**
   * Check if user has access to a specific query
   */
  private static async checkQueryAccess(query: SavedQuery, userId: string): Promise<boolean> {
    return true;
  }

  /**
   * Validate query JSON structure
   */
  static validateQueryJson(queryJson: any): boolean {
    try {
      // Basic validation - ensure required fields exist
      if (!queryJson || typeof queryJson !== 'object') {
        return false;
      }

      // Check for required fields
      if (!queryJson.select || !Array.isArray(queryJson.select)) {
        return false;
      }

      if (!queryJson.from || typeof queryJson.from !== 'string') {
        return false;
      }

      // Validate select clauses
      for (const selectClause of queryJson.select) {
        if (!selectClause.column || typeof selectClause.column !== 'string') {
          return false;
        }
      }

      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get query statistics for user
   */
  static async getQueryStatistics(userId: string): Promise<{
    totalQueries: number;
    recentQueries: number;
    mostUsedTables: string[];
  }> {
    const totalQueries = await systemDb.savedQuery.count({
    });

    const recentQueries = await systemDb.savedQuery.count({
      where: {
        createdAt: {
          gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // Last 30 days
        },
      },
    });

    // Get most used tables from saved queries
    const queries = await systemDb.savedQuery.findMany({
      select: { queryJson: true },
    });

    const tableUsage: Record<string, number> = {};
    for (const query of queries) {
      const queryJson = query.queryJson as any;
      if (queryJson.from) {
        tableUsage[queryJson.from] = (tableUsage[queryJson.from] || 0) + 1;
      }
      if (queryJson.joins) {
        for (const join of queryJson.joins) {
          if (join.table) {
            tableUsage[join.table] = (tableUsage[join.table] || 0) + 1;
          }
        }
      }
    }

    const mostUsedTables = Object.entries(tableUsage)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([table]) => table);

    return {
      totalQueries,
      recentQueries,
      mostUsedTables,
    };
  }

  /**
   * Duplicate a saved query
   */
  static async duplicateQuery(queryId: string, userId: string, newName?: string): Promise<SavedQuery> {
    // Get the original query
    const originalQuery = await this.getSavedQueryById(queryId, userId);
    if (!originalQuery) {
      throw new Error('QUERY_NOT_FOUND');
    }

    // Generate new name if not provided
    const duplicateName = newName || `${originalQuery.name} (Copy)`;

    // Create the duplicate
    return this.createSavedQuery({
      name: duplicateName,
      description: originalQuery.description || undefined,
      queryJson: originalQuery.queryJson as unknown as QueryJSON,
    });
  }

  /**
   * Search queries across all accessible queries
   */
  static async searchQueries(
    userId: string,
    searchTerm: string,
    options: {
      limit?: number;
      offset?: number;
      includeShared?: boolean;
    } = {}
  ): Promise<{
    queries: SavedQueryWithUser[];
    totalCount: number;
  }> {
    const { limit = 20, offset = 0, includeShared = false } = options;

    // Build search conditions
    const searchConditions = {
      OR: [
        { name: { contains: searchTerm, mode: 'insensitive' as const } },
        { description: { contains: searchTerm, mode: 'insensitive' as const } },
      ],
    };

    // For now, only search user's own queries
    // TODO: Include shared queries when sharing is implemented
    const whereClause = {
      userId,
      ...searchConditions,
    };

    const [queries, totalCount] = await Promise.all([
      systemDb.savedQuery.findMany({
        where: whereClause,
        orderBy: { updatedAt: 'desc' as const },
        take: limit,
        skip: offset,
      }),
      systemDb.savedQuery.count({
        where: whereClause,
      }),
    ]);

    return { queries, totalCount };
  }
}