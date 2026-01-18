import { useCallback } from 'react';
import { useAppDispatch } from '../store/hooks';
import {
  showSuccessNotification,
  showErrorNotification,
  showWarningNotification,
  showInfoNotification,
} from '../store/slices/notificationSlice';

export const useNotifications = () => {
  const dispatch = useAppDispatch();

  const showSuccess = useCallback(
    (title: string, message?: string, duration?: number) => {
      dispatch(showSuccessNotification(title, message, duration));
    },
    [dispatch]
  );

  const showError = useCallback(
    (title: string, message?: string, duration?: number) => {
      dispatch(showErrorNotification(title, message, duration));
    },
    [dispatch]
  );

  const showWarning = useCallback(
    (title: string, message?: string, duration?: number) => {
      dispatch(showWarningNotification(title, message, duration));
    },
    [dispatch]
  );

  const showInfo = useCallback(
    (title: string, message?: string, duration?: number) => {
      dispatch(showInfoNotification(title, message, duration));
    },
    [dispatch]
  );

  return {
    showSuccessNotification: showSuccess,
    showErrorNotification: showError,
    showWarningNotification: showWarning,
    showInfoNotification: showInfo,
    showSuccess,
    showError,
    showWarning,
    showInfo,
  };
};