// Safe localStorage helpers for persisting frontend reading state.
// Passwords or sensitive credentials are NEVER stored anywhere.

export const STORAGE_KEYS = {
  FAVORITES: 'bookverse_favorites_v1',
  LIBRARY: 'bookverse_library_v1',
  RECENT_BOOKS: 'bookverse_recent_v1',
  READING_STATS: 'bookverse_reading_stats_v1',
  DEMO_USER: 'bookverse_demo_user_v1',
};

export function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or privacy-mode errors gracefully.
  }
}

export function removeStorage(key) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore errors gracefully.
  }
}

export function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
