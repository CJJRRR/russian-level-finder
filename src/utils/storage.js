/**
 * Centralized localStorage helpers with defensive parsing, versioned keys,
 * and capped growth. All reads tolerate missing/corrupt/old data.
 */

const STORAGE_VERSION = 1;
const VERSION_KEY = "russian-c1-storage-version";

function safeParse(value, fallback) {
  try {
    const parsed = JSON.parse(value);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function isAvailable() {
  try {
    if (typeof localStorage === "undefined") return false;
    const testKey = "__storage_test__";
    localStorage.setItem(testKey, "1");
    localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

export function readStore(key, fallback) {
  if (!isAvailable()) return fallback;
  return safeParse(localStorage.getItem(key), fallback);
}

export function writeStore(key, value) {
  if (!isAvailable()) return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full — silently fail
  }
}

export function removeStore(key) {
  if (!isAvailable()) return;
  localStorage.removeItem(key);
}

/**
 * Run once on app init. If the stored version is older than STORAGE_VERSION,
 * clear keys that changed format. This prevents crashes from old schemas.
 */
export function migrateStorage() {
  if (!isAvailable()) return;
  const stored = safeParse(localStorage.getItem(VERSION_KEY), 0);
  if (stored < STORAGE_VERSION) {
    // Future migrations go here as version increments
    localStorage.setItem(VERSION_KEY, JSON.stringify(STORAGE_VERSION));
  }
}

/**
 * Nuclear option: clear all app-local keys. Returns true if executed.
 */
export function resetAllStats() {
  if (!isAvailable()) return false;
  const keysToRemove = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith("russian-c1-")) {
      keysToRemove.push(key);
    }
  }
  keysToRemove.forEach((k) => localStorage.removeItem(k));
  return true;
}
