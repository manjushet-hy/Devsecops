/**
 * Safe LocalStorage Utility
 * Wraps browser storage operations in try/catch with in-memory fallbacks
 * to guarantee resilience when cookies/storage are disabled or in private browsing modes.
 */

// In-memory fallback dictionary if localStorage throws SecurityError or QuotaExceededError
const memoryFallback: Record<string, string> = {};

export const safeStorage = {
  getItem: (key: string): string | null => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        return window.localStorage.getItem(key);
      }
    } catch (err) {
      console.warn(`[storage] Unable to read '${key}' from localStorage:`, err);
    }
    return memoryFallback[key] ?? null;
  },

  setItem: (key: string, value: string): void => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(key, value);
        return;
      }
    } catch (err) {
      console.warn(`[storage] Unable to persist '${key}' to localStorage:`, err);
    }
    memoryFallback[key] = value;
  },

  removeItem: (key: string): void => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(key);
        return;
      }
    } catch (err) {
      console.warn(`[storage] Unable to remove '${key}' from localStorage:`, err);
    }
    delete memoryFallback[key];
  },
};

