import { UserPermissions } from '../store/slices/authSlice';

export interface PermissionsResponse {
  permissions: UserPermissions;
}

export const permissionsApi = {
  getUserPermissions: async (): Promise<PermissionsResponse> => {
    // TODO: Replace with actual permissions endpoint when backend implements it
    // For now, return mock permissions based on user role
    
    // This would be: const response = await apiClient.get('/auth/permissions');
    // return response.data.data;
    
    // Mock implementation
    const mockPermissions: UserPermissions = {
      tables: {
        'users': {
          read: true,
          export: true,
          columns: {
            'id': true,
            'email': true,
            'firstName': true,
            'lastName': true,
            'createdAt': true,
          },
        },
        'orders': {
          read: true,
          export: false,
          columns: {
            'id': true,
            'userId': true,
            'total': true,
            'status': true,
            'createdAt': true,
          },
        },
      },
      maxRowLimit: 1000,
      canExport: true,
      canSaveQueries: true,
    };
    
    return { permissions: mockPermissions };
  },
};