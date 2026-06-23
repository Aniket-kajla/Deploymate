import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { STORAGE_KEYS } from '../config/constants';

function syncTokenToStorage(token) {
  if (token) localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
  else localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
}

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,
      setAuth: (user, token) => {
        syncTokenToStorage(token);
        set({ user, token });
      },
      updateUser: (partial) =>
        set((s) => ({
          user: s.user ? { ...s.user, ...partial } : null,
        })),
      logout: () => {
        syncTokenToStorage(null);
        set({ user: null, token: null });
      },
    }),
    {
      name: 'deploymate-auth',
      partialize: (state) => ({ user: state.user, token: state.token }),
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        syncTokenToStorage(state.token ?? null);
      },
    }
  )
);
