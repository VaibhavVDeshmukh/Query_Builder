import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { clsx } from 'clsx';
import { 
  Home, 
  Search, 
  BookmarkPlus, 
  Download 
} from 'lucide-react';

interface NavigationItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
  shortcut?: string;
}

interface NavigationProps {
  onItemClick?: () => void;
}

const navigation: NavigationItem[] = [
  { 
    name: 'Dashboard', 
    href: '/dashboard', 
    icon: Home,
    description: 'Overview and quick actions',
    shortcut: 'Alt+D'
  },
  { 
    name: 'Query Builder', 
    href: '/query-builder', 
    icon: Search,
    description: 'Build and execute queries',
    shortcut: 'Alt+Q'
  },
  { 
    name: 'Saved Queries', 
    href: '/saved-queries', 
    icon: BookmarkPlus,
    description: 'Manage saved queries',
    shortcut: 'Alt+S'
  },
  { 
    name: 'Exports', 
    href: '/exports', 
    icon: Download,
    description: 'Export history and downloads',
    shortcut: 'Alt+E'
  },
];

export const Navigation: React.FC<NavigationProps> = ({ onItemClick }) => {
  const location = useLocation();

  // Keyboard navigation handler
  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.altKey) {
        switch (event.key.toLowerCase()) {
          case 'd':
            event.preventDefault();
            window.location.href = '/dashboard';
            break;
          case 'q':
            event.preventDefault();
            window.location.href = '/query-builder';
            break;
          case 's':
            event.preventDefault();
            window.location.href = '/saved-queries';
            break;
          case 'e':
            event.preventDefault();
            window.location.href = '/exports';
            break;
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <nav 
      className="bg-white lg:bg-gray-50 border-r border-gray-200 w-64 min-h-screen shadow-lg lg:shadow-none" 
      role="navigation" 
      aria-label="Main navigation"
    >
      <div className="p-4">
        {/* Logo/Brand area for mobile */}
        <div className="lg:hidden mb-6 pt-8">
          <h2 className="text-lg font-semibold text-gray-900">Query Builder</h2>
        </div>

        <ul className="space-y-2" role="list">
          {navigation.map((item) => {
            const isActive = location.pathname === item.href;
            
            return (
              <li key={item.name}>
                <NavLink
                  to={item.href}
                  onClick={onItemClick}
                  className={({ isActive }) =>
                    clsx(
                      'flex items-center px-3 py-3 sm:py-2 text-sm font-medium rounded-md transition-colors duration-200 group',
                      'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2',
                      'hover:bg-gray-100 active:bg-gray-200',
                      isActive
                        ? 'bg-blue-100 text-blue-700 border-r-2 border-blue-700'
                        : 'text-gray-700 hover:text-gray-900'
                    )
                  }
                  aria-current={isActive ? 'page' : undefined}
                  title={`${item.description} (${item.shortcut})`}
                >
                  {({ isActive }) => (
                    <>
                      <item.icon
                        className={clsx(
                          'mr-3 h-5 w-5 transition-colors flex-shrink-0',
                          isActive ? 'text-blue-700' : 'text-gray-400 group-hover:text-gray-600'
                        )}
                        aria-hidden="true"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="truncate">{item.name}</div>
                        <div className="text-xs text-gray-500 group-hover:text-gray-600 truncate lg:block hidden">
                          {item.description}
                        </div>
                      </div>
                      {item.shortcut && (
                        <span className="text-xs text-gray-400 ml-2 opacity-0 group-hover:opacity-100 transition-opacity hidden lg:block">
                          {item.shortcut}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              </li>
            );
          })}
        </ul>

        {/* Navigation Help - Desktop only */}
        <div className="mt-8 p-3 bg-blue-50 rounded-lg border border-blue-200 hidden lg:block">
          <h3 className="text-xs font-semibold text-blue-900 mb-2">Keyboard Shortcuts</h3>
          <div className="space-y-1 text-xs text-blue-700">
            <div>Alt + D: Dashboard</div>
            <div>Alt + Q: Query Builder</div>
            <div>Alt + S: Saved Queries</div>
            <div>Alt + E: Exports</div>
          </div>
        </div>

        {/* Mobile-specific help */}
        <div className="mt-8 p-3 bg-gray-100 rounded-lg lg:hidden">
          <h3 className="text-xs font-semibold text-gray-900 mb-2">Quick Access</h3>
          <p className="text-xs text-gray-600">
            Tap any menu item to navigate. Use keyboard shortcuts on desktop.
          </p>
        </div>
      </div>
    </nav>
  );
};