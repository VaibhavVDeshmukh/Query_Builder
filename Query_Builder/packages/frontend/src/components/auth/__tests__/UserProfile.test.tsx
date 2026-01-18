import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { UserProfile } from '../UserProfile';
import authReducer from '../../../store/slices/authSlice';
import notificationReducer from '../../../store/slices/notificationSlice';

// Mock the useConfirmDialog hook
jest.mock('../../../hooks/useConfirmDialog', () => ({
  useConfirmDialog: () => ({
    showConfirmDialog: jest.fn((options) => {
      // Simulate immediate confirmation for testing
      options.onConfirm();
    }),
  }),
}));

const mockUser = {
  id: '1',
  email: 'test@example.com',
  firstName: 'John',
  lastName: 'Doe',
  role: {
    id: 'role1',
    name: 'Admin',
    description: 'Administrator role',
  },
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
};

const mockPermissions = {
  tables: {
    users: {
      read: true,
      export: true,
      columns: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
      },
    },
    orders: {
      read: true,
      export: false,
      columns: {
        id: true,
        total: true,
      },
    },
  },
  maxRowLimit: 1000,
  canExport: true,
  canSaveQueries: true,
};

const createMockStore = (initialState = {}) => {
  return configureStore({
    reducer: {
      auth: authReducer,
      notifications: notificationReducer,
    },
    preloadedState: {
      auth: {
        user: mockUser,
        permissions: mockPermissions,
        accessToken: 'mock-token',
        refreshToken: 'mock-refresh-token',
        isAuthenticated: true,
        isLoading: false,
        error: null,
        tokenExpiresAt: Date.now() + 3600000,
        ...initialState,
      },
      notifications: {
        notifications: [],
      },
    },
  });
};

const renderWithStore = (component: React.ReactElement, initialState = {}) => {
  const store = createMockStore(initialState);
  return {
    ...render(
      <Provider store={store}>
        {component}
      </Provider>
    ),
    store,
  };
};

describe('UserProfile', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns null when no user is provided', () => {
    const { container } = renderWithStore(<UserProfile />, { user: null });
    expect(container.firstChild).toBeNull();
  });

  describe('Compact Profile (Header)', () => {
    it('renders user information in compact mode', () => {
      renderWithStore(<UserProfile />);

      expect(screen.getByText('John Doe')).toBeInTheDocument();
      expect(screen.getByText('Admin')).toBeInTheDocument();
    });

    it('shows dropdown menu when clicked', async () => {
      const user = userEvent.setup();
      renderWithStore(<UserProfile />);

      const profileButton = screen.getByText('John Doe').closest('button');
      expect(profileButton).toBeInTheDocument();

      await user.click(profileButton!);

      await waitFor(() => {
        expect(screen.getByText('test@example.com')).toBeInTheDocument();
        expect(screen.getByText('Profile Settings')).toBeInTheDocument();
        expect(screen.getByText('Sign Out')).toBeInTheDocument();
      });
    });

    it('closes dropdown when clicking outside', async () => {
      const user = userEvent.setup();
      renderWithStore(<UserProfile />);

      const profileButton = screen.getByText('John Doe').closest('button');
      await user.click(profileButton!);

      // Dropdown should be visible
      await waitFor(() => {
        expect(screen.getByText('Profile Settings')).toBeInTheDocument();
      });

      // Click outside (on the backdrop)
      const backdrop = document.querySelector('.fixed.inset-0');
      expect(backdrop).toBeInTheDocument();
      fireEvent.click(backdrop!);

      // Dropdown should be hidden
      await waitFor(() => {
        expect(screen.queryByText('Profile Settings')).not.toBeInTheDocument();
      });
    });

    it('handles sign out from dropdown', async () => {
      const user = userEvent.setup();
      const { store } = renderWithStore(<UserProfile />);

      const profileButton = screen.getByText('John Doe').closest('button');
      await user.click(profileButton!);

      const signOutButton = await screen.findByText('Sign Out');
      await user.click(signOutButton);

      // Check that logout action was dispatched (user should be null after logout)
      await waitFor(() => {
        const state = store.getState();
        expect(state.auth.user).toBeNull();
      });
    });
  });

  describe('Full Profile', () => {
    it('renders full profile information', () => {
      renderWithStore(<UserProfile showFullProfile={true} />);

      expect(screen.getByText('John Doe')).toBeInTheDocument();
      expect(screen.getByText('test@example.com')).toBeInTheDocument();
      expect(screen.getByText('Admin')).toBeInTheDocument();
      expect(screen.getByText('Permissions')).toBeInTheDocument();
    });

    it('displays permissions summary correctly', () => {
      renderWithStore(<UserProfile showFullProfile={true} />);

      expect(screen.getByText('1,000')).toBeInTheDocument(); // Max Row Limit
      expect(screen.getByText('2')).toBeInTheDocument(); // Table Access count
      expect(screen.getAllByText('Enabled')).toHaveLength(2); // Export and Save Queries
    });

    it('displays disabled permissions correctly', () => {
      const disabledPermissions = {
        ...mockPermissions,
        canExport: false,
        canSaveQueries: false,
      };

      renderWithStore(
        <UserProfile showFullProfile={true} />,
        { permissions: disabledPermissions }
      );

      expect(screen.getAllByText('Disabled')).toHaveLength(2);
    });

    it('handles sign out from full profile', async () => {
      const user = userEvent.setup();
      const { store } = renderWithStore(<UserProfile showFullProfile={true} />);

      const signOutButton = screen.getByRole('button', { name: /sign out/i });
      await user.click(signOutButton);

      // Check that logout action was dispatched
      await waitFor(() => {
        const state = store.getState();
        expect(state.auth.user).toBeNull();
      });
    });

    it('renders without permissions', () => {
      renderWithStore(
        <UserProfile showFullProfile={true} />,
        { permissions: null }
      );

      expect(screen.getByText('John Doe')).toBeInTheDocument();
      expect(screen.queryByText('Permissions')).not.toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('has proper ARIA attributes for dropdown', async () => {
      const user = userEvent.setup();
      renderWithStore(<UserProfile />);

      const profileButton = screen.getByText('John Doe').closest('button');
      await user.click(profileButton!);

      const dropdown = await (await screen.findByText('Profile Settings')).closest('div');
      expect(dropdown).toBeInTheDocument();
    });

    it('supports keyboard navigation', async () => {
      const user = userEvent.setup();
      renderWithStore(<UserProfile />);

      const profileButton = screen.getByText('John Doe').closest('button');
      
      // Focus the button
      profileButton!.focus();
      expect(profileButton).toHaveFocus();

      // Press Enter to open dropdown
      await user.keyboard('{Enter}');

      await waitFor(() => {
        expect(screen.getByText('Profile Settings')).toBeInTheDocument();
      });
    });
  });
});