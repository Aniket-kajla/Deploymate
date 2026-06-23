import { create } from 'zustand';

let idSeq = 0;

export const useToastStore = create((set) => ({
  toasts: [],
  push: (toast) => {
    const id = ++idSeq;
    const item = { id, type: toast.type ?? 'info', message: toast.message };
    set((s) => ({ toasts: [...s.toasts, item] }));
    const duration = toast.duration ?? 4200;
    if (duration > 0) {
      setTimeout(() => {
        set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
      }, duration);
    }
    return id;
  },
  dismiss: (id) =>
    set((s) => ({
      toasts: s.toasts.filter((t) => t.id !== id),
    })),
}));
