import React, { useState, useEffect, useMemo } from 'react';
import { QueryBuilder, RuleGroupType, Field, Operator } from 'react-querybuilder';
import 'react-querybuilder/dist/query-builder.css';
import { useQuery } from '@tanstack/react-query';
import { getMetadata } from '../../api/metadata';
import { QueryJSON} from '../../types/query';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { ErrorDisplay } from '../ui/ErrorDisplay';
import { QueryPreview } from './QueryPreview';
import { JoinBuilder } from './JoinBuilder';
import { FieldSelector } from './FieldSelector';

interface QueryBuilderComponentProps {
  initialQuery?: QueryJSON;
  onQueryChange: (query: QueryJSON) => void;
  className?: string;
}

export const QueryBuilderComponent: React.FC<QueryBuilderComponentProps> = ({
  initialQuery,
  onQueryChange,
  className = ''
}) => {
  const [selectedTable, setSelectedTable] = useState<string>('');
  const [query, setQuery] = useState<RuleGroupType>({
    combinator: 'and',
    rules: []
  });
  const [joins, setJoins] = useState<QueryJSON['joins']>([]);
  const [selectedFields, setSelectedFields] = useState<QueryJSON['select']>([]);
  const [orderBy, setOrderBy] = useState<QueryJSON['orderBy']>([]);
  const [limit, setLimit] = useState<number | undefined>();

  // Fetch metadata and permissions
  const { data: metadata, isLoading, error } = useQuery({
    queryKey: ['metadata'],
    queryFn: getMetadata,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Generate fields for react-querybuilder
  const fields = useMemo((): Field[] => {
    if (!metadata || !selectedTable) return [];

    const table = metadata.schema.tables.find(t => t.name === selectedTable);
    if (!table) return [];

    // Filter columns based on user permissions
    const tablePermissions = metadata.permissions.tables[selectedTable];
    const allowedColumns = table.columns.filter(col => {
      if (!tablePermissions || !tablePermissions.columns) {
        return true;
      }
      return tablePermissions.columns[col.name] === true;
    });

    return allowedColumns.map(col => ({
      name: col.name,
      label: col.displayName,
      datatype: mapDataTypeToQueryBuilder(col.dataType),
      inputType: getInputTypeForDataType(col.dataType),
    }));
  }, [metadata, selectedTable]);

  // Generate operators based on data types
  const operators = useMemo((): Operator[] => {
    const baseOperators: Operator[] = [
      { name: '=', label: 'equals' },
      { name: '!=', label: 'does not equal' },
    ];

    const numericOperators: Operator[] = [
      { name: '>', label: 'greater than' },
      { name: '<', label: 'less than' },
      { name: '>=', label: 'greater than or equal' },
      { name: '<=', label: 'less than or equal' },
    ];

    const textOperators: Operator[] = [
      { name: 'LIKE', label: 'contains' },
    ];

    const listOperators: Operator[] = [
      { name: 'IN', label: 'in' },
      { name: 'BETWEEN', label: 'between' },
    ];

    return [...baseOperators, ...numericOperators, ...textOperators, ...listOperators];
  }, []);

  // Custom operator selector that filters based on field data type
  const getOperatorsForField = (fieldName: string): Operator[] => {
    if (!metadata || !selectedTable) return operators;

    const table = metadata.schema.tables.find(t => t.name === selectedTable);
    if (!table) return operators;

    const column = table.columns.find(col => col.name === fieldName);
    if (!column) return operators;

    const dataType = column.dataType.toLowerCase();
    const baseOperators = [
      { name: '=', label: 'equals' },
      { name: '!=', label: 'does not equal' },
      { name: 'IN', label: 'in' },
    ];

    if (dataType.includes('int') || dataType.includes('numeric') || 
        dataType.includes('decimal') || dataType.includes('float') ||
        dataType.includes('double') || dataType.includes('real')) {
      return [
        ...baseOperators,
        { name: '>', label: 'greater than' },
        { name: '<', label: 'less than' },
        { name: '>=', label: 'greater than or equal' },
        { name: '<=', label: 'less than or equal' },
        { name: 'BETWEEN', label: 'between' },
      ];
    } else if (dataType.includes('date') || dataType.includes('time')) {
      return [
        ...baseOperators,
        { name: '>', label: 'after' },
        { name: '<', label: 'before' },
        { name: '>=', label: 'on or after' },
        { name: '<=', label: 'on or before' },
        { name: 'BETWEEN', label: 'between' },
      ];
    } else if (dataType.includes('bool')) {
      return [
        { name: '=', label: 'equals' },
        { name: '!=', label: 'does not equal' },
      ];
    } else {
      return [
        ...baseOperators,
        { name: 'LIKE', label: 'contains' },
      ];
    }
  };

  // Convert react-querybuilder query to our QueryJSON format
  const convertToQueryJSON = (): QueryJSON => {
    const queryJson: QueryJSON = {
      select: selectedFields.length > 0 ? selectedFields : [{ column: '*' }],
      from: selectedTable,
    };

    if (joins && joins.length > 0) {
      queryJson.joins = joins;
    }

    if (query.rules.length > 0) {
      queryJson.where = convertRulesToWhere(query);
    }

    if (orderBy && orderBy.length > 0) {
      queryJson.orderBy = orderBy;
    }

    if (limit !== undefined) {
      queryJson.limit = Math.min(limit, metadata?.permissions.maxRowLimit || 1000);
    }

    return queryJson;
  };

  // Convert react-querybuilder rules to WhereClause[]
  const convertRulesToWhere = (ruleGroup: RuleGroupType): QueryJSON['where'] => {
    const whereClause: QueryJSON['where'] = [];

    ruleGroup.rules.forEach((rule, index) => {
      if ('field' in rule) {
        whereClause.push({
          column: rule.field,
          operator: rule.operator as any,
          value: rule.value,
          logicalOperator: index === 0 ? undefined : (ruleGroup.combinator.toUpperCase() as 'AND' | 'OR')
        });
      }
    });

    return whereClause;
  };

  // Handle query builder changes
  const handleQueryBuilderChange = (newQuery: RuleGroupType) => {
    console.log('Query builder changed:', newQuery);
    setQuery(newQuery);
  };

  // Update parent component when query changes
  useEffect(() => {
    if (selectedTable) {
      const queryJson = convertToQueryJSON();
      onQueryChange(queryJson);
    }
  }, [selectedTable, query, joins, selectedFields, orderBy, limit]);

  // Initialize with initial query if provided
  useEffect(() => {
    if (initialQuery && metadata) {
      setSelectedTable(initialQuery.from);
      setJoins(initialQuery.joins || []);
      setSelectedFields(initialQuery.select || []);
      setOrderBy(initialQuery.orderBy || []);
      setLimit(initialQuery.limit);
      
      // Convert where clauses to react-querybuilder format
      if (initialQuery.where) {
        const rules = initialQuery.where.map(where => ({
          field: where.column,
          operator: where.operator,
          value: where.value,
        }));
        
        setQuery({
          combinator: 'and',
          rules
        });
      }
    }
  }, [initialQuery, metadata]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <ErrorDisplay 
        title="Failed to load metadata"
        message="Unable to load database schema and permissions. Please try again."
      />
    );
  }

  if (!metadata) {
    return null;
  }

  const availableTables =
    metadata?.schema?.tables?.filter(table => {
      const tablePermission = metadata?.permissions?.tables?.[table.name];
      return tablePermission === undefined || tablePermission?.read === true;
    }) ?? [];

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Table Selection */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Select Table</h3>
        <select
          value={selectedTable}
          onChange={(e) => setSelectedTable(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">Choose a table...</option>
          {availableTables.map(table => (
            <option key={table.name} value={table.name}>
              {table.displayName}
            </option>
          ))}
        </select>
      </div>

      {selectedTable && (
        <>
          {/* Field Selection */}
          <FieldSelector
            table={metadata.schema.tables.find(t => t.name === selectedTable)!}
            permissions={metadata.permissions}
            selectedFields={selectedFields}
            onFieldsChange={setSelectedFields}
          />

          {/* Join Builder */}
          <JoinBuilder
            selectedTable={selectedTable}
            schema={metadata.schema}
            permissions={metadata.permissions}
            joins={joins || []}
            onJoinsChange={setJoins}
          />

          {/* Query Builder - FIXED: Added onQueryChange handler */}
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Filters</h3>
            {fields.length === 0 ? (
              <p className="text-gray-500 text-sm">No fields available for filtering</p>
            ) : (
              <div className="query-builder-tailwind">
                <QueryBuilder
                  fields={fields}
                  operators={operators}
                  query={query}
                  onQueryChange={handleQueryBuilderChange}
                  getOperators={(field) => getOperatorsForField(field)}
                  controlClassnames={{
                    queryBuilder: 'space-y-2',
                    ruleGroup: 'border border-gray-200 rounded-md p-3 bg-gray-50',
                    rule: 'flex items-center space-x-2 p-2 bg-white rounded border',
                    combinators: 'px-2 py-1 border border-gray-300 rounded text-sm',
                    fields: 'px-2 py-1 border border-gray-300 rounded text-sm min-w-32',
                    operators: 'px-2 py-1 border border-gray-300 rounded text-sm',
                    value: 'px-2 py-1 border border-gray-300 rounded text-sm flex-1',
                    addRule: 'px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600',
                    addGroup: 'px-3 py-1 bg-green-500 text-white rounded text-sm hover:bg-green-600',
                    removeRule: 'px-2 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600',
                    removeGroup: 'px-2 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600',
                  }}
                />
              </div>
            )}
          </div>

          {/* Sorting and Limits */}
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Sorting & Limits</h3>
            
            {/* Order By */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Sort By
              </label>
              <div className="space-y-2">
                {orderBy?.map((order, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <select
                      value={order.column}
                      onChange={(e) => {
                        const newOrderBy = [...(orderBy || [])];
                        newOrderBy[index] = { ...order, column: e.target.value };
                        setOrderBy(newOrderBy);
                      }}
                      className="px-2 py-1 border border-gray-300 rounded text-sm"
                    >
                      {fields.map(field => (
                        <option key={field.name} value={field.name}>
                          {field.label}
                        </option>
                      ))}
                    </select>
                    <select
                      value={order.direction}
                      onChange={(e) => {
                        const newOrderBy = [...(orderBy || [])];
                        newOrderBy[index] = { ...order, direction: e.target.value as 'ASC' | 'DESC' };
                        setOrderBy(newOrderBy);
                      }}
                      className="px-2 py-1 border border-gray-300 rounded text-sm"
                    >
                      <option value="ASC">Ascending</option>
                      <option value="DESC">Descending</option>
                    </select>
                    <button
                      onClick={() => {
                        const newOrderBy = orderBy?.filter((_, i) => i !== index) || [];
                        setOrderBy(newOrderBy);
                      }}
                      className="px-2 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600"
                    >
                      Remove
                    </button>
                  </div>
                ))}
                <button
                  onClick={() => {
                    const newOrderBy = [...(orderBy || []), { column: fields[0]?.name || '', direction: 'ASC' as const }];
                    setOrderBy(newOrderBy);
                  }}
                  disabled={!fields.length}
                  className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 disabled:bg-gray-300"
                >
                  Add Sort
                </button>
              </div>
            </div>

            {/* Limit */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Row Limit (max: {metadata.permissions.maxRowLimit})
              </label>
              <input
                type="number"
                value={limit || ''}
                onChange={(e) => setLimit(e.target.value ? parseInt(e.target.value) : undefined)}
                min="1"
                max={metadata.permissions.maxRowLimit}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="No limit"
              />
            </div>
          </div>

          {/* Query Preview */}
          <QueryPreview query={convertToQueryJSON()} />
        </>
      )}
    </div>
  );
};

// Helper functions
function mapDataTypeToQueryBuilder(dataType: string): string {
  const type = dataType.toLowerCase();
  if (type.includes('int') || type.includes('numeric') || type.includes('decimal') || type.includes('float')) {
    return 'number';
  }
  if (type.includes('bool')) {
    return 'boolean';
  }
  if (type.includes('date') || type.includes('time')) {
    return 'date';
  }
  return 'text';
}

function getInputTypeForDataType(dataType: string): string {
  const type = dataType.toLowerCase();
  if (type.includes('int') || type.includes('numeric') || type.includes('decimal') || type.includes('float')) {
    return 'number';
  }
  if (type.includes('bool')) {
    return 'checkbox';
  }
  if (type.includes('date')) {
    return 'date';
  }
  if (type.includes('time')) {
    return 'datetime-local';
  }
  return 'text';
}