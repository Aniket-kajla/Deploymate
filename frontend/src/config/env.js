/**
 * Centralized env access. Vite exposes only VITE_* variables to the client.
 */
const rawBase = import.meta.env.VITE_API_BASE_URL ?? '';
export const API_BASE_URL = rawBase.replace(/\/$/, '');

export const USE_MOCK =
  String(import.meta.env.VITE_USE_MOCK ?? 'false').toLowerCase() === 'true';

export const isDev = import.meta.env.DEV;
