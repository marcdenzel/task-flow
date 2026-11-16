// Tiny pub/sub so the axios interceptor (services/api.js) can notify the
// RateLimitProvider without importing React/context.
let handler = null;

export function registerRateLimitHandler(fn) {
  handler = fn;
  return () => {
    if (handler === fn) handler = null;
  };
}

export function emitRateLimit(payload) {
  if (typeof handler === 'function') handler(payload);
}
