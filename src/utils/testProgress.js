/**
 * Persists the in-progress level test (grammar→vocab→reading→writing)
 * so the user can resume after a browser refresh.
 */
import { readStore, writeStore, removeStore } from "./storage";

const KEY = "russian-c1-test-progress";

export function saveTestProgress({ page, results }) {
  writeStore(KEY, { page, results, savedAt: Date.now() });
}

export function loadTestProgress() {
  const data = readStore(KEY, null);
  if (!data || typeof data !== "object") return null;
  if (!data.page || typeof data.page !== "string") return null;
  if (!data.results || typeof data.results !== "object") return null;
  // Validate it's a resumable state (not "home" or "results" which are terminal)
  if (data.page === "home" || data.page === "results") {
    removeStore(KEY);
    return null;
  }
  return data;
}

export function clearTestProgress() {
  removeStore(KEY);
}
