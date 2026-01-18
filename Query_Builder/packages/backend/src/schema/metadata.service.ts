import { SystemDatabase } from '../database/clients';
import { SchemaDiscoveryService } from './discovery.service';
import {
  DatabaseSchema,
  TableMetadata,
  ColumnMetadata,
  RelationshipMetadata,
  RelationshipType
} from './types';

/**
 * Metadata Storage and Management Service
 * 
 * Manages the storage and retrieval of database schema metadata in the System Database.
 * Handles schema updates, versioning, and maintains compatibility with existing saved queries.
 * 
 * Requirements: 3.3, 3.5
 */
export class MetadataService {
  private systemDb = SystemDatabase.getInstance();
  private discoveryService = new SchemaDiscoveryService();

  /**
   * Refreshes metadata by discovering current schema and updating storage
   */
  async refreshMetadata(): Promise<DatabaseSchema> {
    try {
      console.log('Starting metadata refresh...');
      
      // Discover current schema from client database
      const discoveredSchema = await this.discoveryService.discoverSchema();
      
      // Store the discovered schema in system database
      await this.storeSchema(discoveredSchema);
      
      console.log(`Metadata refresh completed. Discovered ${discoveredSchema.tables.length} tables.`);
      return discoveredSchema;
    } catch (error) {
      console.error('Metadata refresh failed:', error);
      throw new Error(`Failed to refresh metadata: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Retrieves current metadata from system database
   */
  async getCurrentMetadata(): Promise<DatabaseSchema> {
    try {
      const [tables, relationships] = await Promise.all([
        this.getStoredTables(),
        this.getStoredRelationships()
      ]);

      // Get the most recent update timestamp
      const lastUpdated = await this.getLastUpdateTimestamp();

      return {
        tables,
        relationships,
        lastUpdated
      };
    } catch (error) {
      console.error('Failed to retrieve current metadata:', error);
      throw new Error(`Failed to retrieve metadata: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Gets metadata for a specific table
   */
  async getTableMetadata(tableName: string): Promise<TableMetadata | null> {
    try {
      const table = await this.systemDb.qBTable.findUnique({
        where: { name: tableName },
        include: {
          columns: {
            orderBy: { name: 'asc' }
          }
        }
      });

      if (!table) {
        return null;
      }

      return {
        name: table.name,
        displayName: table.displayName,
        description: table.description || undefined,
        isActive: table.isActive,
        columns: table.columns.map(col => ({
          name: col.name,
          displayName: col.displayName,
          dataType: col.dataType,
          isNullable: col.isNullable,
          isPrimaryKey: col.isPrimaryKey,
          isForeignKey: col.isForeignKey,
          description: col.description || undefined
        }))
      };
    } catch (error) {
      console.error(`Failed to get table metadata for ${tableName}:`, error);
      throw new Error(`Failed to get table metadata: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Checks if metadata exists and is up to date
   */
  async isMetadataStale(maxAgeHours: number = 24): Promise<boolean> {
    try {
      const lastUpdated = await this.getLastUpdateTimestamp();
      const staleThreshold = new Date(Date.now() - maxAgeHours * 60 * 60 * 1000);
      
      return lastUpdated < staleThreshold;
    } catch (error) {
      // If we can't determine staleness, assume it's stale
      console.warn('Could not determine metadata staleness:', error);
      return true;
    }
  }

  /**
   * Validates that saved queries are still compatible with current schema
   */
  async validateSavedQueriesCompatibility(): Promise<{
    compatible: string[];
    incompatible: { queryId: string; issues: string[] }[];
  }> {
    try {
      const savedQueries = await this.systemDb.savedQuery.findMany({
        select: {
          id: true,
          name: true,
          queryJson: true
        }
      });

      const compatible: string[] = [];
      const incompatible: { queryId: string; issues: string[] }[] = [];

      for (const query of savedQueries) {
        const issues = await this.validateQueryCompatibility(query.queryJson as any);
        
        if (issues.length === 0) {
          compatible.push(query.id);
        } else {
          incompatible.push({
            queryId: query.id,
            issues
          });
        }
      }

      return { compatible, incompatible };
    } catch (error) {
      console.error('Failed to validate saved queries compatibility:', error);
      throw new Error(`Failed to validate compatibility: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Stores discovered schema in the system database
   */
  private async storeSchema(schema: DatabaseSchema): Promise<void> {
    try {
      await this.systemDb.$transaction(async (tx) => {
        // Clear existing metadata (soft delete by marking inactive)
        await tx.qBTable.updateMany({
          data: { isActive: false }
        });

        // Store tables and columns
        for (const table of schema.tables) {
          const storedTable = await tx.qBTable.upsert({
            where: { name: table.name },
            create: {
              name: table.name,
              displayName: table.displayName,
              description: table.description,
              isActive: true
            },
            update: {
              displayName: table.displayName,
              description: table.description,
              isActive: true,
              updatedAt: new Date()
            }
          });

          // Remove existing columns for this table
          await tx.qBColumn.deleteMany({
            where: { tableId: storedTable.id }
          });

          // Add current columns
          for (const column of table.columns) {
            await tx.qBColumn.create({
              data: {
                tableId: storedTable.id,
                name: column.name,
                displayName: column.displayName,
                dataType: column.dataType,
                isNullable: column.isNullable,
                isPrimaryKey: column.isPrimaryKey,
                isForeignKey: column.isForeignKey,
                description: column.description
              }
            });
          }
        }

        // Store relationships
        await tx.qBRelationship.deleteMany({}); // Clear existing relationships

        for (const relationship of schema.relationships) {
          const fromTable = await tx.qBTable.findUnique({
            where: { name: relationship.fromTable }
          });
          const toTable = await tx.qBTable.findUnique({
            where: { name: relationship.toTable }
          });

          if (fromTable && toTable) {
            await tx.qBRelationship.create({
              data: {
                fromTableId: fromTable.id,
                toTableId: toTable.id,
                fromColumn: relationship.fromColumn,
                toColumn: relationship.toColumn,
                relationshipType: relationship.relationshipType as any
              }
            });
          }
        }
      });

      console.log('Schema metadata stored successfully');
    } catch (error) {
      console.error('Failed to store schema metadata:', error);
      throw error;
    }
  }

  /**
   * Retrieves stored tables from system database
   */
  private async getStoredTables(): Promise<TableMetadata[]> {
    const tables = await this.systemDb.qBTable.findMany({
      where: { isActive: true },
      include: {
        columns: {
          orderBy: { name: 'asc' }
        }
      },
      orderBy: { name: 'asc' }
    });

    return tables.map(table => ({
      name: table.name,
      displayName: table.displayName,
      description: table.description || undefined,
      isActive: table.isActive,
      columns: table.columns.map(col => ({
        name: col.name,
        displayName: col.displayName,
        dataType: col.dataType,
        isNullable: col.isNullable,
        isPrimaryKey: col.isPrimaryKey,
        isForeignKey: col.isForeignKey,
        description: col.description || undefined
      }))
    }));
  }

  /**
   * Retrieves stored relationships from system database
   */
  private async getStoredRelationships(): Promise<RelationshipMetadata[]> {
    const relationships = await this.systemDb.qBRelationship.findMany({
      include: {
        fromTable: true,
        toTable: true
      }
    });

    return relationships.map(rel => ({
      fromTable: rel.fromTable.name,
      toTable: rel.toTable.name,
      fromColumn: rel.fromColumn,
      toColumn: rel.toColumn,
      relationshipType: rel.relationshipType as RelationshipType
    }));
  }

  /**
   * Gets the timestamp of the last metadata update
   */
  private async getLastUpdateTimestamp(): Promise<Date> {
    const result = await this.systemDb.qBTable.findFirst({
      select: { updatedAt: true },
      orderBy: { updatedAt: 'desc' }
    });

    return result?.updatedAt || new Date(0); // Return epoch if no tables found
  }

  /**
   * Validates if a query JSON is compatible with current schema
   */
  private async validateQueryCompatibility(queryJson: any): Promise<string[]> {
    const issues: string[] = [];

    try {
      // Validate main table exists
      if (queryJson.from) {
        const tableExists = await this.systemDb.qBTable.findUnique({
          where: { name: queryJson.from, isActive: true }
        });
        
        if (!tableExists) {
          issues.push(`Table '${queryJson.from}' no longer exists`);
          return issues; // Can't validate further without the table
        }
      }

      // Validate selected columns exist
      if (queryJson.select && Array.isArray(queryJson.select)) {
        for (const selectClause of queryJson.select) {
          if (selectClause.column) {
            const columnExists = await this.validateColumnExists(
              selectClause.table || queryJson.from,
              selectClause.column
            );
            
            if (!columnExists) {
              issues.push(`Column '${selectClause.column}' no longer exists in table '${selectClause.table || queryJson.from}'`);
            }
          }
        }
      }

      // Validate join tables and columns
      if (queryJson.joins && Array.isArray(queryJson.joins)) {
        for (const join of queryJson.joins) {
          if (join.table) {
            const tableExists = await this.systemDb.qBTable.findUnique({
              where: { name: join.table, isActive: true }
            });
            
            if (!tableExists) {
              issues.push(`Join table '${join.table}' no longer exists`);
            }
          }
        }
      }

      // Validate where clause columns
      if (queryJson.where && Array.isArray(queryJson.where)) {
        for (const whereClause of queryJson.where) {
          if (whereClause.column) {
            const columnExists = await this.validateColumnExists(
              whereClause.table || queryJson.from,
              whereClause.column
            );
            
            if (!columnExists) {
              issues.push(`Where clause column '${whereClause.column}' no longer exists`);
            }
          }
        }
      }

    } catch (error) {
      issues.push(`Error validating query: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }

    return issues;
  }

  /**
   * Helper method to validate column existence
   */
  private async validateColumnExists(tableName: string, columnName: string): Promise<boolean> {
    const result = await this.systemDb.qBColumn.findFirst({
      where: {
        name: columnName,
        table: {
          name: tableName,
          isActive: true
        }
      }
    });

    return result !== null;
  }

  /**
   * Gets tables that a user has permission to access
   */
  async getTablesForUser(userId: string): Promise<TableMetadata[]> {
    try {
      // Get user's role and permissions
      const user = await this.systemDb.user.findUnique({
        where: { id: userId },
        include: {
          role: {
            include: {
              permissions: true
            }
          }
        }
      });

      if (!user) {
        throw new Error('User not found');
      }

      // Get tables the user has READ permission for
      const allowedTableNames = user.role.permissions
        .filter(p => p.action === 'READ')
        .map(p => p.tableName);

      // Get metadata for allowed tables
      const tables = await this.systemDb.qBTable.findMany({
        where: {
          name: { in: allowedTableNames },
          isActive: true
        },
        include: {
          columns: {
            orderBy: { name: 'asc' }
          }
        },
        orderBy: { name: 'asc' }
      });

      return tables.map(table => ({
        name: table.name,
        displayName: table.displayName,
        description: table.description || undefined,
        isActive: table.isActive,
        columns: table.columns.map(col => ({
          name: col.name,
          displayName: col.displayName,
          dataType: col.dataType,
          isNullable: col.isNullable,
          isPrimaryKey: col.isPrimaryKey,
          isForeignKey: col.isForeignKey,
          description: col.description || undefined
        }))
      }));
    } catch (error) {
      console.error(`Failed to get tables for user ${userId}:`, error);
      throw new Error(`Failed to get user tables: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Gets columns that a user has permission to access for a specific table
   */
  async getColumnsForUser(userId: string, tableName: string): Promise<ColumnMetadata[]> {
    try {
      // Get user's role and permissions
      const user = await this.systemDb.user.findUnique({
        where: { id: userId },
        include: {
          role: {
            include: {
              permissions: true
            }
          }
        }
      });

      if (!user) {
        throw new Error('User not found');
      }

      // Check if user has table-level READ permission
      const hasTablePermission = user.role.permissions.some(
        p => p.tableName === tableName && p.action === 'READ' && !p.columnName
      );

      if (!hasTablePermission) {
        return []; // No access to this table
      }

      // Get all columns for the table
      const table = await this.systemDb.qBTable.findUnique({
        where: { name: tableName, isActive: true },
        include: {
          columns: {
            orderBy: { name: 'asc' }
          }
        }
      });

      if (!table) {
        return [];
      }

      // Check for column-level restrictions
      const columnRestrictions = user.role.permissions
        .filter(p => p.tableName === tableName && p.columnName)
        .map(p => p.columnName);

      // If there are column-level permissions, only return those columns
      // Otherwise, return all columns (table-level permission grants access to all)
      const allowedColumns = columnRestrictions.length > 0
        ? table.columns.filter(col => columnRestrictions.includes(col.name))
        : table.columns;

      return allowedColumns.map(col => ({
        name: col.name,
        displayName: col.displayName,
        dataType: col.dataType,
        isNullable: col.isNullable,
        isPrimaryKey: col.isPrimaryKey,
        isForeignKey: col.isForeignKey,
        description: col.description || undefined
      }));
    } catch (error) {
      console.error(`Failed to get columns for user ${userId} and table ${tableName}:`, error);
      throw new Error(`Failed to get user columns: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}