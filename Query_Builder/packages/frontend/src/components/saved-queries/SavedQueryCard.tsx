import React from 'react';
import { QueryItem } from '../../api/savedQueries';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';

interface SavedQueryCardProps {
  query: QueryItem;
  onLoad: (query: QueryItem) => void;
  onEdit: (query: QueryItem) => void;
  onDelete: (query: QueryItem) => void;
  onViewHistory?: (query: QueryItem) => void;
  className?: string;
}

export const SavedQueryCard: React.FC<SavedQueryCardProps> = ({
  query,
  onLoad,
  onEdit,
  onDelete,
  onViewHistory,
  className = '',
}) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getQuerySummary = () => {
    const { queryJson } = query;
    const parts = [];
    
    if (queryJson.select?.length) {
      parts.push(`${queryJson.select.length} column${queryJson.select.length !== 1 ? 's' : ''}`);
    }
    
    if (queryJson.from) {
      parts.push(`from ${queryJson.from}`);
    }
    
    if (queryJson.joins?.length) {
      parts.push(`${queryJson.joins.length} join${queryJson.joins.length !== 1 ? 's' : ''}`);
    }
    
    if (queryJson.where?.length) {
      parts.push(`${queryJson.where.length} filter${queryJson.where.length !== 1 ? 's' : ''}`);
    }
    
    return parts.join(', ');
  };

  return (
    <Card className={`p-6 hover:shadow-md transition-shadow ${className}`}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-semibold text-gray-900 truncate">
            {query.name}
          </h3>
          {query.description && (
            <p className="text-sm text-gray-600 mt-1 line-clamp-2">
              {query.description}
            </p>
          )}
        </div>
        <div className="flex items-center space-x-2 ml-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onLoad(query)}
            className="whitespace-nowrap"
          >
            Load Query
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onEdit(query)}
          >
            Edit
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDelete(query)}
            className="text-red-600 hover:text-red-700 hover:bg-red-50"
          >
            Delete
          </Button>
        </div>
      </div>

      <div className="space-y-3">
        {/* Query Summary */}
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-1">Query Summary</h4>
          <p className="text-sm text-gray-600">
            {getQuerySummary() || 'No query details available'}
          </p>
        </div>

        {/* Query Details */}
        <div className="flex flex-wrap gap-2">
          {query.queryJson.from && (
            <Badge variant="secondary" className="text-xs">
              Table: {query.queryJson.from}
            </Badge>
          )}
          {query.queryJson.select?.some(s => s.aggregation) && (
            <Badge variant="secondary" className="text-xs">
              Has Aggregations
            </Badge>
          )}
          {query.queryJson.groupBy?.length && (
            <Badge variant="secondary" className="text-xs">
              Grouped
            </Badge>
          )}
          {query.queryJson.orderBy?.length && (
            <Badge variant="secondary" className="text-xs">
              Sorted
            </Badge>
          )}
        </div>

        {/* Metadata */}
        <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t border-gray-200">
          <div className="flex items-center space-x-4">
            <span>Created: {formatDate(query.createdAt)}</span>
            {query.updatedAt !== query.createdAt && (
              <span>Updated: {formatDate(query.updatedAt)}</span>
            )}
          </div>
          <div className="flex items-center space-x-2">
            {onViewHistory && (
              <Button
                variant="ghost"
                size="xs"
                onClick={() => onViewHistory(query)}
                className="text-xs"
              >
                History
              </Button>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
};