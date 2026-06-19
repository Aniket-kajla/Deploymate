import { SESSION_KEYS } from '../config/constants';

const BLOCKED = new Set(['/login', '/signup']);

function isAllowedPath(p) {
  return typeof p === 'string' && p.startsWith('/') && p !== '/' && !BLOCKED.has(p);
}

/**
 * Where to send the user after auth. Prefers saved deep-link from session (set when hitting a protected route).
 */
export function getPostAuthDestination(locationFrom, { consumeSession = false } = {}) {
  let sessionPath = sessionStorage.getItem(SESSION_KEYS.NEXT_PATH);
  if (consumeSession && sessionPath) {
    sessionStorage.removeItem(SESSION_KEYS.NEXT_PATH);
  }
  if (isAllowedPath(sessionPath)) return sessionPath;
  if (isAllowedPath(locationFrom)) return locationFrom;
  return '/dashboard';
}
