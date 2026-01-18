import { ClientDatabase } from '../database/clients';
import {
  DatabaseSchema,
  TableMetadata,
  ColumnMetadata,
  RelationshipMetadata,
  RelationshipType,
  RawTableInfo,
  RawColumnInfo,
  RawConstraintInfo,
  DataTypeMapping
} from './types';

/**
 * Schema Discovery Service
 * 
 * Discovers database schema metadata from the Client Database by querying
 * PostgreSQL information_schema tables. Maps database types to application
 * types and extracts relationship information from foreign key constraints.
 * 
 * Requirements: 3.1, 3.2
 */
export class SchemaDiscoveryService {
  private clientDb = ClientDatabase.getInstance();

  // PostgreSQL to application type mappings
  private readonly dataTypeMappings: DataTypeMapping[] = [
    {
      postgresType: 'integer',
      applicationTypes: ['number', 'int'],
      operators: ['=', '!=', '>', '<', '>=', '<=', 'IN'],
      aggregationFunctions: ['COUNT', 'SUM', 'AVG', 'MIN', 'MAX']
    },
    {
      postgresType: 'bigint',
      applicationTypes: ['number', 'bigint'],
      operators: ['=', '!=', '>', '<', '>=', '<=', 'IN'],
      aggregationFunctions: ['COUNT', 'SUM', 'AVG', 'MIN', 'MAX']
    },
    {
      postgresType: 'numeric',
      applicationTypes: ['number', 'decimal'],
      operators: ['=', '!=', '>', '<', '>=', '<=', 'IN'],
      aggregationFunctions: ['COUNT', 'SUM', 'AVG', 'MIN', 'MAX']
    },
    {
      postgresType: 'decimal',
      applicationTypes: ['number', 'decimal'],
      operators: ['=', '!=', '>', '<', '>=', '<=', 'IN'],
      aggregationFunctions: ['COUNT', 'SUM', 'AVG', 'MIN', 'MAX']
    },
    {
      postgresType: 'real',
      applicationTypes: ['number', 'float'],
      operators: ['=', '!=', '>', '<', '>=', '<=', 'IN'],
      aggregationFunctions: ['COUNT', 'SUM', 'AVG', 'MIN', 'MAX']
    },
    {
      postgresType: 'double precision',
      applicationTypes: ['number', 'double'],
      operators: ['=', '!=', '>', '<', '>=', '<=', 'IN'],
      aggregationFunctions: ['COUNT', 'SUM', 'AVG', 'MIN', 'MAX']
    },
    {
      postgresType: 'character varying',
      applicationTypes: ['string', 'varchar'],
      operators: ['=', '!=', 'LIKE', 'IN']
    },
    {
      postgresType: 'text',
      applicationTypes: ['string', 'text'],
      operators: ['=', '!=', 'LIKE', 'IN']
    },
    {
      postgresType: 'character',
      applicationTypes: ['string', 'char'],
      operators: ['=', '!=', 'LIKE', 'IN']
    },
    {
      postgresType: 'boolean',
      applicationTypes: ['boolean'],
      operators: ['=', '!=']
    },
    {
      postgresType: 'date',
      applicationTypes: ['date'],
      operators: ['=', '!=', '>', '<', '>=', '<=', 'BETWEEN']
    },
    {
      postgresType: 'timestamp without time zone',
      applicationTypes: ['datetime', 'timestamp'],
      operators: ['=', '!=', '>', '<', '>=', '<=', 'BETWEEN']
    },
    {
      postgresType: 'timestamp with time zone',
      applicationTypes: ['datetime', 'timestamptz'],
      operators: ['=', '!=', '>', '<', '>=', '<=', 'BETWEEN']
    },
    {
      postgresType: 'time without time zone',
      applicationTypes: ['time'],
      operators: ['=', '!=', '>', '<', '>=', '<=', 'BETWEEN']
    },
    {
      postgresType: 'uuid',
      applicationTypes: ['string', 'uuid'],
      operators: ['=', '!=', 'IN']
    },
    {
      postgresType: 'json',
      applicationTypes: ['json'],
      operators: ['=', '!=']
    },
    {
      postgresType: 'jsonb',
      applicationTypes: ['json'],
      operators: ['=', '!=']
    }
  ];

  /**
   * Discovers complete database schema including tables, columns, and relationships
   */
  async discoverSchema(): Promise<DatabaseSchema> {
    try {
      const [tables, relationships] = await Promise.all([
        this.discoverTables(),
        this.discoverRelationships()
      ]);

      return {
        tables,
        relationships,
        lastUpdated: new Date()
      };
    } catch (error) {
      console.error('Schema discovery failed:', error);
      throw new Error(`Failed to discover database schema: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Discovers all tables and their columns from the database
   */
  private async discoverTables(): Promise<TableMetadata[]> {
    // Get all user tables (excluding system tables)
    const rawTables = await this.clientDb.$queryRaw<RawTableInfo[]>`
      SELECT 
        t.table_name,
        t.table_schema,
        t.table_type,
        obj_description(c.oid) as table_comment
      FROM information_schema.tables t
      LEFT JOIN pg_class c ON c.relname = t.table_name
      LEFT JOIN pg_namespace n ON n.oid = c.relnamespace AND n.nspname = t.table_schema
      WHERE t.table_schema = 'public'
        AND t.table_type = 'BASE TABLE'
      ORDER BY t.table_name
    `;

    const tables: TableMetadata[] = [];

    for (const rawTable of rawTables) {
      const columns = await this.discoverTableColumns(rawTable.table_name);
      
      tables.push({
        name: rawTable.table_name,
        displayName: this.formatDisplayName(rawTable.table_name),
        description: rawTable.table_comment || undefined,
        columns,
        isActive: true
      });
    }

    return tables;
  }

  /**
   * Discovers all columns for a specific table
   */
  private async discoverTableColumns(tableName: string): Promise<ColumnMetadata[]> {
    // Get column information
    const rawColumns = await this.clientDb.$queryRaw<RawColumnInfo[]>`
      SELECT 
        c.column_name,
        c.data_type,
        c.is_nullable,
        c.column_default,
        c.character_maximum_length,
        c.numeric_precision,
        c.numeric_scale,
        col_description(pgc.oid, c.ordinal_position) as column_comment
      FROM information_schema.columns c
      LEFT JOIN pg_class pgc ON pgc.relname = c.table_name
      WHERE c.table_name = ${tableName}
        AND c.table_schema = 'public'
      ORDER BY c.ordinal_position
    `;

    // Get primary key information
    const primaryKeys = await this.clientDb.$queryRaw<{ column_name: string }[]>`
      SELECT kcu.column_name
      FROM information_schema.table_constraints tc
      JOIN information_schema.key_column_usage kcu 
        ON tc.constraint_name = kcu.constraint_name
        AND tc.table_schema = kcu.table_schema
      WHERE tc.constraint_type = 'PRIMARY KEY'
        AND tc.table_name = ${tableName}
        AND tc.table_schema = 'public'
    `;

    // Get foreign key information
    const foreignKeys = await this.clientDb.$queryRaw<{
      column_name: string;
      foreign_table_name: string;
      foreign_column_name: string;
    }[]>`
      SELECT 
        kcu.column_name,
        ccu.table_name AS foreign_table_name,
        ccu.column_name AS foreign_column_name
      FROM information_schema.table_constraints tc
      JOIN information_schema.key_column_usage kcu 
        ON tc.constraint_name = kcu.constraint_name
        AND tc.table_schema = kcu.table_schema
      JOIN information_schema.constraint_column_usage ccu 
        ON ccu.constraint_name = tc.constraint_name
        AND ccu.table_schema = tc.table_schema
      WHERE tc.constraint_type = 'FOREIGN KEY'
        AND tc.table_name = ${tableName}
        AND tc.table_schema = 'public'
    `;

    const primaryKeySet = new Set(primaryKeys.map(pk => pk.column_name));
    const foreignKeyMap = new Map(
      foreignKeys.map(fk => [
        fk.column_name,
        { table: fk.foreign_table_name, column: fk.foreign_column_name }
      ])
    );

    return rawColumns.map(rawColumn => {
      const foreignKeyRef = foreignKeyMap.get(rawColumn.column_name);
      
      return {
        name: rawColumn.column_name,
        displayName: this.formatDisplayName(rawColumn.column_name),
        dataType: this.mapDataType(rawColumn.data_type),
        isNullable: rawColumn.is_nullable === 'YES',
        isPrimaryKey: primaryKeySet.has(rawColumn.column_name),
        isForeignKey: foreignKeyMap.has(rawColumn.column_name),
        description: rawColumn.column_comment || undefined,
        referencedTable: foreignKeyRef?.table,
        referencedColumn: foreignKeyRef?.column
      };
    });
  }

  /**
   * Discovers relationships between tables based on foreign key constraints
   */
  private async discoverRelationships(): Promise<RelationshipMetadata[]> {
    const rawConstraints = await this.clientDb.$queryRaw<{
      constraint_name: string;
      table_name: string;
      column_name: string;
      foreign_table_name: string;
      foreign_column_name: string;
    }[]>`
      SELECT 
        tc.constraint_name,
        tc.table_name,
        kcu.column_name,
        ccu.table_name AS foreign_table_name,
        ccu.column_name AS foreign_column_name
      FROM information_schema.table_constraints tc
      JOIN information_schema.key_column_usage kcu 
        ON tc.constraint_name = kcu.constraint_name
        AND tc.table_schema = kcu.table_schema
      JOIN information_schema.constraint_column_usage ccu 
        ON ccu.constraint_name = tc.constraint_name
        AND ccu.table_schema = tc.table_schema
      WHERE tc.constraint_type = 'FOREIGN KEY'
        AND tc.table_schema = 'public'
      ORDER BY tc.table_name, kcu.column_name
    `;

    return rawConstraints.map(constraint => ({
      fromTable: constraint.table_name,
      toTable: constraint.foreign_table_name,
      fromColumn: constraint.column_name,
      toColumn: constraint.foreign_column_name,
      relationshipType: this.determineRelationshipType(
        constraint.table_name,
        constraint.column_name,
        constraint.foreign_table_name,
        constraint.foreign_column_name
      )
    }));
  }

  /**
   * Maps PostgreSQL data types to application data types
   */
  private mapDataType(postgresType: string): string {
    const mapping = this.dataTypeMappings.find(
      m => m.postgresType === postgresType.toLowerCase()
    );
    
    return mapping ? mapping.applicationTypes[0] : 'string';
  }

  /**
   * Determines relationship type based on foreign key constraints
   * This is a simplified implementation - in practice, you might need
   * more sophisticated logic to determine relationship types accurately
   */
  private determineRelationshipType(
    fromTable: string,
    fromColumn: string,
    toTable: string,
    toColumn: string
  ): RelationshipType {
    // Simple heuristic: if the foreign key column name ends with '_id'
    // and references a primary key, it's likely a many-to-one relationship
    if (fromColumn.endsWith('_id') || fromColumn.endsWith('Id')) {
      return RelationshipType.MANY_TO_ONE;
    }
    
    // Default to many-to-one for foreign key relationships
    return RelationshipType.MANY_TO_ONE;
  }

  /**
   * Formats database names into human-readable display names
   */
  private formatDisplayName(name: string): string {
    return name
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  }

  /**
   * Gets available operators for a specific data type
   */
  getOperatorsForDataType(dataType: string): string[] {
    const mapping = this.dataTypeMappings.find(
      m => m.applicationTypes.includes(dataType.toLowerCase())
    );
    
    return mapping ? mapping.operators : ['=', '!='];
  }

  /**
   * Gets available aggregation functions for a specific data type
   */
  getAggregationFunctionsForDataType(dataType: string): string[] {
    const mapping = this.dataTypeMappings.find(
      m => m.applicationTypes.includes(dataType.toLowerCase())
    );
    
    return mapping?.aggregationFunctions || [];
  }

  /**
   * Validates that a table exists in the discovered schema
   */
  async validateTableExists(tableName: string): Promise<boolean> {
    try {
      const result = await this.clientDb.$queryRaw<{ count: bigint }[]>`
        SELECT COUNT(*) as count
        FROM information_schema.tables
        WHERE table_name = ${tableName}
          AND table_schema = 'public'
          AND table_type = 'BASE TABLE'
      `;
      
      return Number(result[0].count) > 0;
    } catch (error) {
      console.error(`Error validating table ${tableName}:`, error);
      return false;
    }
  }

  /**
   * Validates that a column exists in a specific table
   */
  async validateColumnExists(tableName: string, columnName: string): Promise<boolean> {
    try {
      const result = await this.clientDb.$queryRaw<{ count: bigint }[]>`
        SELECT COUNT(*) as count
        FROM information_schema.columns
        WHERE table_name = ${tableName}
          AND column_name = ${columnName}
          AND table_schema = 'public'
      `;
      
      return Number(result[0].count) > 0;
    } catch (error) {
      console.error(`Error validating column ${tableName}.${columnName}:`, error);
      return false;
    }
  }
}