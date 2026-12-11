// ---------------------------------------------------------------------------
// Demo mode — client-side only, for viewing the panel while the real API is
// unreachable. It NEVER makes a network call and NEVER sends any real
// credentials. All data comes from src/api/mockData.js and lives only in
// memory for the current session.
//
// Demo credentials (shown on the login page as a hint):
//   demo@lourdematha / demo123
//
// Remove this file (and the demo branches in services.js / Login.jsx) before
// production use.
// ---------------------------------------------------------------------------
import { TOKEN_KEY } from './client';

export const DEMO_KEY = 'lm-admin-demo';
export const DEMO_TOKEN = 'demo';
export const DEMO_EMAIL = 'demo@lourdematha';
export const DEMO_PASSWORD = 'demo123';
export const DEMO_NOTE = 'Demo mode — changes are not saved';

export function isDemoMode() {
  try {
    return localStorage.getItem(DEMO_KEY) === '1';
  } catch {
    return false;
  }
}

export function isDemoLogin(email, password) {
  return (
    String(email || '').trim().toLowerCase() === DEMO_EMAIL &&
    String(password || '') === DEMO_PASSWORD
  );
}

export function enableDemoMode() {
  localStorage.setItem(TOKEN_KEY, DEMO_TOKEN);
  localStorage.setItem(DEMO_KEY, '1');
}

export function disableDemoMode() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(DEMO_KEY);
}
