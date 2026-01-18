import React, { useState } from 'react';
import { QueryJSON } from '../../types/query';
import { SavedQueryCreateRequest, SavedQueryUpdateRequest } from '../../api/savedQueries';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Card } from '../ui/Card';

interface SavedQueryDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: SavedQueryCreateRequest | SavedQueryUpdateRequest) => Promise<void>;
  queryJson?: QueryJSON;
  initialData?: {
    name: string;
    description?: string;
  };
  mode: 'create' | 'edit';
  loading?: boolean;
}

export const SavedQueryDialog: React.FC<SavedQueryDialogProps> = ({
  isOpen,
  onClose,
  onSave,
  queryJson,
  initialData,
  mode,
  loading = false,
}) => {
  const [name, setName] = useState(initialData?.name || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!name.trim()) {
      newErrors.name = 'Query name is required';
    } else if (name.trim().length < 3) {
      newErrors.name = 'Query name must be at least 3 characters';
    } else if (name.trim().length > 100) {
      newErrors.name = 'Query name must be less than 100 characters';
    }
    
    if (description && description.length > 500) {
      newErrors.description = 'Description must be less than 500 characters';
    }
    
    if (mode === 'create' && !queryJson) {
      newErrors.query = 'No query to save';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    try {
      const data: SavedQueryCreateRequest | SavedQueryUpdateRequest = {
        name: name.trim(),
        description: description.trim() || undefined,
      };
      
      if (mode === 'create' && queryJson) {
        (data as SavedQueryCreateRequest).queryJson = queryJson;
      }
      
      await onSave(data);
      handleClose();
    } catch (error) {
      console.error('Failed to save query:', error);
    }
  };

  const handleClose = () => {
    setName(initialData?.name || '');
    setDescription(initialData?.description || '');
    setErrors({});
    onClose();
  };

  const getQuerySummary = () => {
    if (!queryJson) return 'No query selected';
    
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
    
    return parts.join(', ') || 'Empty query';
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-md bg-white">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">
              {mode === 'create' ? 'Save Query' : 'Edit Query'}
            </h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600"
            >
              ✕
            </Button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Query Summary (for create mode) */}
            {mode === 'create' && queryJson && (
              <div className="p-3 bg-gray-50 rounded-lg">
                <h3 className="text-sm font-medium text-gray-700 mb-1">Query Summary</h3>
                <p className="text-sm text-gray-600">{getQuerySummary()}</p>
              </div>
            )}

            {/* Name Field */}
            <div>
              <label htmlFor="query-name" className="block text-sm font-medium text-gray-700 mb-1">
                Query Name *
              </label>
              <Input
                id="query-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter a descriptive name for your query"
                className={errors.name ? 'border-red-500' : ''}
                disabled={loading}
              />
              {errors.name && (
                <p className="text-sm text-red-600 mt-1">{errors.name}</p>
              )}
            </div>

            {/* Description Field */}
            <div>
              <label htmlFor="query-description" className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                id="query-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Optional description of what this query does"
                rows={3}
                className={`w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  errors.description ? 'border-red-500' : ''
                }`}
                disabled={loading}
              />
              {errors.description && (
                <p className="text-sm text-red-600 mt-1">{errors.description}</p>
              )}
              <p className="text-xs text-gray-500 mt-1">
                {description.length}/500 characters
              </p>
            </div>

            {/* Error Messages */}
            {errors.query && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                <p className="text-sm text-red-600">{errors.query}</p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center justify-end space-x-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                loading={loading}
                disabled={loading}
              >
                {mode === 'create' ? 'Save Query' : 'Update Query'}
              </Button>
            </div>
          </form>
        </div>
      </Card>
    </div>
  );
};