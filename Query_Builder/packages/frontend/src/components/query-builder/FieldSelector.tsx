import React from 'react';
import { TableMetadata, SelectClause, UserPermissions, AggregationFunction } from '../../types/query';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';

interface FieldSelectorProps {
  table: TableMetadata;
  permissions: UserPermissions;
  selectedFields: SelectClause[];
  onFieldsChange: (fields: SelectClause[]) => void;
  className?: string;
}

export const FieldSelector: React.FC<FieldSelectorProps> = ({
  table,
  permissions,
  selectedFields,
  onFieldsChange,
  className = ''
}) => {
  // Get columns that the user has permission to access
  const availableColumns = table.columns.filter(col => 
    permissions.tables[table.name]?.columns[col.name] === true
  );

  // Get numeric columns for aggregation functions
  const numericColumns = availableColumns.filter(col => {
    const type = col.dataType.toLowerCase();
    return type.includes('int') || type.includes('numeric') || 
           type.includes('decimal') || type.includes('float') ||
           type.includes('double') || type.includes('real');
  });

  const addField = () => {
    const newField: SelectClause = {
      column: availableColumns[0]?.name || '',
    };
    onFieldsChange([...selectedFields, newField]);
  };

  const updateField = (index: number, updates: Partial<SelectClause>) => {
    const newFields = [...selectedFields];
    newFields[index] = { ...newFields[index], ...updates };
    onFieldsChange(newFields);
  };

  const removeField = (index: number) => {
    const newFields = selectedFields.filter((_, i) => i !== index);
    onFieldsChange(newFields);
  };

  const selectAllFields = () => {
    const allFields: SelectClause[] = availableColumns.map(col => ({
      column: col.name,
    }));
    onFieldsChange(allFields);
  };

  const clearFields = () => {
    onFieldsChange([]);
  };

  const isNumericColumn = (columnName: string): boolean => {
    const column = availableColumns.find(col => col.name === columnName);
    if (!column) return false;
    
    const type = column.dataType.toLowerCase();
    return type.includes('int') || type.includes('numeric') || 
           type.includes('decimal') || type.includes('float') ||
           type.includes('double') || type.includes('real');
  };

  return (
    <Card className={className}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium text-gray-900">Select Fields</h3>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={selectAllFields}
            disabled={!availableColumns.length}
          >
            Select All
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={clearFields}
            disabled={!selectedFields.length}
          >
            Clear
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={addField}
            disabled={!availableColumns.length}
          >
            Add Field
          </Button>
        </div>
      </div>

      {selectedFields.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <p>No fields selected. All available fields will be included in the query.</p>
          <p className="text-sm mt-1">Click "Add Field" to select specific fields.</p>
        </div>
      )}

      <div className="space-y-3">
        {selectedFields.map((field, index) => (
          <div key={index} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-md">
            {/* Column Selection */}
            <div className="flex-1">
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Column
              </label>
              <select
                value={field.column}
                onChange={(e) => updateField(index, { column: e.target.value })}
                className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {availableColumns.map(col => (
                  <option key={col.name} value={col.name}>
                    {col.displayName} ({col.dataType})
                  </option>
                ))}
              </select>
            </div>

            {/* Aggregation Function */}
            <div className="w-32">
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Aggregation
              </label>
              <select
                value={field.aggregation || ''}
                onChange={(e) => updateField(index, { 
                  aggregation: e.target.value ? e.target.value as AggregationFunction : undefined 
                })}
                className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                disabled={field.aggregation === 'COUNT' ? false : !isNumericColumn(field.column)}
              >
                <option value="">None</option>
                <option value="COUNT">COUNT</option>
                {isNumericColumn(field.column) && (
                  <>
                    <option value="SUM">SUM</option>
                    <option value="AVG">AVG</option>
                    <option value="MIN">MIN</option>
                    <option value="MAX">MAX</option>
                  </>
                )}
              </select>
            </div>

            {/* Alias */}
            <div className="w-32">
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Alias
              </label>
              <input
                type="text"
                value={field.alias || ''}
                onChange={(e) => updateField(index, { alias: e.target.value || undefined })}
                placeholder="Optional"
                className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Remove Button */}
            <div className="pt-5">
              <Button
                variant="outline"
                size="sm"
                onClick={() => removeField(index)}
                className="text-red-600 border-red-300 hover:bg-red-50"
              >
                Remove
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Field Information */}
      {availableColumns.length > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Available Columns:</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 text-sm">
            {availableColumns.map(col => (
              <div key={col.name} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                <span className="font-medium">{col.displayName}</span>
                <span className="text-gray-500 text-xs">{col.dataType}</span>
              </div>
            ))}
          </div>
          
          {numericColumns.length > 0 && (
            <div className="mt-3">
              <p className="text-xs text-gray-600">
                <span className="font-medium">Numeric columns</span> (support aggregation): {' '}
                {numericColumns.map(col => col.displayName).join(', ')}
              </p>
            </div>
          )}
        </div>
      )}
    </Card>
  );
};