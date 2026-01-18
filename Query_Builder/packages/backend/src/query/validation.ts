// Zod validation schemas for Query JSON structure

import { z } from 'zod';
import {
  AggregationFunction,
  JoinType,
  WhereOperator,
  LogicalOperator,
  SortDirection,
  QueryJSON,
  ValidationResult,
  ValidationError
} from './types';

// Base validation schemas
const aggregationFunctionSchema = z.enum(['COUNT', 'SUM', 'AVG', 'MIN', 'MAX']);
const joinTypeSchema = z.enum(['INNER', 'LEFT', 'RIGHT']);
const whereOperatorSchema = z.enum(['=', '!=', '>', '<', '>=', '<=', 'LIKE', 'IN', 'BETWEEN']);
const logicalOperatorSchema = z.enum(['AND', 'OR']);
const sortDirectionSchema = z.enum(['ASC', 'DESC']);

// Column and table name validation
const identifierSchema = z.string()
  .min(1, 'Identifier cannot be empty')
  .max(63, 'Identifier too long')
  .regex(/^[a-zA-Z_][a-zA-Z0-9_]*$/, 'Invalid identifier format');

const tableQualifiedColumnSchema = z.string()
  .min(1, 'Column reference cannot be empty')
  .max(127, 'Column reference too long')
  .regex(/^([a-zA-Z_][a-zA-Z0-9_]*\.)?[a-zA-Z_][a-zA-Z0-9_]*$/, 'Invalid column reference format');

// Select clause validation
const selectClauseSchema = z.object({
  column: tableQualifiedColumnSchema,
  alias: z.string().optional(),
  aggregation: aggregationFunctionSchema.optional(),
  table: identifierSchema.optional()
}).refine(
  (data) => {
    // If aggregation is used, column should be valid for aggregation
    if (data.aggregation && ['SUM', 'AVG', 'MIN', 'MAX'].includes(data.aggregation)) {
      // This will be validated against actual column types in the service layer
      return true;
    }
    return true;
  },
  {
    message: 'Aggregation function not compatible with column type'
  }
);

// Join clause validation
const joinClauseSchema = z.object({
  type: joinTypeSchema,
  table: identifierSchema,
  on: z.object({
    left: tableQualifiedColumnSchema,
    right: tableQualifiedColumnSchema
  })
});

// Where clause validation
const whereClauseSchema = z.object({
  column: tableQualifiedColumnSchema,
  operator: whereOperatorSchema,
  value: z.union([
    z.string(),
    z.number(),
    z.boolean(),
    z.null(),
    z.array(z.union([z.string(), z.number()])), // For IN operator
    z.object({ // For BETWEEN operator
      min: z.union([z.string(), z.number()]),
      max: z.union([z.string(), z.number()])
    })
  ]),
  table: identifierSchema.optional(),
  logicalOperator: logicalOperatorSchema.optional()
}).refine(
  (data) => {
    // Validate value type based on operator
    if (data.operator === 'IN' && !Array.isArray(data.value)) {
      return false;
    }
    if (data.operator === 'BETWEEN' && (typeof data.value !== 'object' || Array.isArray(data.value))) {
      return false;
    }
    if (['=', '!=', '>', '<', '>=', '<=', 'LIKE'].includes(data.operator) && 
        (Array.isArray(data.value) || (typeof data.value === 'object' && data.value !== null))) {
      return false;
    }
    return true;
  },
  {
    message: 'Value type incompatible with operator'
  }
);

// Order by clause validation
const orderByClauseSchema = z.object({
  column: tableQualifiedColumnSchema,
  direction: sortDirectionSchema,
  table: identifierSchema.optional()
});

// Main QueryJSON validation schema
export const queryJSONSchema = z.object({
  select: z.array(selectClauseSchema)
    .min(1, 'At least one column must be selected')
    .max(50, 'Too many columns selected'),
  from: identifierSchema,
  joins: z.array(joinClauseSchema)
    .max(10, 'Too many joins')
    .optional(),
  where: z.array(whereClauseSchema)
    .max(20, 'Too many where conditions')
    .optional(),
  groupBy: z.array(tableQualifiedColumnSchema)
    .max(10, 'Too many group by columns')
    .optional(),
  having: z.array(whereClauseSchema)
    .max(10, 'Too many having conditions')
    .optional(),
  orderBy: z.array(orderByClauseSchema)
    .max(10, 'Too many order by columns')
    .optional(),
  limit: z.number()
    .int('Limit must be an integer')
    .min(1, 'Limit must be at least 1')
    .max(10000, 'Limit too large')
    .optional(),
  offset: z.number()
    .int('Offset must be an integer')
    .min(0, 'Offset cannot be negative')
    .optional()
}).refine(
  (data) => {
    // If groupBy is used, all non-aggregated select columns must be in groupBy
    if (data.groupBy && data.groupBy.length > 0) {
      const nonAggregatedColumns = data.select
        .filter(sel => !sel.aggregation)
        .map(sel => sel.column);
      
      return nonAggregatedColumns.every(col => data.groupBy!.includes(col));
    }
    return true;
  },
  {
    message: 'All non-aggregated columns in SELECT must be included in GROUP BY'
  }
).refine(
  (data) => {
    // HAVING can only be used with GROUP BY
    if (data.having && data.having.length > 0 && (!data.groupBy || data.groupBy.length === 0)) {
      return false;
    }
    return true;
  },
  {
    message: 'HAVING clause can only be used with GROUP BY'
  }
);

// Security validation schemas
export const securityValidationSchema = z.object({
  // Prevent SQL injection patterns
  noSqlKeywords: z.string().refine(
    (val) => {
      const sqlKeywords = [
        'DROP', 'DELETE', 'INSERT', 'UPDATE', 'CREATE', 'ALTER', 'TRUNCATE',
        'EXEC', 'EXECUTE', 'UNION', 'DECLARE', 'CAST', 'CONVERT', 'SUBSTRING',
        'CHAR', 'ASCII', 'WAITFOR', 'DELAY', 'SLEEP'
      ];
      const upperVal = val.toUpperCase();
      return !sqlKeywords.some(keyword => upperVal.includes(keyword));
    },
    {
      message: 'SQL keywords not allowed in query values'
    }
  ),
  
  // Prevent function calls
  noFunctionCalls: z.string().refine(
    (val) => !val.includes('(') || !val.includes(')'),
    {
      message: 'Function calls not allowed in query values'
    }
  ),
  
  // Prevent comment injection
  noComments: z.string().refine(
    (val) => !val.includes('--') && !val.includes('/*') && !val.includes('*/'),
    {
      message: 'Comments not allowed in query values'
    }
  )
});

// Validation service class
export class QueryValidator {
  /**
   * Validates a QueryJSON object against the schema
   */
  static validateQueryJSON(query: unknown): ValidationResult {
    try {
      queryJSONSchema.parse(query);
      return {
        isValid: true,
        errors: []
      };
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errors: ValidationError[] = error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
          code: err.code
        }));
        
        return {
          isValid: false,
          errors
        };
      }
      
      return {
        isValid: false,
        errors: [{
          field: 'unknown',
          message: 'Unknown validation error',
          code: 'unknown'
        }]
      };
    }
  }

  /**
   * Validates string values for security issues
   */
  static validateSecurityConstraints(value: string): ValidationResult {
    try {
      securityValidationSchema.shape.noSqlKeywords.parse(value);
      securityValidationSchema.shape.noFunctionCalls.parse(value);
      securityValidationSchema.shape.noComments.parse(value);
      
      return {
        isValid: true,
        errors: []
      };
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errors: ValidationError[] = error.errors.map(err => ({
          field: 'value',
          message: err.message,
          code: 'security_violation'
        }));
        
        return {
          isValid: false,
          errors
        };
      }
      
      return {
        isValid: false,
        errors: [{
          field: 'value',
          message: 'Security validation failed',
          code: 'security_violation'
        }]
      };
    }
  }

  /**
   * Validates all string values in a QueryJSON for security
   */
  static validateQuerySecurity(query: QueryJSON): ValidationResult {
    const errors: ValidationError[] = [];

    // Check all string values in where clauses
    if (query.where) {
      query.where.forEach((whereClause, index) => {
        if (typeof whereClause.value === 'string') {
          const result = this.validateSecurityConstraints(whereClause.value);
          if (!result.isValid) {
            errors.push(...result.errors.map(err => ({
              ...err,
              field: `where[${index}].value`
            })));
          }
        }
        
        if (Array.isArray(whereClause.value)) {
          whereClause.value.forEach((val, valIndex) => {
            if (typeof val === 'string') {
              const result = this.validateSecurityConstraints(val);
              if (!result.isValid) {
                errors.push(...result.errors.map(err => ({
                  ...err,
                  field: `where[${index}].value[${valIndex}]`
                })));
              }
            }
          });
        }
      });
    }

    // Check having clauses
    if (query.having) {
      query.having.forEach((havingClause, index) => {
        if (typeof havingClause.value === 'string') {
          const result = this.validateSecurityConstraints(havingClause.value);
          if (!result.isValid) {
            errors.push(...result.errors.map(err => ({
              ...err,
              field: `having[${index}].value`
            })));
          }
        }
      });
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Comprehensive validation combining schema and security checks
   */
  static validateQuery(query: unknown): ValidationResult {
    // First validate the schema
    const schemaResult = this.validateQueryJSON(query);
    if (!schemaResult.isValid) {
      return schemaResult;
    }

    // Then validate security constraints
    const securityResult = this.validateQuerySecurity(query as QueryJSON);
    
    return {
      isValid: schemaResult.isValid && securityResult.isValid,
      errors: [...schemaResult.errors, ...securityResult.errors]
    };
  }
}

