/**
 * Wrong-answer store and attempt history.
 * - Attempts: capped at 2000, records every answered question.
 * - Wrong answers: deduped by question ID, metadata updated on repeated mistakes.
 * - Never stores full copyrighted text — only question ID + metadata.
 */
import { readStore, writeStore } from "./storage";

const ATTEMPTS_KEY = "russian-c1-attempts";
const WRONG_KEY = "russian-c1-wrong-answers";
const ATTEMPTS_CAP = 2000;
const WRONG_CAP = 500;

// ── Attempt History ──────────────────────────────────────────────

export function loadAttempts() {
  const data = readStore(ATTEMPTS_KEY, []);
  return Array.isArray(data) ? data : [];
}

/**
 * Record a single attempt. Called after each question answer in TrainingBank.
 * @param {Object} attempt - { questionId, selectedAnswer, correctAnswer, isCorrect, caseId, topic, level, source, bank }
 */
export function recordAttempt(attempt) {
  const all = loadAttempts();
  all.push({ ...attempt, timestamp: Date.now() });
  // Cap growth
  const capped = all.length > ATTEMPTS_CAP ? all.slice(all.length - ATTEMPTS_CAP) : all;
  writeStore(ATTEMPTS_KEY, capped);
  return capped;
}

// ── Wrong Answer Store ───────────────────────────────────────────

export function loadWrongAnswers() {
  const data = readStore(WRONG_KEY, {});
  return typeof data === "object" && data !== null ? data : {};
}

/**
 * Add or update a wrong answer entry. Deduped by questionId.
 * @param {Object} entry - { questionId, selectedAnswer, correctAnswer, caseId, topic, level, source, bank }
 */
export function addWrongAnswer(entry) {
  const store = loadWrongAnswers();
  const existing = store[entry.questionId];
  if (existing) {
    store[entry.questionId] = {
      ...existing,
      selectedAnswer: entry.selectedAnswer,
      mistakeCount: (existing.mistakeCount || 1) + 1,
      lastWrongAt: Date.now(),
      lastSelectedAnswer: entry.selectedAnswer,
    };
  } else {
    store[entry.questionId] = {
      questionId: entry.questionId,
      correctAnswer: entry.correctAnswer,
      caseId: entry.caseId || null,
      topic: entry.topic || null,
      level: entry.level || null,
      source: entry.source || null,
      bank: entry.bank || null,
      firstWrongAt: Date.now(),
      lastWrongAt: Date.now(),
      lastSelectedAnswer: entry.selectedAnswer,
      mistakeCount: 1,
      reviewCount: 0,
      lastReviewedAt: null,
    };
  }
  // Cap growth — drop oldest entries
  const keys = Object.keys(store);
  if (keys.length > WRONG_CAP) {
    const sorted = keys.sort(
      (a, b) => (store[a].lastWrongAt || 0) - (store[b].lastWrongAt || 0)
    );
    const toRemove = sorted.slice(0, sorted.length - WRONG_CAP);
    toRemove.forEach((k) => delete store[k]);
  }
  writeStore(WRONG_KEY, store);
  return store;
}

/**
 * Mark a wrong answer as reviewed (user re-answered it).
 */
export function markReviewed(questionId) {
  const store = loadWrongAnswers();
  if (store[questionId]) {
    store[questionId].reviewCount = (store[questionId].reviewCount || 0) + 1;
    store[questionId].lastReviewedAt = Date.now();
    writeStore(WRONG_KEY, store);
  }
  return store;
}

/**
 * Remove a wrong answer (user mastered it).
 */
export function removeWrongAnswer(questionId) {
  const store = loadWrongAnswers();
  delete store[questionId];
  writeStore(WRONG_KEY, store);
  return store;
}

/**
 * Get wrong answers as an array, sorted by most recent first.
 */
export function getWrongAnswerList() {
  const store = loadWrongAnswers();
  return Object.values(store).sort((a, b) => (b.lastWrongAt || 0) - (a.lastWrongAt || 0));
}

/**
 * Get weak-point stats aggregated by caseId and topic.
 * Returns { byCase: { caseId: { total, wrong, accuracy } }, byTopic: { ... } }
 */
export function getWeakPointStats() {
  const attempts = loadAttempts();
  const byCase = {};
  const byTopic = {};

  attempts.forEach((a) => {
    if (a.caseId) {
      if (!byCase[a.caseId]) byCase[a.caseId] = { total: 0, wrong: 0 };
      byCase[a.caseId].total++;
      if (!a.isCorrect) byCase[a.caseId].wrong++;
    }
    if (a.topic) {
      if (!byTopic[a.topic]) byTopic[a.topic] = { total: 0, wrong: 0 };
      byTopic[a.topic].total++;
      if (!a.isCorrect) byTopic[a.topic].wrong++;
    }
  });

  // Compute accuracy and sort by weakness
  const caseStats = Object.entries(byCase)
    .map(([caseId, data]) => ({
      caseId,
      total: data.total,
      wrong: data.wrong,
      accuracy: data.total > 0 ? (data.total - data.wrong) / data.total : 1,
    }))
    .sort((a, b) => a.accuracy - b.accuracy);

  const topicStats = Object.entries(byTopic)
    .map(([topic, data]) => ({
      topic,
      total: data.total,
      wrong: data.wrong,
      accuracy: data.total > 0 ? (data.total - data.wrong) / data.total : 1,
    }))
    .sort((a, b) => a.accuracy - b.accuracy);

  return { byCase: caseStats, byTopic: topicStats };
}
