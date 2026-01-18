import React from 'react';
import { useRouteError, Link } from 'react-router-dom';

export const ErrorPage: React.FC = () => {
  const error = useRouteError() as any;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 text-center">
        <div>
          <h1 className="text-6xl font-bold text-gray-900">
            {error?.status || '500'}
          </h1>
          <h2 className="mt-2 text-3xl font-bold text-gray-900">
            {error?.status === 404 ? 'Page Not Found' : 'Something went wrong'}
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            {error?.statusText || error?.message || 'An unexpected error occurred'}
          </p>
        </div>
        
        <div className="space-y-4">
          <Link
            to="/dashboard"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Go to Dashboard
          </Link>
          
          <div>
            <button
              onClick={() => window.location.reload()}
              className="text-blue-600 hover:text-blue-500 text-sm font-medium"
            >
              Try again
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};