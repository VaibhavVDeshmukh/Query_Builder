// Query JSON types and interfaces for the Query Builder Platform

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

// Query validation result
export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
}

export interface ValidationError {
  field: string;
  message: string;
  code: string;
}

// Query execution context
export interface QueryContext {
  maxRowLimit: number;
  timeoutMs: number;
}

import { UserPermissions } from '../auth/rbac.service';

// Re-export for convenience
export { UserPermissions };

// Query execution result
export interface QueryResult {
  data: Record<string, any>[];
  totalCount: number;
  executionTime: number;
  columns: ColumnInfo[];
}

export interface ColumnInfo {
  name: string;
  type: string;
  nullable: boolean;
}