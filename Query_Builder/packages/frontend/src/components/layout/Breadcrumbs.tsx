import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRightIcon, HomeIcon } from 'lucide-react';

interface BreadcrumbItem {
  label: string;
  href?: string;
  current?: boolean;
}

interface BreadcrumbsProps {
  items?: BreadcrumbItem[];
  className?: string;
}

const routeLabels: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/query-builder': 'Query Builder',
  '/saved-queries': 'Saved Queries',
  '/exports': 'Data Exports',
};

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ 
  items, 
  className = '' 
}) => {
  const location = useLocation();
  
  // Generate breadcrumbs from current route if no items provided
  const breadcrumbItems = items || generateBreadcrumbs(location.pathname);

  return (
    <nav className={`flex ${className}`} aria-label="Breadcrumb">
      <ol className="flex items-center space-x-2">
        {/* Home/Dashboard link */}
        <li>
          <Link
            to="/dashboard"
            className="text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Dashboard"
          >
            <HomeIcon className="h-4 w-4" />
          </Link>
        </li>

        {breadcrumbItems.map((item, index) => (
          <li key={index} className="flex items-center">
            <ChevronRightIcon className="h-4 w-4 text-gray-300 mx-2" />
            {item.href && !item.current ? (
              <Link
                to={item.href}
                className="text-sm font-medium text-gray-500 hover:text-gray-700 transition-colors"
              >
                {item.label}
              </Link>
            ) : (
              <span
                className={`text-sm font-medium ${
                  item.current ? 'text-gray-900' : 'text-gray-500'
                }`}
                aria-current={item.current ? 'page' : undefined}
              >
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
};

function generateBreadcrumbs(pathname: string): BreadcrumbItem[] {
  const segments = pathname.split('/').filter(Boolean);
  const breadcrumbs: BreadcrumbItem[] = [];

  segments.forEach((segment, index) => {
    const path = '/' + segments.slice(0, index + 1).join('/');
    const isLast = index === segments.length - 1;
    
    if (routeLabels[path]) {
      breadcrumbs.push({
        label: routeLabels[path],
        href: isLast ? undefined : path,
        current: isLast,
      });
    }
  });

  return breadcrumbs;
}