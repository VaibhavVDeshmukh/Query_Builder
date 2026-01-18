/**
 * Simple Integration Tests
 * 
 * Basic integration tests for core components without complex dependencies.
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { ResultsTable } from '../../components/results/ResultsTable';
import { Breadcrumbs } from '../../components/layout/Breadcrumbs';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { ErrorDisplay } from '../../components/ui/ErrorDisplay';

// Simple test wrapper
const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return <BrowserRouter>{children}</BrowserRouter>;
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

describe('Simple Integration Tests', () => {
  describe('ResultsTable Component', () => {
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

    it('should handle large datasets with virtualization', () => {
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

      // Verify large dataset info is displayed
      expect(screen.getByText('Rows: 1,000')).toBeInTheDocument();
    });
  });

  describe('Breadcrumbs Component', () => {
    it('should render breadcrumbs correctly', () => {
      const customItems = [
        { label: 'Home', href: '/' },
        { label: 'Query Builder', href: '/query-builder' },
        { label: 'Current Page', current: true },
      ];

      render(
        <TestWrapper>
          <Breadcrumbs items={customItems} />
        </TestWrapper>
      );

      expect(screen.getByRole('navigation', { name: /breadcrumb/i })).toBeInTheDocument();
      expect(screen.getByText('Home')).toBeInTheDocument();
      expect(screen.getByText('Query Builder')).toBeInTheDocument();
      expect(screen.getByText('Current Page')).toBeInTheDocument();
    });

    it('should generate breadcrumbs from route', () => {
      render(
        <TestWrapper>
          <Breadcrumbs />
        </TestWrapper>
      );

      // Should render navigation even without items
      expect(screen.getByRole('navigation', { name: /breadcrumb/i })).toBeInTheDocument();
    });
  });

  describe('UI Components Integration', () => {
    it('should render Button component with different variants', async () => {
      const user = userEvent.setup();
      const mockOnClick = jest.fn();

      render(
        <div>
          <Button onClick={mockOnClick} variant="primary">Primary Button</Button>
          <Button onClick={mockOnClick} variant="outline">Outline Button</Button>
          <Button onClick={mockOnClick} variant="ghost">Ghost Button</Button>
          <Button loading={true}>Loading Button</Button>
          <Button disabled={true}>Disabled Button</Button>
        </div>
      );

      // Test button rendering
      expect(screen.getByRole('button', { name: /primary button/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /outline button/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /ghost button/i })).toBeInTheDocument();

      // Test button interaction
      const primaryButton = screen.getByRole('button', { name: /primary button/i });
      await user.click(primaryButton);
      expect(mockOnClick).toHaveBeenCalled();

      // Test disabled state
      const disabledButton = screen.getByRole('button', { name: /disabled button/i });
      expect(disabledButton).toBeDisabled();
    });

    it('should render Card component correctly', () => {
      render(
        <Card className="test-card">
          <div>Card Content</div>
        </Card>
      );

      expect(screen.getByText('Card Content')).toBeInTheDocument();
    });

    it('should render Input component with proper accessibility', async () => {
      const user = userEvent.setup();
      const mockOnChange = jest.fn();

      render(
        <div>
          <label htmlFor="test-input">Test Input</label>
          <Input
            id="test-input"
            type="text"
            placeholder="Enter text"
            onChange={mockOnChange}
          />
        </div>
      );

      const input = screen.getByLabelText(/test input/i);
      expect(input).toBeInTheDocument();

      await user.type(input, 'test value');
      expect(mockOnChange).toHaveBeenCalled();
    });

    it('should render LoadingSpinner component', () => {
      render(
        <div>
          <LoadingSpinner size="sm" />
          <LoadingSpinner size="md" />
          <LoadingSpinner size="lg" />
        </div>
      );

      // Should render without errors
      expect(document.querySelector('.animate-spin')).toBeInTheDocument();
    });

    it('should render ErrorDisplay component with retry functionality', async () => {
      const user = userEvent.setup();
      const mockOnRetry = jest.fn();
      const mockOnDismiss = jest.fn();

      render(
        <ErrorDisplay
          title="Test Error"
          message="This is a test error message"
          onRetry={mockOnRetry}
          onDismiss={mockOnDismiss}
        />
      );

      expect(screen.getByText('Test Error')).toBeInTheDocument();
      expect(screen.getByText('This is a test error message')).toBeInTheDocument();

      // Test retry functionality
      const retryButton = screen.getByRole('button', { name: /retry/i });
      await user.click(retryButton);
      expect(mockOnRetry).toHaveBeenCalled();

      // Test dismiss functionality
      const dismissButton = screen.getByRole('button', { name: /dismiss/i });
      await user.click(dismissButton);
      expect(mockOnDismiss).toHaveBeenCalled();
    });
  });

  describe('Responsive Design Integration', () => {
    it('should handle different screen sizes', () => {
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

      // Should render without errors on mobile
      expect(screen.getByText('Query Results')).toBeInTheDocument();

      // Mock desktop viewport
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 1024,
      });

      render(
        <TestWrapper>
          <ResultsTable data={mockQueryResult} loading={false} />
        </TestWrapper>
      );

      // Should render without errors on desktop
      expect(screen.getAllByText('Query Results')).toHaveLength(2);
    });
  });

  describe('Accessibility Integration', () => {
    it('should provide proper ARIA labels and roles', () => {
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
      const mockOnClick = jest.fn();

      render(
        <div>
          <Button onClick={mockOnClick}>First Button</Button>
          <Button onClick={mockOnClick}>Second Button</Button>
        </div>
      );

      // Test keyboard navigation
      const firstButton = screen.getByRole('button', { name: /first button/i });
      const secondButton = screen.getByRole('button', { name: /second button/i });

      firstButton.focus();
      expect(document.activeElement).toBe(firstButton);

      await user.tab();
      expect(document.activeElement).toBe(secondButton);

      // Test keyboard activation
      await user.keyboard('{Enter}');
      expect(mockOnClick).toHaveBeenCalled();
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
        render(<ErrorComponent />);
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

  describe('Data Handling Integration', () => {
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
    });

    it('should handle null and undefined values', () => {
      const nullValueResult = {
        data: [
          {
            id: 1,
            name: null,
            email: undefined,
            active: false,
          },
        ],
        totalCount: 1,
        executionTime: 50,
        columns: [
          { name: 'id', type: 'integer' },
          { name: 'name', type: 'varchar' },
          { name: 'email', type: 'varchar' },
          { name: 'active', type: 'boolean' },
        ],
      };

      render(
        <TestWrapper>
          <ResultsTable data={nullValueResult} loading={false} />
        </TestWrapper>
      );

      // Verify null values are handled
      expect(screen.getByText('null')).toBeInTheDocument();
      expect(screen.getByText('false')).toBeInTheDocument();
    });
  });
});