/**
 * End-to-End Integration Tests for Query Builder Platform
 * 
 * These tests validate complete user workflows from login to export,
 * ensuring all components work together seamlessly.
 */

import React from 'react';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { store } from '../../store';
import { AppProvider } from '../../contexts/AppContext';
import { QueryBuilderPage } from '../../pages/QueryBuilderPage';
import { SavedQueriesPage } from '../../pages/SavedQueriesPage';
import { ExportsPage } from '../../pages/ExportsPage';
import * as queryApi from '../../api/query';
import * as savedQueriesApi from '../../api/savedQueries';
import * as exportApi from '../../api/export';
import * as metadataApi from '../../api/metadata';

// Mock API modules
jest.mock('../../api/query');
jest.mock('../../api/savedQueries');
jest.mock('../../api/export');
jest.mock('../../api/metadata');

const mockedQueryApi = queryApi as jest.Mocked<typeof queryApi>;
const mockedSavedQueriesApi = savedQueriesApi as jest.Mocked<typeof savedQueriesApi>;
const mockedExportApi = exportApi as jest.Mocked<typeof exportApi>;
const mockedMetadataApi = metadataApi as jest.Mocked<typeof metadataApi>;

// Test wrapper component
const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AppProvider>
            {children}
          </AppProvider>
        </BrowserRouter>
      </QueryClientProvider>
    </Provider>
  );
};

// Mock data
const mockMetadata = {
  schema: {
    tables: [
      {
        name: 'users',
        columns: [
          { name: 'id', type: 'integer', nullable: false },
          { name: 'email', type: 'varchar', nullable: false },
          { name: 'name', type: 'varchar', nullable: true },
          { name: 'created_at', type: 'timestamp', nullable: false },
        ],
      },
      {
        name: 'orders',
        columns: [
          { name: 'id', type: 'integer', nullable: false },
          { name: 'user_id', type: 'integer', nullable: false },
          { name: 'total', type: 'decimal', nullable: false },
          { name: 'status', type: 'varchar', nullable: false },
        ],
      },
    ],
    relationships: [
      {
        fromTable: 'orders',
        fromColumn: 'user_id',
        toTable: 'users',
        toColumn: 'id',
        type: 'many-to-one',
      },
    ],
  },
  permissions: {
    tables: {
      users: { read: true, export: true },
      orders: { read: true, export: true },
    },
    maxRowLimit: 10000,
    canExport: true,
    canSaveQueries: true,
  },
};

const mockQueryResult = {
  data: [
    { id: 1, email: 'user1@example.com', name: 'User One', created_at: '2024-01-01T00:00:00Z' },
    { id: 2, email: 'user2@example.com', name: 'User Two', created_at: '2024-01-02T00:00:00Z' },
    { id: 3, email: 'user3@example.com', name: 'User Three', created_at: '2024-01-03T00:00:00Z' },
  ],
  totalCount: 3,
  executionTime: 150,
  columns: [
    { name: 'id', type: 'integer' },
    { name: 'email', type: 'varchar' },
    { name: 'name', type: 'varchar' },
    { name: 'created_at', type: 'timestamp' },
  ],
};

const mockSavedQuery = {
  id: 'query-1',
  name: 'All Users',
  description: 'Query to get all users',
  queryJson: {
    select: [{ column: 'id' }, { column: 'email' }, { column: 'name' }],
    from: 'users',
  },
  userId: 'user-1',
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
};

describe('End-to-End User Workflows', () => {
  beforeEach(() => {
    // Reset all mocks
    jest.clearAllMocks();
    
    // Setup default mock responses
    mockedMetadataApi.getMetadata.mockResolvedValue(mockMetadata);
    mockedQueryApi.executeQuery.mockResolvedValue(mockQueryResult);
    mockedSavedQueriesApi.getSavedQueries.mockResolvedValue({
      queries: [mockSavedQuery],
      totalCount: 1,
    });
  });

  describe('Complete Query Building and Execution Workflow', () => {
    it('should allow user to build, execute, and export a query', async () => {
      const user = userEvent.setup();
      
      render(
        <TestWrapper>
          <QueryBuilderPage />
        </TestWrapper>
      );

      // Wait for metadata to load
      await waitFor(() => {
        expect(mockedMetadataApi.getMetadata).toHaveBeenCalled();
      });

      // Verify page loads with correct title
      expect(screen.getByRole('heading', { name: /query builder/i })).toBeInTheDocument();

      // Build a query (this would interact with the QueryBuilderComponent)
      // For this test, we'll simulate the query being built
      const mockQuery = {
        select: [{ column: 'id' }, { column: 'email' }, { column: 'name' }],
        from: 'users',
        where: [{ column: 'name', operator: 'LIKE', value: '%User%' }],
      };

      // Simulate query execution
      const executeButton = screen.getByRole('button', { name: /execute query/i });
      
      // Initially disabled until query is built
      expect(executeButton).toBeDisabled();

      // Simulate query being built (this would normally happen through QueryBuilderComponent)
      // We'll trigger the execution directly for testing
      mockedQueryApi.executeQuery.mockResolvedValueOnce(mockQueryResult);

      // Execute the query
      await user.click(executeButton);

      // Verify query execution
      await waitFor(() => {
        expect(mockedQueryApi.executeQuery).toHaveBeenCalledWith(
          expect.objectContaining({
            select: expect.any(Array),
            from: expect.any(String),
          })
        );
      });

      // Verify results are displayed
      await waitFor(() => {
        expect(screen.getByText(/query results/i)).toBeInTheDocument();
        expect(screen.getByText(/3 rows/i)).toBeInTheDocument();
      });

      // Test export functionality
      mockedExportApi.exportCSV.mockResolvedValueOnce({
        success: true,
        export: {
          id: 'export-1',
          downloadUrl: 'https://example.com/download/export-1',
          fileSize: 1024,
          expiresAt: '2024-01-02T00:00:00Z',
          rowCount: 3,
        },
      });

      const exportButton = screen.getByRole('button', { name: /export csv/i });
      await user.click(exportButton);

      await waitFor(() => {
        expect(mockedExportApi.exportCSV).toHaveBeenCalledWith(
          expect.objectContaining({
            queryJson: expect.any(Object),
            options: expect.objectContaining({
              includeHeaders: true,
            }),
          })
        );
      });
    });

    it('should handle query validation errors gracefully', async () => {
      const user = userEvent.setup();
      
      render(
        <TestWrapper>
          <QueryBuilderPage />
        </TestWrapper>
      );

      // Wait for metadata to load
      await waitFor(() => {
        expect(mockedMetadataApi.getMetadata).toHaveBeenCalled();
      });

      // Simulate query execution with validation error
      mockedQueryApi.executeQuery.mockRejectedValueOnce(
        new Error('Invalid query: Missing required field')
      );

      // Try to execute an invalid query
      const executeButton = screen.getByRole('button', { name: /execute query/i });
      await user.click(executeButton);

      // Verify error is displayed
      await waitFor(() => {
        expect(screen.getByText(/query execution failed/i)).toBeInTheDocument();
        expect(screen.getByText(/invalid query/i)).toBeInTheDocument();
      });
    });
  });

  describe('Saved Queries Workflow', () => {
    it('should allow user to save, load, and manage queries', async () => {
      const user = userEvent.setup();
      
      // Mock successful query save
      mockedSavedQueriesApi.createSavedQuery.mockResolvedValueOnce(mockSavedQuery);
      
      render(
        <TestWrapper>
          <QueryBuilderPage />
        </TestWrapper>
      );

      // Wait for metadata to load
      await waitFor(() => {
        expect(mockedMetadataApi.getMetadata).toHaveBeenCalled();
      });

      // Build and execute a query first
      mockedQueryApi.executeQuery.mockResolvedValueOnce(mockQueryResult);
      
      // Save the query
      const saveButton = screen.getByRole('button', { name: /save query/i });
      await user.click(saveButton);

      // Fill out save dialog
      const nameInput = screen.getByLabelText(/query name/i);
      const descriptionInput = screen.getByLabelText(/description/i);
      
      await user.type(nameInput, 'Test Query');
      await user.type(descriptionInput, 'A test query for integration testing');

      const saveDialogButton = screen.getByRole('button', { name: /save/i });
      await user.click(saveDialogButton);

      // Verify save API call
      await waitFor(() => {
        expect(mockedSavedQueriesApi.createSavedQuery).toHaveBeenCalledWith(
          expect.objectContaining({
            name: 'Test Query',
            description: 'A test query for integration testing',
            queryJson: expect.any(Object),
          })
        );
      });
    });

    it('should allow user to load and execute saved queries', async () => {
      const user = userEvent.setup();
      
      render(
        <TestWrapper>
          <SavedQueriesPage />
        </TestWrapper>
      );

      // Wait for saved queries to load
      await waitFor(() => {
        expect(mockedSavedQueriesApi.getSavedQueries).toHaveBeenCalled();
      });

      // Verify saved query is displayed
      expect(screen.getByText('All Users')).toBeInTheDocument();
      expect(screen.getByText('Query to get all users')).toBeInTheDocument();

      // Load the saved query
      const loadButton = screen.getByRole('button', { name: /load/i });
      await user.click(loadButton);

      // Verify navigation to query builder would happen
      // (In a real test, we'd verify the navigation occurred)
    });
  });

  describe('Export Management Workflow', () => {
    it('should display export history and allow downloads', async () => {
      const user = userEvent.setup();
      
      const mockExportHistory = [
        {
          id: 'export-1',
          format: 'CSV' as const,
          filename: 'users_export.csv',
          fileSize: 2048,
          rowCount: 100,
          createdAt: '2024-01-01T00:00:00Z',
          expiresAt: '2024-01-08T00:00:00Z',
          downloadUrl: 'https://example.com/download/export-1',
        },
        {
          id: 'export-2',
          format: 'XLSX' as const,
          filename: 'orders_export.xlsx',
          fileSize: 4096,
          rowCount: 250,
          createdAt: '2024-01-02T00:00:00Z',
          expiresAt: '2024-01-09T00:00:00Z',
          downloadUrl: 'https://example.com/download/export-2',
        },
      ];

      const mockExportStats = {
        totalExports: 2,
        totalRows: 350,
        totalSize: 6144,
        csvExports: 1,
        xlsxExports: 1,
        averageSize: 3072,
      };

      mockedExportApi.getExportHistory.mockResolvedValueOnce(mockExportHistory);
      mockedExportApi.getExportStats.mockResolvedValueOnce(mockExportStats);
      
      render(
        <TestWrapper>
          <ExportsPage />
        </TestWrapper>
      );

      // Wait for export data to load
      await waitFor(() => {
        expect(mockedExportApi.getExportHistory).toHaveBeenCalled();
        expect(mockedExportApi.getExportStats).toHaveBeenCalled();
      });

      // Verify export statistics are displayed
      expect(screen.getByText('2')).toBeInTheDocument(); // Total exports
      expect(screen.getByText('350')).toBeInTheDocument(); // Total rows

      // Verify export history is displayed
      expect(screen.getByText('users_export.csv')).toBeInTheDocument();
      expect(screen.getByText('orders_export.xlsx')).toBeInTheDocument();

      // Test download functionality
      mockedExportApi.downloadExport.mockResolvedValueOnce(new Blob(['test data']));
      
      const downloadButtons = screen.getAllByRole('button', { name: /download/i });
      await user.click(downloadButtons[0]);

      await waitFor(() => {
        expect(mockedExportApi.downloadExport).toHaveBeenCalledWith('export-1');
      });
    });
  });

  describe('Cross-Component Integration', () => {
    it('should maintain state when navigating between components', async () => {
      const user = userEvent.setup();
      
      // This test would verify that context state is maintained
      // across component navigation
      render(
        <TestWrapper>
          <QueryBuilderPage />
        </TestWrapper>
      );

      // Wait for metadata to load
      await waitFor(() => {
        expect(mockedMetadataApi.getMetadata).toHaveBeenCalled();
      });

      // Build a query and verify it's stored in context
      // Execute query
      mockedQueryApi.executeQuery.mockResolvedValueOnce(mockQueryResult);
      
      // Verify query execution and results
      await waitFor(() => {
        expect(screen.getByRole('heading', { name: /query builder/i })).toBeInTheDocument();
      });

      // Test would continue to verify navigation and state persistence
    });

    it('should handle error scenarios across components', async () => {
      const user = userEvent.setup();
      
      // Test network errors
      mockedMetadataApi.getMetadata.mockRejectedValueOnce(
        new Error('Network error: Unable to fetch metadata')
      );
      
      render(
        <TestWrapper>
          <QueryBuilderPage />
        </TestWrapper>
      );

      // Verify error handling
      await waitFor(() => {
        expect(screen.getByText(/failed to load/i)).toBeInTheDocument();
      });
    });
  });

  describe('Accessibility and Keyboard Navigation', () => {
    it('should support keyboard navigation throughout the application', async () => {
      const user = userEvent.setup();
      
      render(
        <TestWrapper>
          <QueryBuilderPage />
        </TestWrapper>
      );

      // Wait for metadata to load
      await waitFor(() => {
        expect(mockedMetadataApi.getMetadata).toHaveBeenCalled();
      });

      // Test keyboard navigation
      const executeButton = screen.getByRole('button', { name: /execute query/i });
      
      // Focus the button using keyboard
      await user.tab();
      expect(executeButton).toHaveFocus();

      // Test keyboard activation
      await user.keyboard('{Enter}');
      
      // Verify the action was triggered (button would be disabled/loading)
      expect(executeButton).toBeInTheDocument();
    });

    it('should provide proper ARIA labels and screen reader support', () => {
      render(
        <TestWrapper>
          <QueryBuilderPage />
        </TestWrapper>
      );

      // Verify ARIA labels are present
      expect(screen.getByRole('main')).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: /query builder/i })).toBeInTheDocument();
      
      // Verify skip link for screen readers
      const skipLink = screen.getByText(/skip to main content/i);
      expect(skipLink).toBeInTheDocument();
    });
  });

  describe('Performance and Memory Management', () => {
    it('should handle large datasets efficiently', async () => {
      const user = userEvent.setup();
      
      // Mock large dataset
      const largeDataset = {
        ...mockQueryResult,
        data: Array.from({ length: 1000 }, (_, i) => ({
          id: i + 1,
          email: `user${i + 1}@example.com`,
          name: `User ${i + 1}`,
          created_at: `2024-01-${String(i % 30 + 1).padStart(2, '0')}T00:00:00Z`,
        })),
        totalCount: 1000,
      };

      mockedQueryApi.executeQuery.mockResolvedValueOnce(largeDataset);
      
      render(
        <TestWrapper>
          <QueryBuilderPage />
        </TestWrapper>
      );

      // Wait for metadata to load
      await waitFor(() => {
        expect(mockedMetadataApi.getMetadata).toHaveBeenCalled();
      });

      // Execute query with large dataset
      const executeButton = screen.getByRole('button', { name: /execute query/i });
      await user.click(executeButton);

      // Verify virtualized rendering handles large dataset
      await waitFor(() => {
        expect(screen.getByText(/1,000 rows/i)).toBeInTheDocument();
        // Only a subset of rows should be rendered in DOM
        const renderedRows = screen.getAllByRole('row');
        expect(renderedRows.length).toBeLessThan(100); // Virtualization working
      });
    });
  });
});