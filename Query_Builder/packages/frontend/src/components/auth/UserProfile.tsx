import React, { useState } from 'react';
import { User, LogOut, Settings, Shield } from 'lucide-react';
import { useAppSelector, useAppDispatch } from '../../store/hooks';
import { logout } from '../../store/slices/authSlice';
import { Button } from '../ui/Button';
import { useConfirmDialog } from '../../hooks/useConfirmDialog';

interface UserProfileProps {
  className?: string;
  showFullProfile?: boolean;
}

export const UserProfile: React.FC<UserProfileProps> = ({ 
  className = '', 
  showFullProfile = false 
}) => {
  const dispatch = useAppDispatch();
  const { user, permissions } = useAppSelector((state) => state.auth);
  const [showDropdown, setShowDropdown] = useState(false);
  const { showConfirmDialog } = useConfirmDialog();

  const handleLogout = () => {
    showConfirmDialog({
      title: 'Sign Out',
      message: 'Are you sure you want to sign out of your account?',
      confirmText: 'Sign Out',
      cancelText: 'Cancel',
      variant: 'warning',
      onConfirm: () => {
        dispatch(logout());
      },
    });
  };

  if (!user) {
    return null;
  }

  if (showFullProfile) {
    return (
      <div className={`bg-white rounded-lg shadow p-6 ${className}`}>
        <div className="flex items-center space-x-4 mb-6">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
            <User className="w-8 h-8 text-blue-600" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              {user.firstName} {user.lastName}
            </h2>
            <p className="text-gray-600">{user.email}</p>
            <div className="flex items-center mt-1">
              <Shield className="w-4 h-4 text-gray-400 mr-1" />
              <span className="text-sm text-gray-500">{user.role.name}</span>
            </div>
          </div>
        </div>

        {/* Permissions Summary */}
        {permissions && (
          <div className="border-t pt-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Permissions</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="text-sm font-medium text-gray-700">Max Row Limit</div>
                <div className="text-2xl font-bold text-blue-600">
                  {permissions.maxRowLimit.toLocaleString()}
                </div>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="text-sm font-medium text-gray-700">Table Access</div>
                <div className="text-2xl font-bold text-green-600">
                  {Object.keys(permissions.tables).length}
                </div>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="text-sm font-medium text-gray-700">Export Access</div>
                <div className="text-lg font-semibold">
                  {permissions.canExport ? (
                    <span className="text-green-600">Enabled</span>
                  ) : (
                    <span className="text-red-600">Disabled</span>
                  )}
                </div>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="text-sm font-medium text-gray-700">Save Queries</div>
                <div className="text-lg font-semibold">
                  {permissions.canSaveQueries ? (
                    <span className="text-green-600">Enabled</span>
                  ) : (
                    <span className="text-red-600">Disabled</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="border-t pt-6 mt-6">
          <Button
            variant="outline"
            onClick={handleLogout}
            className="w-full"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </div>
    );
  }

  // Compact dropdown version for header
  return (
    <div className={`relative ${className}`}>
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-100 transition-colors"
      >
        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
          <User className="w-4 h-4 text-blue-600" />
        </div>
        <div className="text-left">
          <div className="text-sm font-medium text-gray-900">
            {user.firstName} {user.lastName}
          </div>
          <div className="text-xs text-gray-500">{user.role.name}</div>
        </div>
      </button>

      {showDropdown && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-10"
            onClick={() => setShowDropdown(false)}
          />
          
          {/* Dropdown Menu */}
          <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-lg border z-20">
            <div className="p-4 border-b">
              <div className="text-sm font-medium text-gray-900">
                {user.firstName} {user.lastName}
              </div>
              <div className="text-sm text-gray-600">{user.email}</div>
              <div className="flex items-center mt-1">
                <Shield className="w-3 h-3 text-gray-400 mr-1" />
                <span className="text-xs text-gray-500">{user.role.name}</span>
              </div>
            </div>
            
            <div className="p-2">
              <button
                onClick={() => {
                  setShowDropdown(false);
                  // TODO: Implement profile settings
                }}
                className="w-full flex items-center px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-md"
              >
                <Settings className="w-4 h-4 mr-3" />
                Profile Settings
              </button>
              
              <button
                onClick={() => {
                  setShowDropdown(false);
                  handleLogout();
                }}
                className="w-full flex items-center px-3 py-2 text-sm text-red-700 hover:bg-red-50 rounded-md"
              >
                <LogOut className="w-4 h-4 mr-3" />
                Sign Out
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};