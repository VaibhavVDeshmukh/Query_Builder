import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { QueryJSON } from '../types/query';

// App State Interface
interface AppState {
  currentQuery: QueryJSON | null;
  queryHistory: QueryJSON[];
  recentExports: string[];
  navigationContext: {
    previousPage?: string;
    returnUrl?: string;
  };
  preferences: {
    defaultPageSize: number;
    defaultExportFormat: 'csv' | 'xlsx';
    autoSaveQueries: boolean;
  };
}

// Action Types
type AppAction =
  | { type: 'SET_CURRENT_QUERY'; payload: QueryJSON | null }
  | { type: 'ADD_TO_QUERY_HISTORY'; payload: QueryJSON }
  | { type: 'ADD_RECENT_EXPORT'; payload: string }
  | { type: 'SET_NAVIGATION_CONTEXT'; payload: { previousPage?: string; returnUrl?: string } }
  | { type: 'UPDATE_PREFERENCES'; payload: Partial<AppState['preferences']> }
  | { type: 'CLEAR_QUERY_HISTORY' }
  | { type: 'RESET_STATE' };

// Initial State
const initialState: AppState = {
  currentQuery: null,
  queryHistory: [],
  recentExports: [],
  navigationContext: {},
  preferences: {
    defaultPageSize: 100,
    defaultExportFormat: 'csv',
    autoSaveQueries: false,
  },
};

// Reducer
function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_CURRENT_QUERY':
      return {
        ...state,
        currentQuery: action.payload,
      };

    case 'ADD_TO_QUERY_HISTORY':
      // Avoid duplicates and limit history to 10 items
      const newHistory = [
        action.payload,
        ...state.queryHistory.filter(
          (q) => JSON.stringify(q) !== JSON.stringify(action.payload)
        ),
      ].slice(0, 10);
      
      return {
        ...state,
        queryHistory: newHistory,
      };

    case 'ADD_RECENT_EXPORT':
      return {
        ...state,
        recentExports: [action.payload, ...state.recentExports.slice(0, 4)],
      };

    case 'SET_NAVIGATION_CONTEXT':
      return {
        ...state,
        navigationContext: action.payload,
      };

    case 'UPDATE_PREFERENCES':
      return {
        ...state,
        preferences: {
          ...state.preferences,
          ...action.payload,
        },
      };

    case 'CLEAR_QUERY_HISTORY':
      return {
        ...state,
        queryHistory: [],
      };

    case 'RESET_STATE':
      return initialState;

    default:
      return state;
  }
}

// Context
interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  // Helper functions
  setCurrentQuery: (query: QueryJSON | null) => void;
  addToQueryHistory: (query: QueryJSON) => void;
  addRecentExport: (exportId: string) => void;
  setNavigationContext: (context: { previousPage?: string; returnUrl?: string }) => void;
  updatePreferences: (preferences: Partial<AppState['preferences']>) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Provider Component
interface AppProviderProps {
  children: ReactNode;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Helper functions - memoized to prevent infinite loops in useEffect dependencies
  const setCurrentQuery = React.useCallback((query: QueryJSON | null) => {
    dispatch({ type: 'SET_CURRENT_QUERY', payload: query });
  }, []);

  const addToQueryHistory = React.useCallback((query: QueryJSON) => {
    dispatch({ type: 'ADD_TO_QUERY_HISTORY', payload: query });
  }, []);

  const addRecentExport = React.useCallback((exportId: string) => {
    dispatch({ type: 'ADD_RECENT_EXPORT', payload: exportId });
  }, []);

  const setNavigationContext = React.useCallback((context: { previousPage?: string; returnUrl?: string }) => {
    dispatch({ type: 'SET_NAVIGATION_CONTEXT', payload: context });
  }, []);

  const updatePreferences = React.useCallback((preferences: Partial<AppState['preferences']>) => {
    dispatch({ type: 'UPDATE_PREFERENCES', payload: preferences });
  }, []);

  const contextValue: AppContextType = React.useMemo(() => ({
    state,
    dispatch,
    setCurrentQuery,
    addToQueryHistory,
    addRecentExport,
    setNavigationContext,
    updatePreferences,
  }), [state, dispatch, setCurrentQuery, addToQueryHistory, addRecentExport, setNavigationContext, updatePreferences]);

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
};

// Hook to use the context
export const useAppContext = (): AppContextType => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};

// Hook for navigation context
export const useNavigationContext = () => {
  const { state, setNavigationContext } = useAppContext();
  return {
    navigationContext: state.navigationContext,
    setNavigationContext,
  };
};

// Hook for query management
export const useQueryContext = () => {
  const { state, setCurrentQuery, addToQueryHistory } = useAppContext();
  return {
    currentQuery: state.currentQuery,
    queryHistory: state.queryHistory,
    setCurrentQuery,
    addToQueryHistory,
  };
};

// Hook for preferences
export const usePreferences = () => {
  const { state, updatePreferences } = useAppContext();
  return {
    preferences: state.preferences,
    updatePreferences,
  };
};