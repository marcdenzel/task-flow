/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { registerRateLimitHandler } from '../services/rateLimitEvents.js';

const RateLimitContext = createContext(null);

export function RateLimitProvider({ children }) {
  const [state, setState] = useState({
    open: false,
    message: '',
    retryAfter: 10,
    onRetry: null,
    severity: 'warning',
  });

  const openRateLimit = useCallback((options = {}) => {
    setState({
      open: true,
      message: options.message || 'Too many requests. Please try again in a moment.',
      retryAfter: Number.isFinite(options.retryAfter) ? options.retryAfter : 10,
      onRetry: typeof options.onRetry === 'function' ? options.onRetry : null,
      severity: options.severity || 'warning',
    });
  }, []);

  const closeRateLimit = useCallback(() => {
    setState((prev) => ({ ...prev, open: false }));
  }, []);

  useEffect(() => {
    const unregister = registerRateLimitHandler((payload) => {
      openRateLimit({
        message: payload?.message,
        retryAfter: payload?.retryAfter,
        onRetry: payload?.onRetry,
        severity: payload?.severity,
      });
    });
    return unregister;
  }, [openRateLimit]);

  return (
    <RateLimitContext.Provider value={{ openRateLimit, closeRateLimit, state }}>
      {children}
    </RateLimitContext.Provider>
  );
}

export function useRateLimit() {
  const ctx = useContext(RateLimitContext);
  if (!ctx) {
    throw new Error('useRateLimit must be used within a RateLimitProvider');
  }
  return ctx;
}
