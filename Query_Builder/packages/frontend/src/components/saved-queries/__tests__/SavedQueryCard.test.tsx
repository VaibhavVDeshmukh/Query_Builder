import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SavedQueryCard } from '../SavedQueryCard';
import { SavedQuery } from '../../../api/savedQueries';
import { QueryJSON } from '../../../types/query';

const mockQuery: SavedQuery = {
  id: '1',
  name: 'Test Query',
  description: 'A test query for users table',
  queryJson: {
    select: [
      { column: 'id' },
      { column: 'name' },
      { column: 'email' }
    ],
    from: 'users',
    where: [
      { column: 'active', operator: '=', value: true }
    ],
    orderBy: [
      { column: 'name', direction: 'ASC' }
    ]
  } as QueryJSON,
  userId: 'user1',
  createdAt: '2024-01-15T10:00:00Z',
  updatedAt: '2024-01-15T10:00:00Z',
  user: {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com'
  }
};

describe('SavedQueryCard', () => {
  const mockOnLoad = jest.fn();
  const mockOnEdit = jest.fn();
  const mockOnDelete = jest.fn();
  const mockOnViewHistory = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders query information correctly', () => {
    render(
      <SavedQueryCard
        query={mockQuery}
        onLoad={mockOnLoad}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
        onViewHistory={mockOnViewHistory}
      />
    );

    expect(screen.getByText('Test Query')).toBeInTheDocument();
    expect(screen.getByText('A test query for users table')).toBeInTheDocument();
    expect(screen.getByText(/3 columns, from users, 1 filter, sorted/)).toBeInTheDocument();
  });

  it('displays query badges correctly', () => {
    render(
      <SavedQueryCard
        query={mockQuery}
        onLoad={mockOnLoad}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
      />
    );

    expect(screen.getByText('Table: users')).toBeInTheDocument();
    expect(screen.getByText('Sorted')).toBeInTheDocument();
  });

  it('displays creation and update dates', () => {
    render(
      <SavedQueryCard
        query={mockQuery}
        onLoad={mockOnLoad}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
      />
    );

    expect(screen.getByText(/Created:/)).toBeInTheDocument();
    expect(screen.getByText(/by John Doe/)).toBeInTheDocument();
  });

  it('calls onLoad when Load Query button is clicked', async () => {
    const user = userEvent.setup();
    render(
      <SavedQueryCard
        query={mockQuery}
        onLoad={mockOnLoad}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
      />
    );

    const loadButton = screen.getByText('Load Query');
    await user.click(loadButton);

    expect(mockOnLoad).toHaveBeenCalledWith(mockQuery);
  });

  it('calls onEdit when Edit button is clicked', async () => {
    const user = userEvent.setup();
    render(
      <SavedQueryCard
        query={mockQuery}
        onLoad={mockOnLoad}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
      />
    );

    const editButton = screen.getByText('Edit');
    await user.click(editButton);

    expect(mockOnEdit).toHaveBeenCalledWith(mockQuery);
  });

  it('calls onDelete when Delete button is clicked', async () => {
    const user = userEvent.setup();
    render(
      <SavedQueryCard
        query={mockQuery}
        onLoad={mockOnLoad}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
      />
    );

    const deleteButton = screen.getByText('Delete');
    await user.click(deleteButton);

    expect(mockOnDelete).toHaveBeenCalledWith(mockQuery);
  });

  it('calls onViewHistory when History button is clicked', async () => {
    const user = userEvent.setup();
    render(
      <SavedQueryCard
        query={mockQuery}
        onLoad={mockOnLoad}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
        onViewHistory={mockOnViewHistory}
      />
    );

    const historyButton = screen.getByText('History');
    await user.click(historyButton);

    expect(mockOnViewHistory).toHaveBeenCalledWith(mockQuery);
  });

  it('does not show History button when onViewHistory is not provided', () => {
    render(
      <SavedQueryCard
        query={mockQuery}
        onLoad={mockOnLoad}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
      />
    );

    expect(screen.queryByText('History')).not.toBeInTheDocument();
  });

  it('handles query without description', () => {
    const queryWithoutDescription = { ...mockQuery, description: undefined };
    render(
      <SavedQueryCard
        query={queryWithoutDescription}
        onLoad={mockOnLoad}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
      />
    );

    expect(screen.getByText('Test Query')).toBeInTheDocument();
    expect(screen.queryByText('A test query for users table')).not.toBeInTheDocument();
  });

  it('handles query with aggregations', () => {
    const queryWithAggregations: SavedQuery = {
      ...mockQuery,
      queryJson: {
        ...mockQuery.queryJson,
        select: [
          { column: 'id', aggregation: 'COUNT' },
          { column: 'salary', aggregation: 'AVG' }
        ],
        groupBy: ['department']
      }
    };

    render(
      <SavedQueryCard
        query={queryWithAggregations}
        onLoad={mockOnLoad}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
      />
    );

    expect(screen.getByText('Has Aggregations')).toBeInTheDocument();
    expect(screen.getByText('Grouped')).toBeInTheDocument();
  });

  it('handles empty query gracefully', () => {
    const emptyQuery: SavedQuery = {
      ...mockQuery,
      queryJson: {
        select: [],
        from: ''
      }
    };

    render(
      <SavedQueryCard
        query={emptyQuery}
        onLoad={mockOnLoad}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
      />
    );

    expect(screen.getByText('No query details available')).toBeInTheDocument();
  });

  it('applies custom className', () => {
    const { container } = render(
      <SavedQueryCard
        query={mockQuery}
        onLoad={mockOnLoad}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
        className="custom-class"
      />
    );

    expect(container.firstChild).toHaveClass('custom-class');
  });
});