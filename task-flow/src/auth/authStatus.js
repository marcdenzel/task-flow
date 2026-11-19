// TODO: replace this with your own auth state / JWT check.
// This module is the single integration point used by ProtectedRoute, Login and
// Register, so you only have to change this file to plug in your token storage.
//
// The default assumes a token kept in localStorage under "tf-token" and sets a
// `tf-auth-change` event whenever it changes (dispatch it after login/logout):
//   window.dispatchEvent(new Event('tf-auth-change'));

export const TOKEN_KEY = 'tf-token';
export const AUTH_CHANGE_EVENT = 'tf-auth-change';

export function readToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    // Storage can throw in private mode or when storage is blocked.
    return null;
  }
}

export function isAuthenticated() {
  return Boolean(readToken());
}

export function clearAuth() {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore — nothing sensible to do if storage is unavailable
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
  }
}

/** Subscribe to auth changes. Returns an unsubscribe function. */
export function onAuthChange(callback) {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener(AUTH_CHANGE_EVENT, callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener(AUTH_CHANGE_EVENT, callback);
    window.removeEventListener('storage', callback);
  };
}
