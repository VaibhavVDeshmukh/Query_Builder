import { QueryJSON, DatabaseSchema, UserPermissions } from '../types/query';

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  complexity: QueryComplexity;
}

export interface QueryComplexity {
  score: number; // 1-10 scale
  level: 'Low' | 'Medium' | 'High' | 'Very High';
  factors: string[];
  estimatedRows: number | null;
}

export const validateQuery = (
  query: QueryJSON,
  schema: DatabaseSchema,
  permissions: UserPermissions
): ValidationResult => {
  const errors: string[] = [];
  const warnings: string[] = [];
  const complexityFactors: string[] = [];
  let complexityScore = 1;

  // Basic validation
  if (!query.from) {
    errors.push('No table selected');
    return {
      isValid: false,
      errors,
      warnings,
      complexity: {
        score: 1,
        level: 'Low',
        factors: [],
        estimatedRows: null
      }
    };
  }

  // Check table permissions
  const tablePermission = permissions.tables[query.from];
  if (!tablePermission?.read) {
    errors.push(`No read permission for table: ${query.from}`);
  }

  // Find table metadata
  const table = schema.tables.find(t => t.name === query.from);
  if (!table) {
    errors.push(`Table not found in schema: ${query.from}`);
    return {
      isValid: false,
      errors,
      warnings,
      complexity: {
        score: 1,
        level: 'Low',
        factors: [],
        estimatedRows: null
      }
    };
  }

  // Validate selected fields
  if (query.select.length === 0) {
    warnings.push('No specific fields selected - all fields will be returned');
    complexityScore += 0.5;
    complexityFactors.push('Selecting all fields');
  } else {
    for (const selectClause of query.select) {
      if (selectClause.column === '*') continue;
      
      const column = table.columns.find(col => col.name === selectClause.column);
      if (!column) {
        errors.push(`Column not found: ${selectClause.column}`);
        continue;
      }

      // Check column permissions
      if (!tablePermission?.columns[selectClause.column]) {
        errors.push(`No permission for column: ${selectClause.column}`);
      }

      // Check aggregation validity
      if (selectClause.aggregation && selectClause.aggregation !== 'COUNT') {
        const dataType = column.dataType.toLowerCase();
        const isNumeric = dataType.includes('int') || dataType.includes('numeric') || 
                         dataType.includes('decimal') || dataType.includes('float') ||
                         dataType.includes('double') || dataType.includes('real');
        
        if (!isNumeric) {
          errors.push(`Aggregation ${selectClause.aggregation} not valid for non-numeric column: ${selectClause.column}`);
        }
      }

      if (selectClause.aggregation) {
        complexityScore += 0.3;
        complexityFactors.push(`Aggregation: ${selectClause.aggregation}`);
      }
    }
  }

  // Validate joins
  if (query.joins && query.joins.length > 0) {
    complexityScore += query.joins.length * 1.5;
    complexityFactors.push(`${query.joins.length} table join(s)`);

    for (const join of query.joins) {
      // Check join table permissions
      const joinTablePermission = permissions.tables[join.table];
      if (!joinTablePermission?.read) {
        errors.push(`No read permission for joined table: ${join.table}`);
      }

      // Validate join relationship exists
      const relationship = schema.relationships.find(rel => 
        (rel.fromTable === query.from && rel.toTable === join.table) ||
        (rel.toTable === query.from && rel.fromTable === join.table)
      );

      if (!relationship) {
        warnings.push(`No defined relationship found for join: ${query.from} -> ${join.table}`);
      }
    }

    if (query.joins.length > 3) {
      warnings.push('Complex multi-table join may impact performance');
    }
  }

  // Validate where clauses
  if (query.where && query.where.length > 0) {
    for (const whereClause of query.where) {
      const column = table.columns.find(col => col.name === whereClause.column);
      if (!column) {
        errors.push(`Where clause references unknown column: ${whereClause.column}`);
        continue;
      }

      // Check column permissions
      if (!tablePermission?.columns[whereClause.column]) {
        errors.push(`No permission for column in where clause: ${whereClause.column}`);
      }

      // Validate operator for data type
      const dataType = column.dataType.toLowerCase();
      if (whereClause.operator === 'LIKE' && !dataType.includes('char') && !dataType.includes('text')) {
        warnings.push(`LIKE operator may not work as expected on non-text column: ${whereClause.column}`);
      }

      if (['>', '<', '>=', '<=', 'BETWEEN'].includes(whereClause.operator)) {
        const isComparable = dataType.includes('int') || dataType.includes('numeric') || 
                           dataType.includes('decimal') || dataType.includes('float') ||
                           dataType.includes('date') || dataType.includes('time');
        if (!isComparable) {
          warnings.push(`Comparison operator ${whereClause.operator} may not work as expected on column: ${whereClause.column}`);
        }
      }
    }

    if (query.where.length > 5) {
      complexityScore += 0.5;
      complexityFactors.push('Complex filtering conditions');
    }
  } else {
    warnings.push('No filters applied - query will return all rows');
    complexityScore += 1;
    complexityFactors.push('No filtering (full table scan)');
  }

  // Validate group by
  if (query.groupBy && query.groupBy.length > 0) {
    complexityScore += 0.8;
    complexityFactors.push('GROUP BY clause');

    for (const groupColumn of query.groupBy) {
      const column = table.columns.find(col => col.name === groupColumn);
      if (!column) {
        errors.push(`Group by references unknown column: ${groupColumn}`);
      }
    }
  }

  // Validate having clauses
  if (query.having && query.having.length > 0) {
    complexityScore += 0.5;
    complexityFactors.push('HAVING clause');

    if (!query.groupBy || query.groupBy.length === 0) {
      errors.push('HAVING clause requires GROUP BY');
    }
  }

  // Validate order by
  if (query.orderBy && query.orderBy.length > 0) {
    for (const orderClause of query.orderBy) {
      const column = table.columns.find(col => col.name === orderClause.column);
      if (!column) {
        errors.push(`Order by references unknown column: ${orderClause.column}`);
      }
    }

    if (query.orderBy.length > 3) {
      complexityScore += 0.3;
      complexityFactors.push('Multiple sort columns');
    }
  }

  // Check limits
  if (!query.limit) {
    warnings.push('No row limit set - query may return large result set');
    complexityScore += 0.5;
    complexityFactors.push('No row limit');
  } else if (query.limit > permissions.maxRowLimit) {
    errors.push(`Limit exceeds maximum allowed: ${query.limit} > ${permissions.maxRowLimit}`);
  } else if (query.limit > 10000) {
    warnings.push('Large result set requested - may impact performance');
  }

  // Calculate complexity level
  let complexityLevel: QueryComplexity['level'];
  if (complexityScore <= 2) {
    complexityLevel = 'Low';
  } else if (complexityScore <= 4) {
    complexityLevel = 'Medium';
  } else if (complexityScore <= 7) {
    complexityLevel = 'High';
  } else {
    complexityLevel = 'Very High';
  }

  // Estimate result size (very rough)
  let estimatedRows: number | null = null;
  if (query.limit) {
    estimatedRows = Math.min(query.limit, 1000); // Conservative estimate
  } else if (query.where && query.where.length > 0) {
    estimatedRows = 500; // Filtered query estimate
  } else {
    estimatedRows = null; // Unknown for full table scans
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    complexity: {
      score: Math.round(complexityScore * 10) / 10,
      level: complexityLevel,
      factors: complexityFactors,
      estimatedRows
    }
  };
};