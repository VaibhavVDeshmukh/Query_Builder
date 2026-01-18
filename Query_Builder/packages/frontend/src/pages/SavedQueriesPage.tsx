import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  getSavedQueries,
  deleteSavedQuery,
  updateSavedQuery,
  QueryItem,
  SavedQueryUpdateRequest,
} from '../api/savedQueries';
import { SavedQueryCard } from '../components/saved-queries/SavedQueryCard';
import { SavedQueryDialog } from '../components/saved-queries/SavedQueryDialog';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { ErrorDisplay } from '../components/ui/ErrorDisplay';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { useNotifications } from '../hooks/useNotifications';
import { useNavigationContext } from '../contexts/AppContext';

export const SavedQueriesPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedQuery, setSelectedQuery] = useState<QueryItem | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [queryToDelete, setQueryToDelete] = useState<QueryItem | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const pageSize = 12;

  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { showSuccessNotification, showErrorNotification } = useNotifications();
  const { setNavigationContext } = useNavigationContext();

  // Set navigation context on mount
  React.useEffect(() => {
    setNavigationContext({ previousPage: 'saved-queries' });
  }, [setNavigationContext]);

  // Fetch saved queries
  const {
    data: savedQueriesData,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['savedQueries', searchTerm, currentPage, pageSize],
    queryFn: () =>
      getSavedQueries({
        search: searchTerm || undefined,
        limit: pageSize,
        offset: currentPage * pageSize,
      }),
    staleTime: 30 * 1000, // 30 seconds
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: deleteSavedQuery,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['savedQueries'] });
      showSuccessNotification('Query deleted successfully');
      setQueryToDelete(null);
    },
    onError: (error) => {
      console.error('Failed to delete query:', error);
      showErrorNotification('Failed to delete query');
    },
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: SavedQueryUpdateRequest }) =>
      updateSavedQuery(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['savedQueries'] });
      showSuccessNotification('Query updated successfully');
      setIsEditDialogOpen(false);
      setSelectedQuery(null);
    },
    onError: (error) => {
      console.error('Failed to update query:', error);
      showErrorNotification('Failed to update query');
    },
  });

  // Filter queries based on search term (client-side filtering for better UX)
  const filteredQueries = useMemo(() => {
    if (!savedQueriesData?.data) return [];
    
    if (!searchTerm.trim()) {
      return savedQueriesData.data;
    }
    
    const term = searchTerm.toLowerCase();
    return savedQueriesData.data.filter(
      (query) =>
        query.name.toLowerCase().includes(term) ||
        query.description?.toLowerCase().includes(term) ||
        query.queryJson.from?.toLowerCase().includes(term)
    );
  }, [savedQueriesData?.data, searchTerm]);

  const handleLoadQuery = (query: QueryItem) => {
    // Store the query in sessionStorage to be picked up by QueryBuilderPage
    sessionStorage.setItem('loadedQuery', JSON.stringify(query.queryJson));
    sessionStorage.setItem('loadedQueryName', query.name);
    
    // Navigate to query builder
    navigate('/query-builder');
    showSuccessNotification(`Loaded query: ${query.name}`);
  };

  const handleEditQuery = (query: QueryItem) => {
    setSelectedQuery(query);
    setIsEditDialogOpen(true);
  };

  const handleDeleteQuery = (query: QueryItem) => {
    setQueryToDelete(query);
  };

  const handleConfirmDelete = () => {
    if (queryToDelete) {
      deleteMutation.mutate(queryToDelete.id);
    }
  };

  const handleUpdateQuery = async (data: SavedQueryUpdateRequest) => {
    if (selectedQuery) {
      await updateMutation.mutateAsync({
        id: selectedQuery.id,
        data,
      });
    }
  };

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(0); // Reset to first page when searching
  };

  const totalPages = savedQueriesData ? Math.ceil(savedQueriesData.data.length / pageSize) : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Saved Queries</h1>
              <p className="mt-2 text-gray-600 text-sm sm:text-base">
                Manage and reuse your saved database queries
              </p>
            </div>
            <Button
              onClick={() => navigate('/query-builder')}
              size="lg"
              className="w-full sm:w-auto"
            >
              Create New Query
            </Button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="mb-6 sm:mb-8">
          <Card className="p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex-1">
                <label htmlFor="search-queries" className="sr-only">
                  Search queries
                </label>
                <Input
                  id="search-queries"
                  type="text"
                  placeholder="Search queries by name, description, or table..."
                  value={searchTerm}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="w-full"
                  aria-describedby="search-help"
                />
                <div id="search-help" className="sr-only">
                  Search through your saved queries by name, description, or table name
                </div>
              </div>
              <Button
                variant="outline"
                onClick={() => refetch()}
                disabled={isLoading}
                className="w-full sm:w-auto"
                aria-label="Refresh query list"
              >
                Refresh
              </Button>
            </div>
            
            {savedQueriesData && (
              <div className="mt-4 text-sm text-gray-600">
                {searchTerm ? (
                  <>
                    Found {filteredQueries.length} of {savedQueriesData.data.length} queries
                    {searchTerm && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleSearch('')}
                        className="ml-2 text-blue-600 hover:text-blue-700"
                        aria-label="Clear search"
                      >
                        Clear search
                      </Button>
                    )}
                  </>
                ) : (
                  `Showing ${savedQueriesData?.data?.length??0} of ${savedQueriesData?.data.length??0} queries`
                )}
              </div>
            )}
          </Card>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center py-12">
            <LoadingSpinner size="lg" />
            <span className="ml-3 text-gray-600">Loading saved queries...</span>
          </div>
        )}

        {/* Error State */}
        {error && (
          <ErrorDisplay
            title="Failed to Load Queries"
            message={error instanceof Error ? error.message : 'Unknown error occurred'}
          />
        )}

        {/* Empty State */}
        {!isLoading && !error && filteredQueries.length === 0 && (
          <Card className="p-12 text-center">
            <div className="max-w-md mx-auto">
              <div className="text-gray-400 mb-4">
                <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {searchTerm ? 'No queries found' : 'No saved queries yet'}
              </h3>
              <p className="text-gray-600 mb-6">
                {searchTerm
                  ? `No queries match "${searchTerm}". Try adjusting your search terms.`
                  : 'Start building queries and save them for future use.'
                }
              </p>
              <Button
                onClick={() => navigate('/query-builder')}
                size="lg"
              >
                Create Your First Query
              </Button>
            </div>
          </Card>
        )}

        {/* Queries Grid */}
        {!isLoading && !error && filteredQueries.length > 0 && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {filteredQueries.map((query) => (
                <SavedQueryCard
                  key={query.id}
                  query={query}
                  onLoad={handleLoadQuery}
                  onEdit={handleEditQuery}
                  onDelete={handleDeleteQuery}
                />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <Card className="p-4">
                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-600">
                    Page {currentPage + 1} of {totalPages}
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(currentPage - 1)}
                      disabled={currentPage === 0 || isLoading}
                    >
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(currentPage + 1)}
                      disabled={currentPage >= totalPages - 1 || isLoading}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              </Card>
            )}
          </>
        )}

        {/* Edit Dialog */}
        <SavedQueryDialog
          isOpen={isEditDialogOpen}
          onClose={() => {
            setIsEditDialogOpen(false);
            setSelectedQuery(null);
          }}
          onSave={handleUpdateQuery}
          initialData={
            selectedQuery
              ? {
                  name: selectedQuery.name,
                  description: selectedQuery.description,
                }
              : undefined
          }
          mode="edit"
          loading={updateMutation.isPending}
        />

        {/* Delete Confirmation Dialog */}
        <ConfirmDialog
          isOpen={!!queryToDelete}
          onClose={() => setQueryToDelete(null)}
          onConfirm={handleConfirmDelete}
          title="Delete Query"
          message={
            queryToDelete
              ? `Are you sure you want to delete "${queryToDelete.name}"? This action cannot be undone.`
              : ''
          }
          confirmText="Delete"
          confirmVariant="danger"
          loading={deleteMutation.isPending}
        />
      </div>
    </div>
  );
};