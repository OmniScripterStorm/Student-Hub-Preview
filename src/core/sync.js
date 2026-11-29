/** Hash-based OTA shard sync & offline caching engine. */

import { PATHS } from './config.js';
import { idbGet, idbSet } from './idb.js';

async function fetchJSON(url, noStore = false) {
  const res = await fetch(url, noStore ? { cache: 'no-store' } : undefined);
  if (!res.ok) throw new Error(`Failed to fetch ${url} (HTTP ${res.status})`);
  return res.json();
}

/**
 * Fetch remote manifest when online, falling back to IndexedDB when offline.
 * Returns { manifest, updatedShards: string[], offline: boolean }.
 */
export async function syncManifest() {
  const cachedManifest = await idbGet('manifest');

  if (!navigator.onLine) {
    return { manifest: cachedManifest, updatedShards: [], offline: true };
  }

  try {
    const remote = await fetchJSON(`${PATHS.manifest}?_t=${Date.now()}`, true);
    const updatedShards = [];

    if (!cachedManifest || cachedManifest.shards?.sslg?.hash !== remote.shards?.sslg?.hash) {
      updatedShards.push('sslg');
    }
    if (!cachedManifest || cachedManifest.shards?.searchIndex?.hash !== remote.shards?.searchIndex?.hash) {
      updatedShards.push('searchIndex');
    }
    for (const [grade, meta] of Object.entries(remote.shards?.grades || {})) {
      if (cachedManifest?.shards?.grades?.[grade]?.hash !== meta.hash) {
        updatedShards.push(`grade:${grade}`);
      }
    }

    await idbSet('manifest', remote);
    return { manifest: remote, updatedShards, offline: false };
  } catch {
    return { manifest: cachedManifest, updatedShards: [], offline: true };
  }
}

async function loadShard(cacheKey, url, expectedHash) {
  const cached = await idbGet(cacheKey);
  if (cached && (!expectedHash || cached._hash === expectedHash)) {
    return cached.data;
  }
  if (!navigator.onLine && cached) {
    return cached.data;
  }
  const data = await fetchJSON(url);
  await idbSet(cacheKey, { _hash: expectedHash || null, data });
  return data;
}

export async function loadSSLG(manifest) {
  const meta = manifest?.shards?.sslg;
  return loadShard('sslg', meta?.path || PATHS.sslg, meta?.hash);
}

export async function loadGrade(grade, manifest) {
  const meta = manifest?.shards?.grades?.[grade];
  return loadShard(`grade:${grade}`, meta?.path || PATHS.grade(grade), meta?.hash);
}

export async function loadSearchIndex(manifest) {
  const meta = manifest?.shards?.searchIndex;
  return loadShard('searchIndex', meta?.path || PATHS.searchIndex, meta?.hash);
}

/** Pre-cache SSLG + a specific grade shard + search index for offline exam prep. */
export async function pinGradeOffline(grade, manifest) {
  await Promise.all([
    loadSSLG(manifest),
    loadGrade(grade, manifest),
    loadSearchIndex(manifest),
  ]);
}
