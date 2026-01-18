// Schema introspection types and interfaces

export interface DatabaseSchema {
  tables: TableMetadata[];
  relationships: RelationshipMetadata[];
  lastUpdated: Date;
}

export interface TableMetadata {
  name: string;
  displayName: string;
  description?: string;
  columns: ColumnMetadata[];
  isActive: boolean;
}

export interface ColumnMetadata {
  name: string;
  displayName: string;
  dataType: string;
  isNullable: boolean;
  isPrimaryKey: boolean;
  isForeignKey: boolean;
  description?: string;
  referencedTable?: string;
  referencedColumn?: string;
}

export interface RelationshipMetadata {
  fromTable: string;
  toTable: string;
  fromColumn: string;
  toColumn: string;
  relationshipType: RelationshipType;
}

export enum RelationshipType {
  ONE_TO_ONE = 'ONE_TO_ONE',
  ONE_TO_MANY = 'ONE_TO_MANY',
  MANY_TO_ONE = 'MANY_TO_ONE',
  MANY_TO_MANY = 'MANY_TO_MANY'
}

// Raw database introspection results
export interface RawTableInfo {
  table_name: string;
  table_schema: string;
  table_type: string;
  table_comment?: string;
}

export interface RawColumnInfo {
  table_name: string;
  column_name: string;
  data_type: string;
  is_nullable: string;
  column_default?: string;
  character_maximum_length?: number;
  numeric_precision?: number;
  numeric_scale?: number;
  column_comment?: string;
}

export interface RawConstraintInfo {
  constraint_name: string;
  constraint_type: string;
  table_name: string;
  column_name: string;
  foreign_table_name?: string;
  foreign_column_name?: string;
}

// Data type mapping configuration
export interface DataTypeMapping {
  postgresType: string;
  applicationTypes: string[];
  operators: string[];
  aggregationFunctions?: string[];
}