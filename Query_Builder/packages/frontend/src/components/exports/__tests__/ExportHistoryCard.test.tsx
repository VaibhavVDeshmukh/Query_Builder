import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ExportHistoryCard } from '../ExportHistoryCard';

// Mock the export API
jest.mock('../../../api/export', () => ({
  downloadExport: jest.fn(),
  triggerFileDownload: jest.fn(),
}));

// Define the export item type locally to avoid import issues
interface ExportHistoryItem {
  id: string;
  format: 'CSV' | 'XLSX';
  filename: string;
  fileSize: number;
  rowCount: number;
  createdAt: string;
  expiresAt: string;
  downloadUrl?: string;
}

// Mock the notifications hook
jest.mock('../../../hooks/useNotifications', () => ({
  useNotifications: () => ({
    showSuccessNotification: jest.fn(),
    showErrorNotification: jest.fn(),
  }),
}));

const createQueryClient = () => new QueryClient({
  defaultOptions: {
    queries: { retry: false },
    mutations: { retry: false },
  },
});

const renderWithQueryClient = (component: React.ReactElement) => {
  const queryClient = createQueryClient();
  return render(
    <QueryClientProvider client={queryClient}>
      {component}
    </QueryClientProvider>
  );
};

const mockExportItem: ExportHistoryItem = {
  id: 'export-1',
  format: 'CSV',
  filename: 'user_data_export.csv',
  fileSize: 1024000, // 1MB
  rowCount: 5000,
  createdAt: '2024-01-15T10:00:00Z',
  expiresAt: '2024-01-22T10:00:00Z', // 7 days from creation
  downloadUrl: 'https://example.com/download/export-1',
};

const mockExpiredExportItem: ExportHistoryItem = {
  ...mockExportItem,
  id: 'export-2',
  expiresAt: '2024-01-10T10:00:00Z', // Expired
  downloadUrl: undefined,
};

describe('ExportHistoryCard', () => {
  const mockOnDownload = jest.fn();
  const mockOnDelete = jest.fn();
  const mockOnRetry = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    // Mock current date to be consistent
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2024-01-15T12:00:00Z'));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('renders export information correctly', () => {
    renderWithQueryClient(
      <ExportHistoryCard
        exportItem={mockExportItem}
        onDownload={mockOnDownload}
        onDelete={mockOnDelete}
        onRetry={mockOnRetry}
      />
    );

    expect(screen.getByText('user_data_export.csv')).toBeInTheDocument();
    expect(screen.getByText('CSV')).toBeInTheDocument();
    expect(screen.getAllByText('1000 KB')).toHaveLength(2); // Appears in summary and details
    expect(screen.getByText(/5,000\s+rows/)).toBeInTheDocument(); // Updated to handle whitespace
  });

  it('displays expiration status for active export', () => {
    renderWithQueryClient(
      <ExportHistoryCard
        exportItem={mockExportItem}
        onDownload={mockOnDownload}
        onDelete={mockOnDelete}
        onRetry={mockOnRetry}
      />
    );

    expect(screen.getByText(/6d left/)).toBeInTheDocument(); // Updated to match actual calculation
    expect(screen.getByText('Available')).toBeInTheDocument();
  });

  it('displays expired status for expired export', () => {
    renderWithQueryClient(
      <ExportHistoryCard
        exportItem={mockExpiredExportItem}
        onDownload={mockOnDownload}
        onDelete={mockOnDelete}
        onRetry={mockOnRetry}
      />
    );

    expect(screen.getAllByText('Expired')).toHaveLength(2); // There are two "Expired" texts
    expect(screen.getByText('Export no longer available')).toBeInTheDocument();
  });

  it('shows download button for active export with download URL', () => {
    renderWithQueryClient(
      <ExportHistoryCard
        exportItem={mockExportItem}
        onDownload={mockOnDownload}
        onDelete={mockOnDelete}
        onRetry={mockOnRetry}
      />
    );

    expect(screen.getByText('Download')).toBeInTheDocument();
    expect(screen.queryByText('Retry Export')).not.toBeInTheDocument();
  });

  it('shows retry button for expired export', () => {
    renderWithQueryClient(
      <ExportHistoryCard
        exportItem={mockExpiredExportItem}
        onDownload={mockOnDownload}
        onDelete={mockOnDelete}
        onRetry={mockOnRetry}
      />
    );

    expect(screen.queryByText('Download')).not.toBeInTheDocument();
    expect(screen.getByText('Retry Export')).toBeInTheDocument();
  });

  it('calls onDownload when download button is clicked', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    
    // Mock window.open
    const mockWindowOpen = jest.fn();
    Object.defineProperty(window, 'open', {
      writable: true,
      value: mockWindowOpen,
    });

    renderWithQueryClient(
      <ExportHistoryCard
        exportItem={mockExportItem}
        onDownload={mockOnDownload}
        onDelete={mockOnDelete}
        onRetry={mockOnRetry}
      />
    );

    const downloadButton = screen.getByText('Download');
    await user.click(downloadButton);

    expect(mockWindowOpen).toHaveBeenCalledWith(mockExportItem.downloadUrl, '_blank');
    
    // Wait for the mutation to complete
    await waitFor(() => {
      expect(mockOnDownload).toHaveBeenCalled();
    });
  });

  it('calls onDelete when delete button is clicked', async () => {
    const user = userEvent.setup();
    
    renderWithQueryClient(
      <ExportHistoryCard
        exportItem={mockExportItem}
        onDownload={mockOnDownload}
        onDelete={mockOnDelete}
        onRetry={mockOnRetry}
      />
    );

    const deleteButton = screen.getByText('Delete');
    await user.click(deleteButton);

    expect(mockOnDelete).toHaveBeenCalledWith(mockExportItem.id);
  });

  it('calls onRetry when retry button is clicked', async () => {
    const user = userEvent.setup();
    
    renderWithQueryClient(
      <ExportHistoryCard
        exportItem={mockExpiredExportItem}
        onDownload={mockOnDownload}
        onDelete={mockOnDelete}
        onRetry={mockOnRetry}
      />
    );

    const retryButton = screen.getByText('Retry Export');
    await user.click(retryButton);

    expect(mockOnRetry).toHaveBeenCalledWith(mockExpiredExportItem.id);
  });

  it('handles download via API when no direct URL is available', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    const mockBlob = new Blob(['test data'], { type: 'text/csv' });
    
    // Get the mocked functions
    const { downloadExport, triggerFileDownload } = require('../../../api/export');
    downloadExport.mockResolvedValue(mockBlob);
    triggerFileDownload.mockImplementation(() => {});

    const exportWithoutDirectUrl = {
      ...mockExportItem,
      downloadUrl: '/api/export/export-1/download', // Relative URL
    };

    renderWithQueryClient(
      <ExportHistoryCard
        exportItem={exportWithoutDirectUrl}
        onDownload={mockOnDownload}
        onDelete={mockOnDelete}
        onRetry={mockOnRetry}
      />
    );

    const downloadButton = screen.getByText('Download');
    await user.click(downloadButton);

    await waitFor(() => {
      expect(downloadExport).toHaveBeenCalledWith(exportWithoutDirectUrl.id);
    });

    await waitFor(() => {
      expect(triggerFileDownload).toHaveBeenCalledWith(
        mockBlob,
        'user_data_export.csv'
      );
    });
  });

  it('displays Excel format correctly', () => {
    const excelExport: ExportHistoryItem = {
      ...mockExportItem,
      format: 'XLSX',
      filename: 'user_data_export.xlsx',
    };

    renderWithQueryClient(
      <ExportHistoryCard
        exportItem={excelExport}
        onDownload={mockOnDownload}
        onDelete={mockOnDelete}
        onRetry={mockOnRetry}
      />
    );

    expect(screen.getByText('XLSX')).toBeInTheDocument();
    expect(screen.getByText('Microsoft Excel')).toBeInTheDocument();
  });

  it('shows warning when download URL is not available for active export', () => {
    const exportWithoutUrl: ExportHistoryItem = {
      ...mockExportItem,
      downloadUrl: undefined,
    };

    renderWithQueryClient(
      <ExportHistoryCard
        exportItem={exportWithoutUrl}
        onDownload={mockOnDownload}
        onDelete={mockOnDelete}
        onRetry={mockOnRetry}
      />
    );

    expect(screen.getByText(/Download link is being generated/)).toBeInTheDocument();
    expect(screen.queryByText('Download')).not.toBeInTheDocument();
  });

  it('formats file sizes correctly', () => {
    const largeExport: ExportHistoryItem = {
      ...mockExportItem,
      fileSize: 1073741824, // 1GB
    };

    renderWithQueryClient(
      <ExportHistoryCard
        exportItem={largeExport}
        onDownload={mockOnDownload}
        onDelete={mockOnDelete}
        onRetry={mockOnRetry}
      />
    );

    expect(screen.getByText('1 GB')).toBeInTheDocument(); // Updated to match actual output
  });

  it('formats large row counts with commas', () => {
    const largeRowExport: ExportHistoryItem = {
      ...mockExportItem,
      rowCount: 1234567,
    };

    renderWithQueryClient(
      <ExportHistoryCard
        exportItem={largeRowExport}
        onDownload={mockOnDownload}
        onDelete={mockOnDelete}
        onRetry={mockOnRetry}
      />
    );

    expect(screen.getByText(/1,234,567\s+rows/)).toBeInTheDocument(); // Updated to match US formatting
  });

  it('applies custom className', () => {
    const { container } = renderWithQueryClient(
      <ExportHistoryCard
        exportItem={mockExportItem}
        onDownload={mockOnDownload}
        onDelete={mockOnDelete}
        onRetry={mockOnRetry}
        className="custom-class"
      />
    );

    expect(container.firstChild).toHaveClass('custom-class');
  });

  it('shows appropriate expiration warning for exports expiring soon', () => {
    // Set export to expire in 30 minutes
    const soonToExpireExport: ExportHistoryItem = {
      ...mockExportItem,
      expiresAt: '2024-01-15T12:30:00Z',
    };

    renderWithQueryClient(
      <ExportHistoryCard
        exportItem={soonToExpireExport}
        onDownload={mockOnDownload}
        onDelete={mockOnDelete}
        onRetry={mockOnRetry}
      />
    );

    expect(screen.getByText('30m left')).toBeInTheDocument();
  });

  it('does not show retry button when onRetry is not provided', () => {
    renderWithQueryClient(
      <ExportHistoryCard
        exportItem={mockExpiredExportItem}
        onDownload={mockOnDownload}
        onDelete={mockOnDelete}
        // onRetry not provided
      />
    );

    expect(screen.queryByText('Retry Export')).not.toBeInTheDocument();
  });

  it('does not show delete button when onDelete is not provided', () => {
    renderWithQueryClient(
      <ExportHistoryCard
        exportItem={mockExportItem}
        onDownload={mockOnDownload}
        // onDelete not provided
        onRetry={mockOnRetry}
      />
    );

    expect(screen.queryByText('Delete')).not.toBeInTheDocument();
  });
});