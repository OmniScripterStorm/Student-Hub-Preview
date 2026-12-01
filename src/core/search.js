/** Instant client-side search over pre-built search-index.json. */

import { loadSearchIndex } from './sync.js';

let indexCache = null;

export async function ensureSearchIndex(manifest) {
  if (!indexCache) {
    indexCache = await loadSearchIndex(manifest);
  }
  return indexCache;
}

export function resetSearchIndexCache() {
  indexCache = null;
}

/**
 * Search records with lightweight relevance scoring.
 * @param {string} query
 * @param {{ grade?: string, type?: string, limit?: number }} [opts]
 */
export async function searchHub(query, opts = {}, manifest = null) {
  const records = await ensureSearchIndex(manifest);
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const tokens = q.split(/\s+/).filter(Boolean);
  const { grade = 'all', type = 'all', limit = 20 } = opts;
  const results = [];

  for (const rec of records) {
    if (grade !== 'all' && rec.grade !== 'all' && !rec.grade.includes(grade)) continue;
    if (type !== 'all' && rec.type !== type) continue;

    const title = (rec.title || '').toLowerCase();
    const subject = (rec.subject || '').toLowerCase();
    const tags = (rec.tags || []).join(' ').toLowerCase();
    const excerpt = (rec.excerpt || '').toLowerCase();

    let score = 0;
    let matchedAll = true;
    for (const tok of tokens) {
      let tokScore = 0;
      if (title.startsWith(tok)) tokScore += 10;
      else if (title.includes(tok)) tokScore += 6;
      if (tags.includes(tok)) tokScore += 4;
      if (subject.includes(tok)) tokScore += 3;
      if (excerpt.includes(tok)) tokScore += 1;

      if (tokScore === 0) {
        matchedAll = false;
        break;
      }
      score += tokScore;
    }

    if (matchedAll) results.push({ ...rec, score });
  }

  results.sort((a, b) => b.score - a.score);
  return results.slice(0, limit);
}
