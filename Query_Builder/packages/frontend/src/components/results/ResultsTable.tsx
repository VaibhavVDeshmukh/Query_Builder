import React, { useMemo, useCallback } from 'react';
import { QueryResponse, ColumnInfo, OrderByClause } from '../../types/query';
import { Button } from '../ui/Button';
import { ChevronUpIcon, ChevronDownIcon, ArrowUpDownIcon } from 'lucide-react';

export interface ResultsTableProps {
  data: QueryResponse;
  loading?: boolean;
  onSort?: (orderBy: OrderByClause[]) => void;
  onExport?: (format: 'csv' | 'xlsx') => void;
  currentSort?: OrderByClause[];
  className?: string;
  exportLoading?: boolean;
}

interface CellRendererProps {
  value: any;
  column: ColumnInfo;
}

const CellRenderer: React.FC<CellRendererProps> = ({ value, column }) => {
  // Handle null/undefined values
  if (value === null || value === undefined) {
    return <span className="text-gray-400 italic">null</span>;
  }

  // Data type-specific rendering
  switch (column.type.toLowerCase()) {
    case 'boolean':
      return (
        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
          value ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
        }`}>
          {value ? 'true' : 'false'}
        </span>
      );

    case 'date':
    case 'datetime':
    case 'timestamp':
      try {
        const date = new Date(value);
        return (
          <span className="text-gray-900">
            {date.toLocaleDateString()} {date.toLocaleTimeString()}
          </span>
        );
      } catch {
        return <span className="text-gray-900">{String(value)}</span>;
      }

    case 'int':
    case 'integer':
    case 'bigint':
    case 'smallint':
    case 'decimal':
    case 'numeric':
    case 'float':
    case 'double':
    case 'real':
      return (
        <span className="text-gray-900 font-mono text-right block">
          {typeof value === 'number' ? value.toLocaleString() : String(value)}
        </span>
      );

    case 'text':
    case 'varchar':
    case 'char':
    case 'string':
    default:
      const stringValue = String(value);
      // Truncate long text values
      const maxLength = 100;
      const displayValue = stringValue.length > maxLength 
        ? `${stringValue.substring(0, maxLength)}...` 
        : stringValue;
      
      return (
        <span 
          className="text-gray-900" 
          title={stringValue.length > maxLength ? stringValue : undefined}
        >
          {displayValue}
        </span>
      );
  }
};

interface HeaderCellProps {
  column: ColumnInfo;
  currentSort?: OrderByClause[];
  onSort?: (column: string) => void;
}

const HeaderCell: React.FC<HeaderCellProps> = ({ column, currentSort, onSort }) => {
  const sortDirection = useMemo(() => {
    const sortClause = currentSort?.find(sort => sort.column === column.name);
    return sortClause?.direction;
  }, [currentSort, column.name]);

  const handleSort = useCallback(() => {
    if (onSort) {
      onSort(column.name);
    }
  }, [onSort, column.name]);

  const handleKeyDown = useCallback((event: React.KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleSort();
    }
  }, [handleSort]);

  return (
    <th 
      className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider bg-gray-50 border-b border-gray-200"
      role="columnheader"
      aria-sort={
        sortDirection === 'ASC' ? 'ascending' :
        sortDirection === 'DESC' ? 'descending' :
        onSort ? 'none' : undefined
      }
    >
      <div className="flex items-center justify-between group">
        <div className="flex flex-col min-w-0 flex-1">
          <span className="font-medium truncate">{column.name}</span>
          <span className="text-gray-400 normal-case truncate">({column.type})</span>
        </div>
        
        {onSort && (
          <button
            onClick={handleSort}
            onKeyDown={handleKeyDown}
            className="ml-2 p-1 rounded hover:bg-gray-200 opacity-0 group-hover:opacity-100 transition-opacity focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            title={`Sort by ${column.name}`}
            aria-label={`Sort by ${column.name} ${
              sortDirection === 'ASC' ? 'descending' :
              sortDirection === 'DESC' ? 'unsorted' :
              'ascending'
            }`}
            type="button"
          >
            {sortDirection === 'ASC' ? (
              <ChevronUpIcon className="w-4 h-4 text-blue-600" aria-hidden="true" />
            ) : sortDirection === 'DESC' ? (
              <ChevronDownIcon className="w-4 h-4 text-blue-600" aria-hidden="true" />
            ) : (
              <ArrowUpDownIcon className="w-4 h-4 text-gray-400" aria-hidden="true" />
            )}
          </button>
        )}
      </div>
    </th>
  );
};

export const ResultsTable: React.FC<ResultsTableProps> = ({
  data,
  loading = false,
  onSort,
  onExport,
  currentSort = [],
  className = '',
  exportLoading = false,
}) => {
  // Helper to get total count from different possible locations
  const getTotalCount = useCallback(() => {
    return data?.metadata?.totalCount || 
           data?.pagination?.totalRows || 
           data?.data?.length || 
           0;
  }, [data]);

  // Helper to get execution time
  const getExecutionTime = useCallback(() => {
    return data?.metadata?.executionTime || 0;
  }, [data]);

  const handleColumnSort = useCallback((columnName: string) => {
    if (!onSort) return;

    const existingSort = currentSort.find(sort => sort.column === columnName);
    let newSort: OrderByClause[];

    if (!existingSort) {
      // Add new sort column (ASC by default)
      newSort = [...currentSort, { column: columnName, direction: 'ASC' }];
    } else if (existingSort.direction === 'ASC') {
      // Change to DESC
      newSort = currentSort.map(sort =>
        sort.column === columnName ? { ...sort, direction: 'DESC' as const } : sort
      );
    } else {
      // Remove sort
      newSort = currentSort.filter(sort => sort.column !== columnName);
    }

    onSort(newSort);
  }, [currentSort, onSort]);

  if (loading) {
    return (
      <div className={`bg-white rounded-lg shadow ${className}`}>
        <div className="p-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading results...</p>
        </div>
      </div>
    );
  }

  if (!data || !data.data || data.data.length === 0) {
    return (
      <div className={`bg-white rounded-lg shadow ${className}`}>
        <div className="p-8 text-center">
          <p className="text-gray-500 text-lg">No results found</p>
          <p className="text-gray-400 text-sm mt-2">Try adjusting your query filters</p>
        </div>
      </div>
    );
  }

  const totalCount = getTotalCount();
  const executionTime = getExecutionTime();

  return (
    <div className={`bg-white rounded-lg shadow overflow-hidden ${className}`}>
      {/* Header with export buttons and stats */}
      <div className="px-4 sm:px-6 py-4 border-b border-gray-200 bg-gray-50">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h3 className="text-lg font-medium text-gray-900">Query Results</h3>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gray-600 mt-1">
              <span>Rows: {totalCount.toLocaleString()}</span>
              <span>Execution Time: {executionTime}ms</span>
              <span>Columns: {data.columns?.length || 0}</span>
            </div>
          </div>
          
          {onExport && (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onExport('csv')}
                disabled={exportLoading}
                loading={exportLoading}
                className="w-full sm:w-auto"
                aria-label="Export results as CSV"
              >
                {exportLoading ? 'Exporting...' : 'Export CSV'}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onExport('xlsx')}
                disabled={exportLoading}
                loading={exportLoading}
                className="w-full sm:w-auto"
                aria-label="Export results as Excel"
              >
                {exportLoading ? 'Exporting...' : 'Export Excel'}
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Regular scrollable table */}
      <div className="relative">
        <div className="overflow-auto" style={{ maxHeight: '500px' }}>
          <table className="min-w-full divide-y divide-gray-200" role="table">
            <thead className="bg-gray-50 sticky top-0 z-10" role="rowgroup">
              <tr role="row">
                {data.columns.map((column) => (
                  <HeaderCell
                    key={column.name}
                    column={column}
                    currentSort={currentSort}
                    onSort={onSort ? handleColumnSort : undefined}
                  />
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200" role="rowgroup">
              {data.data.map((row, index) => {
                const isEven = index % 2 === 0;
                return (
                  <tr 
                    key={index}
                    className={`${isEven ? 'bg-white' : 'bg-gray-50'} hover:bg-blue-50 transition-colors`}
                    role="row"
                    aria-rowindex={index + 2}
                  >
                    {data.columns.map((column, columnIndex) => (
                      <td
                        key={column.name}
                        className="px-4 py-3 whitespace-nowrap text-sm"
                        role="gridcell"
                        aria-describedby={`column-${columnIndex}-header`}
                      >
                        <CellRenderer value={row[column.name]} column={column} />
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        
        {/* Footer with pagination info */}
        <div className="px-4 sm:px-6 py-3 border-t border-gray-200 bg-gray-50">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-sm text-gray-600">
            <span>
              Displaying {data.data.length.toLocaleString()} of {totalCount.toLocaleString()} rows
            </span>
            {data.data.length < totalCount && (
              <span className="text-blue-600">
                Use pagination controls to load more results
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};