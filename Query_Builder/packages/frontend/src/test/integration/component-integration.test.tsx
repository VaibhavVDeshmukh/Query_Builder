/**
 * Component Integration Tests
 * 
 * Tests the integration between different components and their data flow,
 * state management, and cross-component communication.
 */

import React from 'react';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Provider } from 'react-redux';
import { BrowserRouter, MemoryRouter } from 'react-router-dom';
import { store } from '../../store';
import { AppProvider } from '../../contexts/AppContext';
import { MainLayout } from '../../components/layout/MainLayout';
import { QueryBuilderPage } from '../../pages/QueryBuilderPage';
import { SavedQueriesPage } from '../../pages/SavedQueriesPage';
import { ExportsPage } from '../../pages/ExportsPage';
import { ResultsTable } from '../../components/results/ResultsTable';
import { ExportDialog } from '../../components/exports/ExportDialog';
import { SavedQueryDialog } from '../../components/saved-queries/SavedQueryDialog';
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
const TestWrapper: React.FC<{ 
  children: React.ReactNode;
  initialRoute?: string;
}> = ({ children, initialRoute = '/' }) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={[initialRoute]}>
          <AppProvider>
            {children}
          </AppProvider>
        </MemoryRouter>
      </QueryClientProvider>
    </Provider>
  );
};

// Mock data
const mockQueryResult = {
  data: [
    { id: 1, name: 'John Doe', email: 'john@example.com', age: 30 },
    { id: 2, name: 'Jane Smith', email: 'jane@example.com', age: 25 },
    { id: 3, name: 'Bob Johnson', email: 'bob@example.com', age: 35 },
  ],
  totalCount: 3,
  executionTime: 120,
  columns: [
    { name: 'id', type: 'integer' },
    { name: 'name', type: 'varchar' },
    { name: 'email', type: 'varchar' },
    { name: 'age', type: 'integer' },
  ],
};

const mockMetadata = {
  schema: {
    tables: [
      {
        name: 'users',
        columns: [
          { name: 'id', type: 'integer', nullable: false },
          { name: 'name', type: 'varchar', nullable: true },
          { name: 'email', type: 'varchar', nullable: false },
          { name: 'age', type: 'integer', nullable: true },
        ],
      },
    ],
    relationships: [],
  },
  permissions: {
    tables: { users: { read: true, export: true } },
    maxRowLimit: 10000,
    canExport: true,
    canSaveQueries: true,
  },
};

describe('Component Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedMetadataApi.getMetadata.mockResolvedValue(mockMetadata);
  });

  describe('ResultsTable and Export Integration', () => {
    it('should integrate results table with export functionality', async () => {
      const user = userEvent.setup();
      const mockOnExport = jest.fn();

      render(
        <TestWrapper>
          <ResultsTable
            data={mockQueryResult}
            onExport={mockOnExport}
            loading={false}
          />
        </TestWrapper>
      );

      // Verify results are displayed
      expect(screen.getByText('Query Results')).toBeInTheDocument();
      expect(screen.getByText('3 rows')).toBeInTheDocument();
      expect(screen.getByText('John Doe')).toBeInTheDocument();

      // Test CSV export
      const csvButton = screen.getByRole('button', { name: /export csv/i });
      await user.click(csvButton);

      expect(mockOnExport).toHaveBeenCalledWith('csv');

      // Test Excel export
      const excelButton = screen.getByRole('button', { name: /export excel/i });
      await user.click(excelButton);

      expect(mockOnExport).toHaveBeenCalledWith('xlsx');
    });

    it('should handle sorting integration with query updates', async () => {
      const user = userEvent.setup();
      const mockOnSort = jest.fn();

      render(
        <TestWrapper>
          <ResultsTable
            data={mockQueryResult}
            onSort={mockOnSort}
            loading={false}
          />
        </TestWrapper>
      );

      // Find and click a sortable column header
      const nameHeader = screen.getByText('name');
      const sortButton = within(nameHeader.closest('th')!).getByRole('button');
      
      await user.click(sortButton);

      expect(mockOnSort).toHaveBeenCalledWith([
        { column: 'name', direction: 'ASC' }
      ]);
    });

    it('should display loading states correctly', () => {
      render(
        <TestWrapper>
          <ResultsTable
            data={mockQueryResult}
            loading={true}
          />
        </TestWrapper>
      );

      expect(screen.getByText(/loading results/i)).toBeInTheDocument();
    });
  });

  describe('Export Dialog Integration', () => {
    it('should integrate with saved queries for export selection', async () => {
      const user = userEvent.setup();
      const mockOnClose = jest.fn();
      const mockOnExportComplete = jest.fn();

      const mockSavedQueries = [
        {
          id: 'query-1',
          name: 'User Query',
          description: 'Get all users',
          queryJson: { select: [{ column: 'id' }], from: 'users' },
          userId: 'user-1',
          createdAt: '2024-01-01T00:00:00Z',
          updatedAt: '2024-01-01T00:00:00Z',
        },
      ];

      mockedSavedQueriesApi.getSavedQueries.mockResolvedValue({
        queries: mockSavedQueries,
        totalCount: 1,
      });

      mockedExportApi.exportCSV.mockResolvedValue({
        success: true,
        export: {
          id: 'export-1',
          downloadUrl: 'https://example.com/download',
          fileSize: 1024,
          expiresAt: '2024-01-02T00:00:00Z',
          rowCount: 3,
        },
      });

      render(
        <TestWrapper>
          <ExportDialog
            isOpen={true}
            onClose={mockOnClose}
            onExportComplete={mockOnExportComplete}
          />
        </TestWrapper>
      );

      // Wait for saved queries to load
      await waitFor(() => {
        expect(screen.getByText('User Query')).toBeInTheDocument();
      });

      // Select a query
      const queryCard = screen.getByText('User Query').closest('div');
      await user.click(queryCard!);

      // Configure export options
      const filenameInput = screen.getByLabelText(/filename/i);
      await user.clear(filenameInput);
      await user.type(filenameInput, 'test-export');

      // Export as CSV
      const exportButton = screen.getByRole('button', { name: /export csv/i });
      await user.click(exportButton);

      await waitFor(() => {
        expect(mockedExportApi.exportCSV).toHaveBeenCalledWith(
          expect.objectContaining({
            queryJson: mockSavedQueries[0].queryJson,
            filename: 'test-export',
          })
        );
      });
    });
  });

  describe('Saved Query Dialog Integration', () => {
    it('should integrate with query builder for saving queries', async () => {
      const user = userEvent.setup();
      const mockOnSave = jest.fn();
      const mockOnClose = jest.fn();

      const mockQuery = {
        select: [{ column: 'id' }, { column: 'name' }],
        from: 'users',
        where: [{ column: 'age', operator: '>', value: 18 }],
      };

      render(
        <TestWrapper>
          <SavedQueryDialog
            isOpen={true}
            onClose={mockOnClose}
            onSave={mockOnSave}
            queryJson={mockQuery}
            mode="create"
          />
        </TestWrapper>
      );

      // Fill out the form
      const nameInput = screen.getByLabelText(/query name/i);
      const descriptionInput = screen.getByLabelText(/description/i);

      await user.type(nameInput, 'Adult Users Query');
      await user.type(descriptionInput, 'Query to get all adult users');

      // Save the query
      const saveButton = screen.getByRole('button', { name: /save query/i });
      await user.click(saveButton);

      expect(mockOnSave).toHaveBeenCalledWith({
        name: 'Adult Users Query',
        description: 'Query to get all adult users',
        queryJson: mockQuery,
      });
    });
  });

  describe('Navigation and State Management Integration', () => {
    it('should maintain context state across navigation', async () => {
      const user = userEvent.setup();

      render(
        <TestWrapper initialRoute="/query-builder">
          <MainLayout />
        </TestWrapper>
      );

      // Verify we're on query builder page
      await waitFor(() => {
        expect(screen.getByRole('heading', { name: /query builder/i })).toBeInTheDocument();
      });

      // Navigate to saved queries
      const savedQueriesLink = screen.getByRole('link', { name: /saved queries/i });
      await user.click(savedQueriesLink);

      // Verify navigation occurred
      await waitFor(() => {
        expect(screen.getByRole('heading', { name: /saved queries/i })).toBeInTheDocument();
      });
    });

    it('should handle breadcrumb navigation correctly', async () => {
      const user = userEvent.setup();

      render(
        <TestWrapper initialRoute="/exports">
          <MainLayout />
        </TestWrapper>
      );

      // Verify breadcrumbs are present
      const breadcrumbs = screen.getByRole('navigation', { name: /breadcrumb/i });
      expect(breadcrumbs).toBeInTheDocument();

      // Verify current page is highlighted
      expect(within(breadcrumbs).getByText('Data Exports')).toBeInTheDocument();
    });
  });

  describe('Error Handling Integration', () => {
    it('should handle API errors gracefully across components', async () => {
      const user = userEvent.setup();

      // Mock API error
      mockedQueryApi.executeQuery.mockRejectedValue(
        new Error('Database connection failed')
      );

      render(
        <TestWrapper>
          <QueryBuilderPage />
        </TestWrapper>
      );

      // Wait for metadata to load
      await waitFor(() => {
        expect(mockedMetadataApi.getMetadata).toHaveBeenCalled();
      });

      // Try to execute a query that will fail
      const executeButton = screen.getByRole('button', { name: /execute query/i });
      await user.click(executeButton);

      // Verify error is displayed
      await waitFor(() => {
        expect(screen.getByText(/query execution failed/i)).toBeInTheDocument();
        expect(screen.getByText(/database connection failed/i)).toBeInTheDocument();
      });

      // Verify error can be dismissed
      const dismissButton = screen.getByRole('button', { name: /dismiss/i });
      await user.click(dismissButton);

      await waitFor(() => {
        expect(screen.queryByText(/query execution failed/i)).not.toBeInTheDocument();
      });
    });

    it('should handle network timeouts and retries', async () => {
      const user = userEvent.setup();

      // Mock timeout error
      mockedSavedQueriesApi.getSavedQueries.mockRejectedValue(
        new Error('Request timeout')
      );

      render(
        <TestWrapper>
          <SavedQueriesPage />
        </TestWrapper>
      );

      // Verify error state is displayed
      await waitFor(() => {
        expect(screen.getByText(/failed to load queries/i)).toBeInTheDocument();
      });

      // Test retry functionality
      mockedSavedQueriesApi.getSavedQueries.mockResolvedValue({
        queries: [],
        totalCount: 0,
      });

      const retryButton = screen.getByRole('button', { name: /retry/i });
      await user.click(retryButton);

      // Verify retry attempt
      await waitFor(() => {
        expect(mockedSavedQueriesApi.getSavedQueries).toHaveBeenCalledTimes(2);
      });
    });
  });

  describe('Responsive Design Integration', () => {
    it('should adapt layout for mobile screens', () => {
      // Mock mobile viewport
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 375,
      });

      render(
        <TestWrapper>
          <MainLayout />
        </TestWrapper>
      );

      // Verify mobile menu button is present
      const mobileMenuButton = screen.getByRole('button', { 
        name: /open navigation menu/i 
      });
      expect(mobileMenuButton).toBeInTheDocument();
    });

    it('should handle touch interactions on mobile', async () => {
      const user = userEvent.setup();

      render(
        <TestWrapper>
          <ResultsTable
            data={mockQueryResult}
            loading={false}
          />
        </TestWrapper>
      );

      // Verify table is scrollable on mobile
      const tableContainer = screen.getByRole('region', { 
        name: /query results table/i 
      });
      expect(tableContainer).toBeInTheDocument();
      expect(tableContainer).toHaveStyle({ height: '500px' });
    });
  });

  describe('Accessibility Integration', () => {
    it('should maintain focus management across components', async () => {
      const user = userEvent.setup();

      render(
        <TestWrapper>
          <QueryBuilderPage />
        </TestWrapper>
      );

      // Wait for page to load
      await waitFor(() => {
        expect(screen.getByRole('heading', { name: /query builder/i })).toBeInTheDocument();
      });

      // Test keyboard navigation
      await user.tab();
      
      // Verify focus is on a focusable element
      const focusedElement = document.activeElement;
      expect(focusedElement).toBeInstanceOf(HTMLElement);
      expect(focusedElement?.tagName).toMatch(/BUTTON|INPUT|A/);
    });

    it('should provide proper ARIA announcements for dynamic content', async () => {
      const user = userEvent.setup();

      mockedQueryApi.executeQuery.mockResolvedValue(mockQueryResult);

      render(
        <TestWrapper>
          <QueryBuilderPage />
        </TestWrapper>
      );

      // Wait for metadata to load
      await waitFor(() => {
        expect(mockedMetadataApi.getMetadata).toHaveBeenCalled();
      });

      // Execute query
      const executeButton = screen.getByRole('button', { name: /execute query/i });
      await user.click(executeButton);

      // Verify results are announced properly
      await waitFor(() => {
        const resultsRegion = screen.getByRole('region', { 
          name: /query results table/i 
        });
        expect(resultsRegion).toBeInTheDocument();
      });
    });
  });

  describe('Performance Integration', () => {
    it('should handle large datasets without performance degradation', async () => {
      const largeDataset = {
        ...mockQueryResult,
        data: Array.from({ length: 10000 }, (_, i) => ({
          id: i + 1,
          name: `User ${i + 1}`,
          email: `user${i + 1}@example.com`,
          age: 20 + (i % 50),
        })),
        totalCount: 10000,
      };

      const startTime = performance.now();

      render(
        <TestWrapper>
          <ResultsTable
            data={largeDataset}
            loading={false}
          />
        </TestWrapper>
      );

      const endTime = performance.now();
      const renderTime = endTime - startTime;

      // Verify rendering completes in reasonable time (< 1 second)
      expect(renderTime).toBeLessThan(1000);

      // Verify virtualization is working (not all rows rendered)
      const rows = screen.getAllByRole('row');
      expect(rows.length).toBeLessThan(100); // Much less than 10000
    });

    it('should efficiently manage memory with query caching', async () => {
      const user = userEvent.setup();

      mockedQueryApi.executeQuery.mockResolvedValue(mockQueryResult);

      render(
        <TestWrapper>
          <QueryBuilderPage />
        </TestWrapper>
      );

      // Wait for metadata to load
      await waitFor(() => {
        expect(mockedMetadataApi.getMetadata).toHaveBeenCalled();
      });

      // Execute same query multiple times
      const executeButton = screen.getByRole('button', { name: /execute query/i });
      
      await user.click(executeButton);
      await waitFor(() => {
        expect(screen.getByText(/query results/i)).toBeInTheDocument();
      });

      await user.click(executeButton);
      await user.click(executeButton);

      // Verify caching is working (API called fewer times than button clicks)
      expect(mockedQueryApi.executeQuery).toHaveBeenCalledTimes(1);
    });
  });
});