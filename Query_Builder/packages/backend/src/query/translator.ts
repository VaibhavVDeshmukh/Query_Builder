// Prisma query translator - converts QueryJSON to Prisma operations

import { Prisma } from '../generated/client-client';
import { QueryJSON, SelectClause, JoinClause, WhereClause, OrderByClause, QueryResult, ColumnInfo } from './types';

export interface PrismaQueryOptions {
  select?: Record<string, any>;
  where?: Record<string, any>;
  orderBy?: Record<string, any>[];
  take?: number;
  skip?: number;
  include?: Record<string, any>;
}

export interface TranslationResult {
  model: string;
  options: PrismaQueryOptions;
  isAggregation: boolean;
  aggregationFields?: Record<string, any>;
}

export class PrismaQueryTranslator {
  private static readonly MODEL_MAPPING: Record<string, string> = {
    'customers': 'customer',
    'products': 'product',
    'categories': 'category',
    'orders': 'order',
    'order_items': 'orderItem',
    'payments': 'payment',
    'employees': 'employee',
    'suppliers': 'supplier'
  };

  private static readonly COLUMN_MAPPING: Record<string, Record<string, string>> = {
    'customers': {
      'first_name': 'firstName',
      'last_name': 'lastName',
      'zip_code': 'zipCode',
      'date_of_birth': 'dateOfBirth',
      'created_at': 'createdAt',
      'updated_at': 'updatedAt'
    },
    'products': {
      'category_id': 'categoryId',
      'stock_level': 'stockLevel',
      'is_active': 'isActive',
      'created_at': 'createdAt',
      'updated_at': 'updatedAt'
    },
    'categories': {
      'parent_id': 'parentId',
      'created_at': 'createdAt'
    },
    'orders': {
      'customer_id': 'customerId',
      'order_date': 'orderDate',
      'total_amount': 'totalAmount',
      'shipping_address': 'shippingAddress',
      'billing_address': 'billingAddress',
      'created_at': 'createdAt',
      'updated_at': 'updatedAt'
    },
    'order_items': {
      'order_id': 'orderId',
      'product_id': 'productId',
      'unit_price': 'unitPrice',
      'total_price': 'totalPrice'
    },
    'payments': {
      'order_id': 'orderId',
      'payment_method': 'paymentMethod',
      'transaction_id': 'transactionId',
      'payment_date': 'paymentDate'
    },
    'employees': {
      'first_name': 'firstName',
      'last_name': 'lastName',
      'hire_date': 'hireDate',
      'manager_id': 'managerId',
      'is_active': 'isActive',
      'created_at': 'createdAt',
      'updated_at': 'updatedAt'
    },
    'suppliers': {
      'contact_name': 'contactName',
      'zip_code': 'zipCode',
      'created_at': 'createdAt',
      'updated_at': 'updatedAt'
    }
  };

  /**
   * Translates QueryJSON to Prisma query options
   */
  static translateQuery(queryJson: QueryJSON): TranslationResult {
    const model = this.getModelName(queryJson.from);
    const isAggregation = this.hasAggregation(queryJson.select);

    if (isAggregation) {
      return this.translateAggregationQuery(queryJson, model);
    } else {
      return this.translateRegularQuery(queryJson, model);
    }
  }

  /**
   * Translates regular (non-aggregation) queries
   */
  private static translateRegularQuery(queryJson: QueryJSON, model: string): TranslationResult {
    const options: PrismaQueryOptions = {};

    // Handle JOIN clause (converted to include)
    // NOTE: Prisma doesn't allow both 'select' and 'include' at the same time
    // If there are joins, we use 'include' and specify select within each relation
    if (queryJson.joins && queryJson.joins.length > 0) {
      // Build select object with main table fields and included relations
      const selectWithIncludes = this.translateSelectWithJoins(queryJson.select, queryJson.from, queryJson.joins);
      
      // Separate main table select from includes
      options.select = selectWithIncludes.mainSelect;
      options.include = selectWithIncludes.includes;
    } else {
      // No joins - use simple select
      options.select = this.translateSelectClause(queryJson.select, queryJson.from);
    }

    // Handle WHERE clause
    if (queryJson.where && queryJson.where.length > 0) {
      options.where = this.translateWhereClause(queryJson.where, queryJson.from);
    }

    // Handle ORDER BY clause
    if (queryJson.orderBy && queryJson.orderBy.length > 0) {
      options.orderBy = this.translateOrderByClause(queryJson.orderBy, queryJson.from);
    }

    // Handle LIMIT and OFFSET
    if (queryJson.limit) {
      options.take = queryJson.limit;
    }
    if (queryJson.offset) {
      options.skip = queryJson.offset;
    }

    return {
      model,
      options,
      isAggregation: false
    };
  }

  /**
   * Translates aggregation queries
   */
  private static translateAggregationQuery(queryJson: QueryJSON, model: string): TranslationResult {
    const aggregationFields: Record<string, any> = {};

    // Process aggregation functions
    queryJson.select.forEach(selectClause => {
      if (selectClause.aggregation) {
        const fieldName = this.mapColumnName(selectClause.column, queryJson.from);
        const aggregationType = selectClause.aggregation.toLowerCase();
        
        if (aggregationType === 'count') {
          aggregationFields._count = true;
        } else {
          if (!aggregationFields._sum) aggregationFields._sum = {};
          if (!aggregationFields._avg) aggregationFields._avg = {};
          if (!aggregationFields._min) aggregationFields._min = {};
          if (!aggregationFields._max) aggregationFields._max = {};

          aggregationFields[`_${aggregationType}`][fieldName] = true;
        }
      }
    });

    const options: PrismaQueryOptions = {};

    // Handle WHERE clause for aggregation
    if (queryJson.where && queryJson.where.length > 0) {
      options.where = this.translateWhereClause(queryJson.where, queryJson.from);
    }

    return {
      model,
      options,
      isAggregation: true,
      aggregationFields
    };
  }

  /**
   * Translates SELECT clause to Prisma select object
   */
  private static translateSelectClause(selectClauses: SelectClause[], tableName: string): Record<string, any> {
    const select: Record<string, any> = {};

    selectClauses.forEach(clause => {
      if (!clause.aggregation) {
        const fieldName = this.mapColumnName(clause.column, tableName);
        select[fieldName] = true;
      }
    });

    return select;
  }

  /**
   * Translates SELECT with JOINs - separates main table fields from joined table fields
   */
  private static translateSelectWithJoins(
    selectClauses: SelectClause[], 
    mainTable: string, 
    joins: JoinClause[]
  ): { mainSelect: Record<string, any>; includes: Record<string, any> } {
    const mainSelect: Record<string, any> = {};
    const includes: Record<string, any> = {};

    // Initialize includes for each join
    joins.forEach(join => {
      const relationName = this.getRelationName(join.table);
      includes[relationName] = {
        select: {}
      };
    });

    // Distribute select clauses between main table and joined tables
    selectClauses.forEach(clause => {
      if (!clause.aggregation) {
        const tableName = clause.table || mainTable;
        const fieldName = this.mapColumnName(clause.column, tableName);

        if (tableName === mainTable) {
          // Main table field
          mainSelect[fieldName] = true;
        } else {
          // Joined table field
          const relationName = this.getRelationName(tableName);
          if (includes[relationName]) {
            includes[relationName].select[fieldName] = true;
          }
        }
      }
    });

    // If no fields selected from main table, select id by default
    if (Object.keys(mainSelect).length === 0) {
      mainSelect.id = true;
    }

    // If no fields selected from a joined table, select id by default
    Object.keys(includes).forEach(relationName => {
      if (Object.keys(includes[relationName].select).length === 0) {
        includes[relationName].select.id = true;
      }
    });

    return { mainSelect, includes };
  }

  /**
   * Translates JOIN clauses to Prisma include object (legacy method - kept for compatibility)
   */
  private static translateJoins(joins: JoinClause[]): Record<string, any> {
    const include: Record<string, any> = {};

    joins.forEach(join => {
      const relationName = this.getRelationName(join.table);
      include[relationName] = {
        select: { id: true } // Default to selecting id
      };
    });

    return include;
  }

  /**
   * Translates WHERE clause to Prisma where object
   */
  private static translateWhereClause(whereClauses: WhereClause[], tableName: string): Record<string, any> {
    const where: Record<string, any> = {};
    const andConditions: any[] = [];
    const orConditions: any[] = [];

    whereClauses.forEach((clause, index) => {
      const fieldName = this.mapColumnName(clause.column, tableName);
      const condition = this.translateWhereCondition(fieldName, clause);

      if (index === 0 || clause.logicalOperator === 'AND') {
        andConditions.push(condition);
      } else if (clause.logicalOperator === 'OR') {
        orConditions.push(condition);
      }
    });

    if (andConditions.length > 0 && orConditions.length > 0) {
      where.AND = [
        { AND: andConditions },
        { OR: orConditions }
      ];
    } else if (andConditions.length > 1) {
      where.AND = andConditions;
    } else if (orConditions.length > 1) {
      where.OR = orConditions;
    } else if (andConditions.length === 1) {
      Object.assign(where, andConditions[0]);
    } else if (orConditions.length === 1) {
      Object.assign(where, orConditions[0]);
    }

    return where;
  }

  /**
   * Translates individual WHERE condition
   */
  private static translateWhereCondition(fieldName: string, clause: WhereClause): Record<string, any> {
    const condition: Record<string, any> = {};

    switch (clause.operator) {
      case '=':
        condition[fieldName] = clause.value;
        break;
      case '!=':
        condition[fieldName] = { not: clause.value };
        break;
      case '>':
        condition[fieldName] = { gt: clause.value };
        break;
      case '>=':
        condition[fieldName] = { gte: clause.value };
        break;
      case '<':
        condition[fieldName] = { lt: clause.value };
        break;
      case '<=':
        condition[fieldName] = { lte: clause.value };
        break;
      case 'LIKE':
        condition[fieldName] = { contains: clause.value, mode: 'insensitive' };
        break;
      case 'IN':
        condition[fieldName] = { in: clause.value };
        break;
      case 'BETWEEN':
        if (typeof clause.value === 'object' && clause.value.min !== undefined && clause.value.max !== undefined) {
          condition[fieldName] = {
            gte: clause.value.min,
            lte: clause.value.max
          };
        }
        break;
    }

    return condition;
  }

  /**
   * Translates ORDER BY clause to Prisma orderBy array
   */
  private static translateOrderByClause(orderByClauses: OrderByClause[], tableName: string): Record<string, any>[] {
    return orderByClauses.map(clause => {
      const fieldName = this.mapColumnName(clause.column, tableName);
      return {
        [fieldName]: clause.direction.toLowerCase()
      };
    });
  }

  /**
   * Maps database table name to Prisma model name
   */
  private static getModelName(tableName: string): string {
    return this.MODEL_MAPPING[tableName] || tableName;
  }

  /**
   * Maps database column name to Prisma field name
   */
  private static mapColumnName(columnName: string, tableName: string): string {
    const tableMapping = this.COLUMN_MAPPING[tableName];
    if (tableMapping && tableMapping[columnName]) {
      return tableMapping[columnName];
    }
    return columnName;
  }

  /**
   * Gets relation name for joined table
   */
  private static getRelationName(tableName: string): string {
    // This is a simplified mapping - in a real implementation,
    // this would be derived from the schema metadata
    const relationMappings: Record<string, string> = {
      'customers': 'customer',
      'products': 'product',
      'categories': 'category',
      'orders': 'orders',
      'order_items': 'orderItems',
      'payments': 'payments',
      'employees': 'subordinates'
    };

    return relationMappings[tableName] || tableName;
  }

  /**
   * Checks if query contains aggregation functions
   */
  private static hasAggregation(selectClauses: SelectClause[]): boolean {
    return selectClauses.some(clause => clause.aggregation !== undefined);
  }

  /**
   * Formats Prisma result to QueryResult format
   */
  static formatResult(
    data: any[], 
    executionTime: number, 
    totalCount?: number
  ): QueryResult {
    const columns: ColumnInfo[] = [];
    
    if (data.length > 0) {
      const firstRow = data[0];
      Object.keys(firstRow).forEach(key => {
        const value = firstRow[key];
        let type = 'string';
        
        if (typeof value === 'number') {
          type = 'number';
        } else if (typeof value === 'boolean') {
          type = 'boolean';
        } else if (value instanceof Date) {
          type = 'datetime';
        } else if (value === null) {
          type = 'string'; // Default for null values
        }

        columns.push({
          name: key,
          type,
          nullable: value === null
        });
      });
    }

    return {
      data,
      totalCount: totalCount || data.length,
      executionTime,
      columns
    };
  }

  /**
   * Validates that the query can be translated to Prisma
   */
  static validateTranslatability(queryJson: QueryJSON): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Check if main table exists in mapping
    if (!this.MODEL_MAPPING[queryJson.from]) {
      errors.push(`Table '${queryJson.from}' is not supported`);
    }

    // Check if all referenced columns exist in mapping
    queryJson.select.forEach(selectClause => {
      const tableName = selectClause.table || queryJson.from;
      if (!this.isValidColumn(selectClause.column, tableName)) {
        errors.push(`Column '${selectClause.column}' in table '${tableName}' is not supported`);
      }
    });

    // Check joins
    if (queryJson.joins) {
      queryJson.joins.forEach(join => {
        if (!this.MODEL_MAPPING[join.table]) {
          errors.push(`Joined table '${join.table}' is not supported`);
        }
      });
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Checks if a column is valid for the given table
   */
  private static isValidColumn(columnName: string, tableName: string): boolean {
    // This is a simplified check - in a real implementation,
    // this would validate against the actual schema metadata
    const tableMapping = this.COLUMN_MAPPING[tableName];
    return tableMapping ? (columnName in tableMapping || this.isStandardColumn(columnName)) : true;
  }

  /**
   * Checks if a column is a standard column that exists in most tables
   */
  private static isStandardColumn(columnName: string): boolean {
    const standardColumns = ['id', 'name', 'email', 'phone', 'address', 'city', 'state', 'country'];
    return standardColumns.includes(columnName);
  }
}