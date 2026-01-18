import { useState, useCallback } from 'react';

interface ConfirmDialogState {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'warning' | 'info';
  onConfirm?: () => void | Promise<void>;
}

export const useConfirmDialog = () => {
  const [state, setState] = useState<ConfirmDialogState>({
    isOpen: false,
    title: '',
    message: '',
  });
  const [loading, setLoading] = useState(false);

  const showConfirmDialog = useCallback((options: Omit<ConfirmDialogState, 'isOpen'>) => {
    setState({
      ...options,
      isOpen: true,
    });
  }, []);

  const hideConfirmDialog = useCallback(() => {
    setState(prev => ({ ...prev, isOpen: false }));
    setLoading(false);
  }, []);

  const handleConfirm = useCallback(async () => {
    if (state.onConfirm) {
      try {
        setLoading(true);
        await state.onConfirm();
        hideConfirmDialog();
      } catch (error) {
        console.error('Confirm action failed:', error);
        setLoading(false);
        // Don't hide dialog on error, let user try again or cancel
      }
    } else {
      hideConfirmDialog();
    }
  }, [state.onConfirm, hideConfirmDialog]);

  return {
    confirmDialogProps: {
      isOpen: state.isOpen,
      title: state.title,
      message: state.message,
      confirmText: state.confirmText,
      cancelText: state.cancelText,
      variant: state.variant,
      loading,
      onClose: hideConfirmDialog,
      onConfirm: handleConfirm,
    },
    showConfirmDialog,
    hideConfirmDialog,
  };
};