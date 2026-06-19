import { useCallback } from 'react';
import { useToastStore } from '../store/toastStore';

export function useToast() {
  const push = useToastStore((s) => s.push);

  return {
    success: useCallback((message) => push({ type: 'success', message }), [push]),
    error: useCallback((message) => push({ type: 'error', message }), [push]),
    info: useCallback((message) => push({ type: 'info', message }), [push]),
  };
}
