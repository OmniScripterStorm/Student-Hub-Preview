/** Client-side user preferences, bookmarks, and SM-2 spaced repetition state. */

import { GRADES, STORAGE_KEYS } from './config.js';

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function getSelectedGrade() {
  const val = localStorage.getItem(STORAGE_KEYS.grade);
  return GRADES.includes(val) || val === 'all' ? val : 'G11';
}

export function setSelectedGrade(grade) {
  if (GRADES.includes(grade) || grade === 'all') {
    localStorage.setItem(STORAGE_KEYS.grade, grade);
  }
}

export function getTheme() {
  return localStorage.getItem(STORAGE_KEYS.theme) === 'dark' ? 'dark' : 'light';
}

export function setTheme(theme) {
  localStorage.setItem(STORAGE_KEYS.theme, theme === 'dark' ? 'dark' : 'light');
}

export function getBookmarks() {
  return readJSON(STORAGE_KEYS.bookmarks, []);
}

export function toggleBookmark(itemId) {
  const set = new Set(getBookmarks());
  if (set.has(itemId)) set.delete(itemId);
  else set.add(itemId);
  const next = [...set];
  writeJSON(STORAGE_KEYS.bookmarks, next);
  return next;
}

export function getSrsProgress() {
  return readJSON(STORAGE_KEYS.srsProgress, {});
}

/**
 * Compute next SM-2 state without mutating storage.
 * @param {{ reps: number, interval: number, ease: number, dueAt: number } | undefined} prev
 * @param {number} quality - 0 (Still Learning), 3 (Hard), 4 (Got It), 5 (Easy)
 */
function computeNextSrs(prev, quality) {
  const base = prev || { reps: 0, interval: 0, ease: 2.5, dueAt: 0 };
  let { reps, interval, ease } = base;

  if (quality < 3) {
    reps = 0;
    interval = 1;
  } else {
    if (reps === 0) interval = 1;
    else if (reps === 1) interval = 6;
    else interval = Math.round(interval * ease);
    reps += 1;
  }

  ease = Math.max(1.3, ease + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)));
  const dueAt = Date.now() + interval * 86_400_000;
  return { reps, interval, ease: Number(ease.toFixed(2)), dueAt };
}

export function previewReviewInterval(cardId, quality) {
  const all = getSrsProgress();
  return computeNextSrs(all[cardId], quality).interval;
}

/**
 * Update SM-2 spaced-repetition state for a flashcard.
 * @param {string} cardId
 * @param {number} quality - 0 (Still Learning), 3 (Hard), 4 (Got It), 5 (Easy)
 */
export function reviewCard(cardId, quality) {
  const all = getSrsProgress();
  all[cardId] = computeNextSrs(all[cardId], quality);
  writeJSON(STORAGE_KEYS.srsProgress, all);
  return all[cardId];
}

export function restoreCardSrs(cardId, prevState) {
  const all = getSrsProgress();
  if (prevState) all[cardId] = prevState;
  else delete all[cardId];
  writeJSON(STORAGE_KEYS.srsProgress, all);
}

export function resetDeckProgress(deck) {
  const all = getSrsProgress();
  for (const card of deck.cards || []) {
    delete all[card.id];
  }
  writeJSON(STORAGE_KEYS.srsProgress, all);
}

export function getDeckStats(deck) {
  const progress = getSrsProgress();
  const now = Date.now();
  let mastered = 0;
  let due = 0;

  for (const card of deck.cards || []) {
    const state = progress[card.id];
    if (!state) {
      due += 1;
    } else {
      if (state.reps >= 2 && state.interval >= 6) mastered += 1;
      if (state.dueAt <= now) due += 1;
    }
  }
  return { total: (deck.cards || []).length, mastered, due };
}

export function getTestResults() {
  return readJSON(STORAGE_KEYS.testResults, {});
}

export function getTestStats(testId) {
  return getTestResults()[testId] || null;
}

export function saveTestResult(testId, { score, total, pct, missedIds = [] }) {
  const all = getTestResults();
  const prev = all[testId] || { bestPct: 0, lastPct: 0, attempts: 0, missedIds: [] };
  all[testId] = {
    bestPct: Math.max(prev.bestPct, pct),
    lastPct: pct,
    lastScore: score,
    total,
    attempts: prev.attempts + 1,
    missedIds,
    updatedAt: Date.now(),
  };
  writeJSON(STORAGE_KEYS.testResults, all);
  return all[testId];
}
