import { createBrowserRouter, Navigate } from 'react-router-dom';
import { MainLayout } from '../components/layout/MainLayout';
import { DashboardPage } from '../pages/DashboardPage';
import { QueryBuilderPage } from '../pages/QueryBuilderPage';
import { SavedQueriesPage } from '../pages/SavedQueriesPage';
import { ExportsPage } from '../pages/ExportsPage';
import { ErrorPage } from '../pages/ErrorPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate to="/dashboard" replace />,
    errorElement: <ErrorPage />,
  },
  {
    path: '/',
    element: <MainLayout />,
    errorElement: <ErrorPage />,
    children: [
      {
        path: 'dashboard',
        element: <DashboardPage />,
      },
      {
        path: 'query-builder',
        element: <QueryBuilderPage />,
      },
      {
        path: 'saved-queries',
        element: <SavedQueriesPage />,
      },
      {
        path: 'exports',
        element: <ExportsPage />,
      },
    ],
  },
]);