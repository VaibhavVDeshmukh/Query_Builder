import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
  duration?: number; // in milliseconds, 0 means persistent
  timestamp: number;
}

interface NotificationState {
  notifications: Notification[];
}

const initialState: NotificationState = {
  notifications: [],
};

const notificationSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    addNotification: (state, action: PayloadAction<Omit<Notification, 'id' | 'timestamp'>>) => {
      const notification: Notification = {
        ...action.payload,
        id: `notification-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        timestamp: Date.now(),
        duration: action.payload.duration ?? 5000, // Default 5 seconds
      };
      state.notifications.push(notification);
    },
    
    removeNotification: (state, action: PayloadAction<string>) => {
      state.notifications = state.notifications.filter(
        (notification) => notification.id !== action.payload
      );
    },
    
    clearAllNotifications: (state) => {
      state.notifications = [];
    },
  },
});

export const { addNotification, removeNotification, clearAllNotifications } = notificationSlice.actions;

// Helper action creators
export const showSuccessNotification = (title: string, message?: string, duration?: number) =>
  addNotification({ type: 'success', title, message, duration });

export const showErrorNotification = (title: string, message?: string, duration?: number) =>
  addNotification({ type: 'error', title, message, duration });

export const showWarningNotification = (title: string, message?: string, duration?: number) =>
  addNotification({ type: 'warning', title, message, duration });

export const showInfoNotification = (title: string, message?: string, duration?: number) =>
  addNotification({ type: 'info', title, message, duration });

export default notificationSlice.reducer;