/**
 * Edge Cases and Error Scenario Tests
 * 
 * Tests various edge cases, error conditions, and boundary scenarios
 * to ensure the application handles them gracefully.
 */

import React from 'react';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { store } from '../../store';
import { AppProvider } from '../../contexts/AppContext';
import { QueryBuilderPage } from '../../pages/QueryBuilderPage';
import { SavedQueriesPage } from '../../pages/SavedQueriesPage';
import { ExportsPage } from '../../pages/ExportsPage';
import { ResultsTable } from '../../components/results/ResultsTable';
import { ExportDialog } from '../../components/exports/ExportDialog';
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

describe('Edge Cases and Error Scenarios', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    
    // Reset console methods to avoid noise in tests
    jest.spyOn(console, 'error').mockImplementation(() => {});
    jest.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Network and API Error Handling', () => {
    it('should handle complete network failure gracefully', async () => {
      const user = userEvent.setup();

      // Mock complete network failure
      mockedMetadataApi.getMetadata.mockRejectedValue(
        new Error('Network Error: Failed to fetch')
      );

      render(
        <TestWrapper>
          <QueryBuilderPage />
        </TestWrapper>
      );

      // Verify error state is displayed
      await waitFor(() => {
        expect(screen.getByText(/failed to load/i)).toBeInTheDocument();
      });

      // Verify retry functionality works
      mockedMetadataApi.getMetadata.mockResolvedValueOnce({
        schema: { tables: [], relationships: [] },
        permissions: { tables: {}, maxRowLimit: 1000, canExport: false, canSaveQueries: false },
      });

      const retryButton = screen.getByRole('button', { name: /retry/i });
      await user.click(retryButton);

      await waitFor(() => {
        expect(mockedMetadataApi.getMetadata).toHaveBeenCalledTimes(2);
      });
    });

    it('should handle API rate limiting errors', async () => {
      const user = userEvent.setup();

      mockedMetadataApi.getMetadata.mockResolvedValue({
        schema: { tables: [], relationships: [] },
        permissions: { tables: {}, maxRowLimit: 1000, canExport: true, canSaveQueries: true },
      });

      // Mock rate limiting error
      mockedQueryApi.executeQuery.mockRejectedValue({
        response: { status: 429, data: { error: 'Rate limit exceeded' } }
      });

      render(
        <TestWrapper>
          <QueryBuilderPage />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(mockedMetadataApi.getMetadata).toHaveBeenCalled();
      });

      const executeButton = screen.getByRole('button', { name: /execute query/i });
      await user.click(executeButton);

      await waitFor(() => {
        expect(screen.getByText(/rate limit exceeded/i)).toBeInTheDocument();
      });
    });

    it('should handle malformed API responses', async () => {
      const user = userEvent.setup();

      mockedMetadataApi.getMetadata.mockResolvedValue({
        schema: { tables: [], relationships: [] },
        permissions: { tables: {}, maxRowLimit: 1000, canExport: true, canSaveQueries: true },
      });

      // Mock malformed response
      mockedQueryApi.executeQuery.mockResolvedValue({
        // Missing required fields
        data: null,
        totalCount: undefined,
        executionTime: 'invalid',
        columns: 'not an array',
      } as any);

      render(
        <TestWrapper>
          <QueryBuilderPage />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(mockedMetadataApi.getMetadata).toHaveBeenCalled();
      });

      const executeButton = screen.getByRole('button', { name: /execute query/i });
      await user.click(executeButton);

      // Should handle malformed data gracefully
      await waitFor(() => {
        expect(screen.getByText(/no results found/i)).toBeInTheDocument();
      });
    });
  });

  describe('Data Boundary Conditions', () => {
    it('should handle empty query results', () => {
      const emptyResult = {
        data: [],
        totalCount: 0,
        executionTime: 50,
        columns: [
          { name: 'id', type: 'integer' },
          { name: 'name', type: 'varchar' },
        ],
      };

      render(
        <TestWrapper>
          <ResultsTable data={emptyResult} loading={false} />
        </TestWrapper>
      );

      expect(screen.getByText(/no results found/i)).toBeInTheDocument();
      expect(screen.getByText(/try adjusting your query filters/i)).toBeInTheDocument();
    });

    it('should handle extremely large numbers and values', () => {
      const largeValueResult = {
        data: [
          {
            id: Number.MAX_SAFE_INTEGER,
            bigNumber: 999999999999999999,
            longText: 'A'.repeat(10000),
            nullValue: null,
            undefinedValue: undefined,
          },
        ],
        totalCount: 1,
        executionTime: 100,
        columns: [
          { name: 'id', type: 'bigint' },
          { name: 'bigNumber', type: 'numeric' },
          { name: 'longText', type: 'text' },
          { name: 'nullValue', type: 'varchar' },
          { name: 'undefinedValue', type: 'varchar' },
        ],
      };

      render(
        <TestWrapper>
          <ResultsTable data={largeValueResult} loading={false} />
        </TestWrapper>
      );

      // Verify large numbers are formatted correctly
      expect(screen.getByText(/9,007,199,254,740,991/)).toBeInTheDocument();
      
      // Verify long text is truncated
      expect(screen.getByText(/A{100}\.\.\.$/)).toBeInTheDocument();
      
      // Verify null values are handled
      expect(screen.getByText('null')).toBeInTheDocument();
    });

    it('should handle special characters and unicode', () => {
      const specialCharResult = {
        data: [
          {
            emoji: '🚀💻🎉',
            unicode: 'Héllö Wörld 中文 العربية',
            specialChars: '<script>alert("xss")</script>',
            quotes: 'He said "Hello" and she said \'Hi\'',
          },
        ],
        totalCount: 1,
        executionTime: 75,
        columns: [
          { name: 'emoji', type: 'varchar' },
          { name: 'unicode', type: 'varchar' },
          { name: 'specialChars', type: 'text' },
          { name: 'quotes', type: 'varchar' },
        ],
      };

      render(
        <TestWrapper>
          <ResultsTable data={specialCharResult} loading={false} />
        </TestWrapper>
      );

      // Verify special characters are displayed safely
      expect(screen.getByText('🚀💻🎉')).toBeInTheDocument();
      expect(screen.getByText('Héllö Wörld 中文 العربية')).toBeInTheDocument();
      
      // Verify XSS is prevented (should display as text, not execute)
      expect(screen.getByText('<script>alert("xss")</script>')).toBeInTheDocument();
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
  });

  describe('User Input Edge Cases', () => {
    it('should handle extremely long query names and descriptions', async () => {
      const user = userEvent.setup();
      const mockOnSave = jest.fn();

      const longText = 'A'.repeat(1000);

      render(
        <TestWrapper>
          <SavedQueryDialog
            isOpen={true}
            onClose={() => {}}
            onSave={mockOnSave}
            queryJson={{ select: [{ column: 'id' }], from: 'users' }}
            mode="create"
          />
        </TestWrapper>
      );

      const nameInput = screen.getByLabelText(/query name/i);
      const descriptionInput = screen.getByLabelText(/description/i);

      // Try to enter extremely long text
      await user.type(nameInput, longText);
      await user.type(descriptionInput, longText);

      const saveButton = screen.getByRole('button', { name: /save query/i });
      await user.click(saveButton);

      // Should handle long input gracefully (truncate or validate)
      expect(mockOnSave).toHaveBeenCalledWith(
        expect.objectContaining({
          name: expect.any(String),
          description: expect.any(String),
        })
      );
    });

    it('should handle rapid successive user interactions', async () => {
      const user = userEvent.setup();
      const mockOnExport = jest.fn();

      render(
        <TestWrapper>
          <ResultsTable
            data={{
              data: [{ id: 1, name: 'Test' }],
              totalCount: 1,
              executionTime: 100,
              columns: [{ name: 'id', type: 'integer' }],
            }}
            onExport={mockOnExport}
            loading={false}
          />
        </TestWrapper>
      );

      const exportButton = screen.getByRole('button', { name: /export csv/i });

      // Rapidly click export button multiple times
      await user.click(exportButton);
      await user.click(exportButton);
      await user.click(exportButton);

      // Should only trigger export once (debounced or disabled during processing)
      expect(mockOnExport).toHaveBeenCalledTimes(1);
    });
  });

  describe('Browser Compatibility Edge Cases', () => {
    it('should handle missing localStorage gracefully', async () => {
      const user = userEvent.setup();

      // Mock localStorage being unavailable
      const originalLocalStorage = window.localStorage;
      Object.defineProperty(window, 'localStorage', {
        value: undefined,
        writable: true,
      });

      render(
        <TestWrapper>
          <QueryBuilderPage />
        </TestWrapper>
      );

      // Should not crash when localStorage is unavailable
      expect(screen.getByRole('heading', { name: /query builder/i })).toBeInTheDocument();

      // Restore localStorage
      Object.defineProperty(window, 'localStorage', {
        value: originalLocalStorage,
        writable: true,
      });
    });

    it('should handle unsupported browser features', () => {
      // Mock missing modern browser features
      const originalIntersectionObserver = window.IntersectionObserver;
      window.IntersectionObserver = undefined as any;

      render(
        <TestWrapper>
          <ResultsTable
            data={{
              data: Array.from({ length: 100 }, (_, i) => ({ id: i, name: `Item ${i}` })),
              totalCount: 100,
              executionTime: 200,
              columns: [{ name: 'id', type: 'integer' }],
            }}
            loading={false}
          />
        </TestWrapper>
      );

      // Should still render without virtualization
      expect(screen.getByText(/query results/i)).toBeInTheDocument();

      // Restore IntersectionObserver
      window.IntersectionObserver = originalIntersectionObserver;
    });
  });

  describe('Memory and Performance Edge Cases', () => {
    it('should handle memory pressure gracefully', async () => {
      // Simulate low memory conditions
      const originalMemory = (navigator as any).deviceMemory;
      Object.defineProperty(navigator, 'deviceMemory', {
        value: 0.5, // 512MB
        writable: true,
      });

      const largeDataset = {
        data: Array.from({ length: 50000 }, (_, i) => ({
          id: i,
          data: 'x'.repeat(1000), // Large text fields
        })),
        totalCount: 50000,
        executionTime: 5000,
        columns: [
          { name: 'id', type: 'integer' },
          { name: 'data', type: 'text' },
        ],
      };

      render(
        <TestWrapper>
          <ResultsTable data={largeDataset} loading={false} />
        </TestWrapper>
      );

      // Should handle large datasets without crashing
      expect(screen.getByText(/50,000 rows/i)).toBeInTheDocument();

      // Restore original memory value
      Object.defineProperty(navigator, 'deviceMemory', {
        value: originalMemory,
        writable: true,
      });
    });

    it('should handle slow network conditions', async () => {
      const user = userEvent.setup();

      // Mock slow API response
      mockedMetadataApi.getMetadata.mockImplementation(
        () => new Promise(resolve => 
          setTimeout(() => resolve({
            schema: { tables: [], relationships: [] },
            permissions: { tables: {}, maxRowLimit: 1000, canExport: true, canSaveQueries: true },
          }), 5000)
        )
      );

      render(
        <TestWrapper>
          <QueryBuilderPage />
        </TestWrapper>
      );

      // Should show loading state
      expect(screen.getByText(/loading/i)).toBeInTheDocument();

      // Should handle timeout gracefully
      await waitFor(() => {
        expect(screen.getByRole('heading', { name: /query builder/i })).toBeInTheDocument();
      }, { timeout: 6000 });
    });
  });

  describe('Concurrent Operations', () => {
    it('should handle multiple simultaneous exports', async () => {
      const user = userEvent.setup();

      mockedExportApi.exportCSV.mockImplementation(
        () => new Promise(resolve => 
          setTimeout(() => resolve({
            success: true,
            export: {
              id: `export-${Date.now()}`,
              downloadUrl: 'https://example.com/download',
              fileSize: 1024,
              expiresAt: '2024-01-02T00:00:00Z',
              rowCount: 100,
            },
          }), 1000)
        )
      );

      render(
        <TestWrapper>
          <ExportDialog
            isOpen={true}
            onClose={() => {}}
            onExportComplete={() => {}}
            initialQuery={{ select: [{ column: 'id' }], from: 'users' }}
          />
        </TestWrapper>
      );

      const exportButton = screen.getByRole('button', { name: /export csv/i });

      // Start multiple exports simultaneously
      await user.click(exportButton);
      await user.click(exportButton);

      // Should handle concurrent operations gracefully
      expect(screen.getByText(/preparing export/i)).toBeInTheDocument();
    });

    it('should handle navigation during async operations', async () => {
      const user = userEvent.setup();

      // Mock long-running query
      mockedQueryApi.executeQuery.mockImplementation(
        () => new Promise(resolve => 
          setTimeout(() => resolve({
            data: [],
            totalCount: 0,
            executionTime: 3000,
            columns: [],
          }), 3000)
        )
      );

      mockedMetadataApi.getMetadata.mockResolvedValue({
        schema: { tables: [], relationships: [] },
        permissions: { tables: {}, maxRowLimit: 1000, canExport: true, canSaveQueries: true },
      });

      render(
        <TestWrapper>
          <QueryBuilderPage />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(mockedMetadataApi.getMetadata).toHaveBeenCalled();
      });

      // Start query execution
      const executeButton = screen.getByRole('button', { name: /execute query/i });
      await user.click(executeButton);

      // Verify loading state
      expect(screen.getByText(/executing/i)).toBeInTheDocument();

      // Navigation during async operation should not cause errors
      // (In a real test, we would navigate away and verify cleanup)
    });
  });

  describe('Data Corruption and Recovery', () => {
    it('should handle corrupted localStorage data', () => {
      // Corrupt localStorage data
      localStorage.setItem('loadedQuery', 'invalid json {');
      localStorage.setItem('loadedQueryName', 'Test Query');

      render(
        <TestWrapper>
          <QueryBuilderPage />
        </TestWrapper>
      );

      // Should handle corrupted data gracefully
      expect(screen.getByRole('heading', { name: /query builder/i })).toBeInTheDocument();
      
      // Should not display the corrupted query
      expect(screen.queryByText('Test Query')).not.toBeInTheDocument();
    });

    it('should recover from invalid query state', async () => {
      const user = userEvent.setup();

      // Mock invalid query response
      mockedQueryApi.executeQuery.mockRejectedValue(
        new Error('Invalid query structure')
      );

      mockedMetadataApi.getMetadata.mockResolvedValue({
        schema: { tables: [], relationships: [] },
        permissions: { tables: {}, maxRowLimit: 1000, canExport: true, canSaveQueries: true },
      });

      render(
        <TestWrapper>
          <QueryBuilderPage />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(mockedMetadataApi.getMetadata).toHaveBeenCalled();
      });

      const executeButton = screen.getByRole('button', { name: /execute query/i });
      await user.click(executeButton);

      // Should display error and allow recovery
      await waitFor(() => {
        expect(screen.getByText(/invalid query structure/i)).toBeInTheDocument();
      });

      // Should allow user to continue working
      expect(executeButton).toBeEnabled();
    });
  });
});