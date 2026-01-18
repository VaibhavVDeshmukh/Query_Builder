// Query types for the frontend - mirrors backend types
export interface QueryJSON {
  select: SelectClause[];
  from: string;
  joins?: JoinClause[];
  where?: WhereClause[];
  groupBy?: string[];
  having?: WhereClause[];
  orderBy?: OrderByClause[];
  limit?: number;
  offset?: number;
}

export interface SelectClause {
  column: string;
  alias?: string;
  aggregation?: AggregationFunction;
  table?: string; // For joined tables
}

export interface JoinClause {
  type: JoinType;
  table: string;
  on: {
    left: string;
    right: string;
  };
}

export interface WhereClause {
  column: string;
  operator: WhereOperator;
  value: any;
  table?: string;
  logicalOperator?: LogicalOperator;
}

export interface OrderByClause {
  column: string;
  direction: SortDirection;
  table?: string;
}

export type AggregationFunction = 'COUNT' | 'SUM' | 'AVG' | 'MIN' | 'MAX';
export type JoinType = 'INNER' | 'LEFT' | 'RIGHT';
export type WhereOperator = '=' | '!=' | '>' | '<' | '>=' | '<=' | 'LIKE' | 'IN' | 'BETWEEN';
export type LogicalOperator = 'AND' | 'OR';
export type SortDirection = 'ASC' | 'DESC';

// Column information with formatting options
export interface ColumnInfo {
  name: string;
  displayName: string;
  type: string;
  nullable: boolean;
  sortable: boolean;
  filterable: boolean;
  aggregatable: boolean;
  format?: {
    type: string;
    locale: string;
  };
}
// Pagination information
export interface PaginationInfo {
  currentPage: number;
  pageSize: number;
  totalRows: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  offset: number;
}

// Query metadata
export interface QueryMetadata {
  executionTime: number;
  rowsReturned: number;
  totalCount: number;
  queryComplexity: string;
}

// Query execution result (what the ResultsTable receives)
export interface QueryResponse {
  data: Record<string, any>[];
  columns: ColumnInfo[];
  pagination: PaginationInfo;
  metadata: QueryMetadata;
}

export interface ResponseData {
  format: string;
  result: QueryResponse;
}
// Query execution result
export interface QueryResult {
  data: ResponseData;
  totalCount: number;
  executionTime: number;
  columns: ColumnInfo[];
}

// Schema types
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

// User permissions
export interface UserPermissions {
  tables: Record<string, TablePermission>;
  maxRowLimit: number;
  canExport: boolean;
  canSaveQueries: boolean;
}

export interface TablePermission {
  read: boolean;
  export: boolean;
  columns: Record<string, boolean>;
}