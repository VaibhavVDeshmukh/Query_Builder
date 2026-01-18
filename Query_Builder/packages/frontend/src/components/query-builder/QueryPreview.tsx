import React, { useState } from 'react';
import { QueryJSON } from '../../types/query';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';

interface QueryPreviewProps {
  query: QueryJSON;
  className?: string;
}

export const QueryPreview: React.FC<QueryPreviewProps> = ({ query, className = '' }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const formatQuery = (query: QueryJSON): string => {
    return JSON.stringify(query, null, 2);
  };

  const getQuerySummary = (query: QueryJSON): string => {
    const parts = [];
    
    // SELECT
    if (query.select.length > 0) {
      const selectFields = query.select.map(s => {
        let field = s.column;
        if (s.aggregation) {
          field = `${s.aggregation}(${field})`;
        }
        if (s.alias) {
          field += ` as ${s.alias}`;
        }
        return field;
      }).join(', ');
      parts.push(`SELECT ${selectFields}`);
    }
    
    // FROM
    parts.push(`FROM ${query.from}`);
    
    // JOINS
    if (query.joins && query.joins.length > 0) {
      query.joins.forEach(join => {
        parts.push(`${join.type} JOIN ${join.table} ON ${join.on.left} = ${join.on.right}`);
      });
    }
    
    // WHERE
    if (query.where && query.where.length > 0) {
      const whereClause = query.where.map((w, index) => {
        let clause = `${w.column} ${w.operator} ${JSON.stringify(w.value)}`;
        if (index > 0 && w.logicalOperator) {
          clause = `${w.logicalOperator} ${clause}`;
        }
        return clause;
      }).join(' ');
      parts.push(`WHERE ${whereClause}`);
    }
    
    // GROUP BY
    if (query.groupBy && query.groupBy.length > 0) {
      parts.push(`GROUP BY ${query.groupBy.join(', ')}`);
    }
    
    // HAVING
    if (query.having && query.having.length > 0) {
      const havingClause = query.having.map((h, index) => {
        let clause = `${h.column} ${h.operator} ${JSON.stringify(h.value)}`;
        if (index > 0 && h.logicalOperator) {
          clause = `${h.logicalOperator} ${clause}`;
        }
        return clause;
      }).join(' ');
      parts.push(`HAVING ${havingClause}`);
    }
    
    // ORDER BY
    if (query.orderBy && query.orderBy.length > 0) {
      const orderClause = query.orderBy.map(o => `${o.column} ${o.direction}`).join(', ');
      parts.push(`ORDER BY ${orderClause}`);
    }
    
    // LIMIT
    if (query.limit !== undefined) {
      parts.push(`LIMIT ${query.limit}`);
    }
    
    // OFFSET
    if (query.offset !== undefined) {
      parts.push(`OFFSET ${query.offset}`);
    }
    
    return parts.join('\n');
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(formatQuery(query));
      // Could add a toast notification here
    } catch (err) {
      console.error('Failed to copy query to clipboard:', err);
    }
  };

  return (
    <Card className={`${className}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium text-gray-900">Query Preview</h3>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={copyToClipboard}
          >
            Copy JSON
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? 'Collapse' : 'Expand'}
          </Button>
        </div>
      </div>

      {/* SQL-like summary */}
      <div className="mb-4">
        <h4 className="text-sm font-medium text-gray-700 mb-2">SQL-like Summary:</h4>
        <pre className="bg-gray-50 p-3 rounded-md text-sm text-gray-800 overflow-x-auto">
          {getQuerySummary(query)}
        </pre>
      </div>

      {/* JSON representation */}
      {isExpanded && (
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-2">JSON Representation:</h4>
          <pre className="bg-gray-900 text-green-400 p-4 rounded-md text-sm overflow-x-auto max-h-96 overflow-y-auto">
            {formatQuery(query)}
          </pre>
        </div>
      )}

      {/* Query stats */}
      <div className="mt-4 pt-4 border-t border-gray-200">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <span className="text-gray-500">Tables:</span>
            <span className="ml-2 font-medium">
              {1 + (query.joins?.length || 0)}
            </span>
          </div>
          <div>
            <span className="text-gray-500">Fields:</span>
            <span className="ml-2 font-medium">
              {query.select.length}
            </span>
          </div>
          <div>
            <span className="text-gray-500">Filters:</span>
            <span className="ml-2 font-medium">
              {query.where?.length || 0}
            </span>
          </div>
          <div>
            <span className="text-gray-500">Limit:</span>
            <span className="ml-2 font-medium">
              {query.limit || 'None'}
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
};