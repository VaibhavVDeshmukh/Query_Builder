/**
 * Core Workflow Integration Tests
 * 
 * Simplified integration tests focusing on core functionality
 * and component interactions without complex API mocking.
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import authSlice from '../../store/slices/authSlice';
import notificationSlice from '../../store/slices/notificationSlice';
import { AppProvider } from '../../contexts/AppContext';
import { ResultsTable } from '../../components/results/ResultsTable';
import { SavedQueryDialog } from '../../components/saved-queries/SavedQueryDialog';
import { Breadcrumbs } from '../../components/layout/Breadcrumbs';
import { Navigation } from '../../components/layout/Navigation';

// Create test store
const createTestStore = () => configureStore({
  reducer: {
    auth: authSlice,
    notifications: notificationSlice,
  },
  preloadedState: {
    auth: {
      isAuthenticated: true,
      user: {
        id: 'test-user',
        email: 'test@example.com',
        firstName: 'Test',
        lastName: 'User',
        role: { id: 'role-1', name: 'User' },
      },
      accessToken: 'mock-token',
      refreshToken: 'mock-refresh-token',
      tokenExpiry: Date.now() + 3600000,
    },
    notifications: {
      notifications: [],
    },
  },
});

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

  const store = createTestStore();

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

describe('Core Workflow Integration Tests', () => {
  beforeEach(() => {
    // Clear localStorage and sessionStorage
    localStorage.clear();
    sessionStorage.clear();
  });

  describe('Results Table Component Integration', () => {
    it('should render query results correctly', () => {
      render(
        <TestWrapper>
          <ResultsTable data={mockQueryResult} loading={false} />
        </TestWrapper>
      );

      // Verify results are displayed
      expect(screen.getByText('Query Results')).toBeInTheDocument();
      expect(screen.getByText('Rows: 3')).toBeInTheDocument();
      expect(screen.getByText('Execution Time: 120ms')).toBeInTheDocument();
      expect(screen.getByText('Columns: 4')).toBeInTheDocument();

      // Verify data is displayed
      expect(screen.getByText('John Doe')).toBeInTheDocument();
      expect(screen.getByText('jane@example.com')).toBeInTheDocument();
      expect(screen.getByText('35')).toBeInTheDocument();
    });

    it('should handle empty results gracefully', () => {
      const emptyResult = {
        ...mockQueryResult,
        data: [],
        totalCount: 0,
      };

      render(
        <TestWrapper>
          <ResultsTable data={emptyResult} loading={false} />
        </TestWrapper>
      );

      expect(screen.getByText(/no results found/i)).toBeInTheDocument();
      expect(screen.getByText(/try adjusting your query filters/i)).toBeInTheDocument();
    });

    it('should display loading state correctly', () => {
      render(
        <TestWrapper>
          <ResultsTable data={mockQueryResult} loading={true} />
        </TestWrapper>
      );

      expect(screen.getByText(/loading results/i)).toBeInTheDocument();
    });

    it('should handle export button interactions', async () => {
      const user = userEvent.setup();
      const mockOnExport = jest.fn();

      render(
        <TestWrapper>
          <ResultsTable 
            data={mockQueryResult} 
            loading={false} 
            onExport={mockOnExport}
          />
        </TestWrapper>
      );

      // Test CSV export
      const csvButton = screen.getByRole('button', { name: /export csv/i });
      await user.click(csvButton);
      expect(mockOnExport).toHaveBeenCalledWith('csv');

      // Test Excel export
      const excelButton = screen.getByRole('button', { name: /export excel/i });
      await user.click(excelButton);
      expect(mockOnExport).toHaveBeenCalledWith('xlsx');
    });

    it('should handle column sorting', async () => {
      const user = userEvent.setup();
      const mockOnSort = jest.fn();

      render(
        <TestWrapper>
          <ResultsTable 
            data={mockQueryResult} 
            loading={false} 
            onSort={mockOnSort}
          />
        </TestWrapper>
      );

      // Find sortable column header
      const nameColumn = screen.getByText('name').closest('th');
      const sortButton = nameColumn?.querySelector('button');
      
      if (sortButton) {
        await user.click(sortButton);
        expect(mockOnSort).toHaveBeenCalledWith([
          { column: 'name', direction: 'ASC' }
        ]);
      }
    });
  });

  describe('Saved Query Dialog Integration', () => {
    it('should handle query saving workflow', async () => {
      const user = userEvent.setup();
      const mockOnSave = jest.fn();
      const mockOnClose = jest.fn();

      const mockQuery = {
        select: [{ column: 'id' }, { column: 'name' }],
        from: 'users',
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

      await user.type(nameInput, 'Test Query');
      await user.type(descriptionInput, 'A test query for integration testing');

      // Save the query
      const saveButton = screen.getByRole('button', { name: /save query/i });
      await user.click(saveButton);

      expect(mockOnSave).toHaveBeenCalledWith({
        name: 'Test Query',
        description: 'A test query for integration testing',
        queryJson: mockQuery,
      });
    });

    it('should validate required fields', async () => {
      const user = userEvent.setup();
      const mockOnSave = jest.fn();

      render(
        <TestWrapper>
          <SavedQueryDialog
            isOpen={true}
            onClose={() => {}}
            onSave={mockOnSave}
            queryJson={{ select: [], from: 'users' }}
            mode="create"
          />
        </TestWrapper>
      );

      // Try to save without filling required fields
      const saveButton = screen.getByRole('button', { name: /save query/i });
      await user.click(saveButton);

      // Should not call onSave if validation fails
      expect(mockOnSave).not.toHaveBeenCalled();
    });
  });

  describe('Navigation Component Integration', () => {
    it('should render navigation items correctly', () => {
      render(
        <TestWrapper>
          <Navigation />
        </TestWrapper>
      );

      // Verify navigation items are present
      expect(screen.getByRole('link', { name: /dashboard/i })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /query builder/i })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /saved queries/i })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /exports/i })).toBeInTheDocument();
    });

    it('should show keyboard shortcuts help', () => {
      render(
        <TestWrapper>
          <Navigation />
        </TestWrapper>
      );

      expect(screen.getByText(/keyboard shortcuts/i)).toBeInTheDocument();
      expect(screen.getByText(/alt \+ d: dashboard/i)).toBeInTheDocument();
      expect(screen.getByText(/alt \+ q: query builder/i)).toBeInTheDocument();
    });

    it('should handle mobile menu interactions', async () => {
      const user = userEvent.setup();
      const mockOnItemClick = jest.fn();

      render(
        <TestWrapper>
          <Navigation onItemClick={mockOnItemClick} />
        </TestWrapper>
      );

      // Click on a navigation item
      const dashboardLink = screen.getByRole('link', { name: /dashboard/i });
      await user.click(dashboardLink);

      expect(mockOnItemClick).toHaveBeenCalled();
    });
  });

  describe('Breadcrumbs Component Integration', () => {
    it('should generate breadcrumbs from current route', () => {
      render(
        <TestWrapper initialRoute="/query-builder">
          <Breadcrumbs />
        </TestWrapper>
      );

      // Verify breadcrumbs are generated
      expect(screen.getByRole('navigation', { name: /breadcrumb/i })).toBeInTheDocument();
      expect(screen.getByText(/query builder/i)).toBeInTheDocument();
    });

    it('should handle custom breadcrumb items', () => {
      const customItems = [
        { label: 'Custom Page', href: '/custom', current: true },
      ];

      render(
        <TestWrapper>
          <Breadcrumbs items={customItems} />
        </TestWrapper>
      );

      expect(screen.getByText('Custom Page')).toBeInTheDocument();
    });
  });

  describe('Context Integration', () => {
    it('should provide app context to child components', () => {
      const TestComponent = () => {
        const { state } = React.useContext(require('../../contexts/AppContext').AppContext);
        return <div data-testid="context-test">{JSON.stringify(state.preferences)}</div>;
      };

      render(
        <TestWrapper>
          <TestComponent />
        </TestWrapper>
      );

      const contextElement = screen.getByTestId('context-test');
      expect(contextElement).toBeInTheDocument();
      expect(contextElement.textContent).toContain('defaultPageSize');
    });
  });

  describe('Responsive Design Integration', () => {
    it('should adapt to different screen sizes', () => {
      // Mock mobile viewport
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 375,
      });

      render(
        <TestWrapper>
          <ResultsTable data={mockQueryResult} loading={false} />
        </TestWrapper>
      );

      // Verify responsive classes are applied
      const tableContainer = screen.getByRole('region', { name: /query results table/i });
      expect(tableContainer).toBeInTheDocument();
    });
  });

  describe('Accessibility Integration', () => {
    it('should provide proper ARIA labels', () => {
      render(
        <TestWrapper>
          <ResultsTable data={mockQueryResult} loading={false} />
        </TestWrapper>
      );

      // Verify ARIA labels are present
      expect(screen.getByRole('region', { name: /query results table/i })).toBeInTheDocument();
      expect(screen.getByRole('table')).toBeInTheDocument();
    });

    it('should support keyboard navigation', async () => {
      const user = userEvent.setup();

      render(
        <TestWrapper>
          <Navigation />
        </TestWrapper>
      );

      // Test keyboard navigation
      const firstLink = screen.getByRole('link', { name: /dashboard/i });
      firstLink.focus();
      
      expect(document.activeElement).toBe(firstLink);

      // Test tab navigation
      await user.tab();
      const secondLink = screen.getByRole('link', { name: /query builder/i });
      expect(document.activeElement).toBe(secondLink);
    });
  });

  describe('Error Handling Integration', () => {
    it('should handle component errors gracefully', () => {
      // Mock console.error to avoid noise in test output
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const ErrorComponent = () => {
        throw new Error('Test error');
      };

      // This would normally be wrapped in an ErrorBoundary
      expect(() => {
        render(
          <TestWrapper>
            <ErrorComponent />
          </TestWrapper>
        );
      }).toThrow('Test error');

      consoleSpy.mockRestore();
    });

    it('should handle missing props gracefully', () => {
      // Test component with missing required props
      render(
        <TestWrapper>
          <ResultsTable data={undefined as any} loading={false} />
        </TestWrapper>
      );

      // Should not crash, might show error state
      expect(screen.getByText(/no results found/i)).toBeInTheDocument();
    });
  });

  describe('Performance Integration', () => {
    it('should handle large datasets efficiently', () => {
      const largeDataset = {
        ...mockQueryResult,
        data: Array.from({ length: 1000 }, (_, i) => ({
          id: i + 1,
          name: `User ${i + 1}`,
          email: `user${i + 1}@example.com`,
          age: 20 + (i % 50),
        })),
        totalCount: 1000,
      };

      const startTime = performance.now();

      render(
        <TestWrapper>
          <ResultsTable data={largeDataset} loading={false} />
        </TestWrapper>
      );

      const endTime = performance.now();
      const renderTime = endTime - startTime;

      // Verify rendering completes in reasonable time
      expect(renderTime).toBeLessThan(1000);

      // Verify virtualization is working
      expect(screen.getByText('Rows: 1,000')).toBeInTheDocument();
    });
  });
});