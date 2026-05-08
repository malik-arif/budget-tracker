import { create } from 'zustand';

export type ToastType = 'error' | 'success' | 'info';

interface ToastState {
  visible: boolean;
  message: string;
  type: ToastType;
  show: (message: string, type?: ToastType) => void;
  hide: () => void;
}

export const useToastStore = create<ToastState>((set) => ({
  visible: false,
  message: '',
  type: 'error',

  show: (message, type = 'error') =>
    set({ visible: true, message, type }),

  hide: () =>
    set({ visible: false, message: '', type: 'error' }),
}));
