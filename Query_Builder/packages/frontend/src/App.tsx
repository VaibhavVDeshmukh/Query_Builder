import { RouterProvider } from 'react-router-dom';
import { Provider } from 'react-redux';
import { QueryClientProvider } from '@tanstack/react-query';
import { store } from './store';
import { queryClient, preloadCriticalData } from './lib/react-query';
import { router } from './router';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { ToastContainer } from './components/ui/ToastContainer';
import { AppProvider } from './contexts/AppContext';
import { useEffect } from 'react';

function App() {
  // Preload critical data on app start
  useEffect(() => {
    preloadCriticalData();
  }, []);

  return (
    <ErrorBoundary>
      <Provider store={store}>
        <QueryClientProvider client={queryClient}>
          <AppProvider>
            <RouterProvider router={router} />
            <ToastContainer />
          </AppProvider>
        </QueryClientProvider>
      </Provider>
    </ErrorBoundary>
  );
}

export default App;
