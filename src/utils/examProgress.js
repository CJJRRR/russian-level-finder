import { examStorageKey } from "../data/examPapers";

function parse(value, fallback) {
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

export function loadExamResults() {
  if (typeof localStorage === "undefined") return [];
  const value = parse(localStorage.getItem(examStorageKey), []);
  return Array.isArray(value) ? value : [];
}

export function saveExamResult(result) {
  if (typeof localStorage === "undefined") return [];
  const next = [result, ...loadExamResults()].slice(0, 20);
  localStorage.setItem(examStorageKey, JSON.stringify(next));
  return next;
}

export function getLatestExamResult(paperId) {
  return loadExamResults().find((result) => result.paperId === paperId) || null;
}
