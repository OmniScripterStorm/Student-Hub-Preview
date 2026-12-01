/**
 * TagSci Student Hub — Admin API & KV Content Worker
 *
 * - Serves /data/* from Cloudflare KV when newer than static ASSETS (instant updates)
 * - Passcode auth (rate-limited, constant-time verified) + HMAC session tokens
 * - Single-commit Git Trees API with [skip ci] + immediate KV shard compilation
 */

import {
  GRADES,
  compileDeckFromJson,
  compileGuidebookFromMd,
  compileReviewerFromMd,
  markdownToHtml,
  rebuildSubjects,
  sha256Prefix,
} from './compiler.js';

const TOKEN_TTL_SECONDS = 4 * 60 * 60; // 4 hours
const MAX_LOGIN_ATTEMPTS = 8;
const LOGIN_WINDOW_SECONDS = 15 * 60; // 15 minutes

const DEFAULT_ALLOWED_ORIGINS = [
  'https://omniscripterstorm.github.io',
  'https://student-hub.tagsci.workers.dev',
  'http://localhost:8000',
  'http://127.0.0.1:8000',
  'http://localhost:5500',
  'http://127.0.0.1:5500',
  'http://localhost:3000',
  'http://127.0.0.1:3000',
];

const ALLOWED_PATH_PATTERNS = [
  /^content\/grades\/g(?:7|8|9|10|11|12)\/[a-z0-9][a-z0-9._-]*\.(?:md|json)$/,
  /^content\/sslg\/(?:announcements|calendar|committees)\.json$/,
  /^content\/sslg\/guidebook\.md$/,
];

function isAllowedPath(path) {
  if (typeof path !== 'string' || path.includes('..') || path.startsWith('/')) return false;
  return ALLOWED_PATH_PATTERNS.some((re) => re.test(path));
}

function getCorsHeaders(request, env) {
  const origin = request.headers.get('Origin') || '';
  const configured = (env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const allowlist = configured.length ? configured : DEFAULT_ALLOWED_ORIGINS;
  const allowedOrigin = allowlist.includes(origin) ? origin : allowlist[0];

  return {
    'Access-Control-Allow-Origin': allowedOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function jsonResponse(data, status, corsHeaders, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...corsHeaders,
      ...extraHeaders,
    },
  });
}

function toBase64Url(bytes) {
  let bin = '';
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  for (let i = 0; i < arr.length; i++) bin += String.fromCharCode(arr[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(str) {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const bin = atob(padded);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

function decodeUtf8Base64(b64) {
  const clean = b64.replace(/\s+/g, '');
  const bin = atob(clean);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

async function sha256Bytes(text) {
  const data = new TextEncoder().encode(text);
  return new Uint8Array(await crypto.subtle.digest('SHA-256', data));
}

async function verifyPasscode(input, expected) {
  if (typeof input !== 'string' || typeof expected !== 'string' || !input || !expected) {
    return false;
  }
  const [a, b] = await Promise.all([sha256Bytes(input), sha256Bytes(expected)]);
  return crypto.subtle.timingSafeEqual(a, b);
}

async function getSigningKey(env) {
  const secret = env.SESSION_SECRET || `tsh-fallback:${env.ADMIN_PASSCODE || ''}`;
  return crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

async function signToken(payload, env) {
  const key = await getSigningKey(env);
  const body = toBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(body));
  return `${body}.${toBase64Url(sig)}`;
}

async function verifyToken(token, env) {
  if (!token || !token.includes('.')) return null;
  const [body, sigB64] = token.split('.', 2);
  if (!body || !sigB64) return null;

  const key = await getSigningKey(env);
  const valid = await crypto.subtle.verify(
    'HMAC',
    key,
    fromBase64Url(sigB64),
    new TextEncoder().encode(body)
  );
  if (!valid) return null;

  const payload = JSON.parse(new TextDecoder().decode(fromBase64Url(body)));
  if (!payload.exp || Date.now() >= payload.exp * 1000) return null;
  return payload;
}

async function requireAuth(request, env) {
  const auth = request.headers.get('Authorization') || '';
  if (!auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  return verifyToken(token, env);
}

async function checkRateLimit(ip) {
  const cache = caches.default;
  const key = new Request(`https://rate-limit.internal/login/${encodeURIComponent(ip)}`);
  const hit = await cache.match(key);
  const count = hit ? Number(await hit.text()) : 0;
  return { count, limited: count >= MAX_LOGIN_ATTEMPTS, key, cache };
}

async function recordFailedAttempt(rateState) {
  const next = rateState.count + 1;
  await rateState.cache.put(
    rateState.key,
    new Response(String(next), {
      headers: { 'Cache-Control': `max-age=${LOGIN_WINDOW_SECONDS}` },
    })
  );
}

/* -------------------- GitHub API Helpers -------------------- */

async function githubFetch(env, apiPath, options = {}) {
  const repo = env.GITHUB_REPO || 'OmniScripterStorm/Student-Hub';
  const url = `https://api.github.com/repos/${repo}${apiPath}`;
  return fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${env.GITHUB_TOKEN}`,
      Accept: 'application/vnd.github+json',
      'User-Agent': 'TagSci-Student-Hub-Worker/1.1',
      ...(options.headers || {}),
    },
  });
}

async function getFileFromGitHub(env, path) {
  const branch = env.GITHUB_BRANCH || 'main';
  const res = await githubFetch(env, `/contents/${path}?ref=${encodeURIComponent(branch)}`);
  if (res.status === 404) return null;
  if (!res.ok) {
    throw new Error(`GitHub GET ${path} failed (${res.status}): ${await res.text()}`);
  }
  const data = await res.json();
  return {
    path: data.path,
    sha: data.sha,
    content: decodeUtf8Base64(data.content || ''),
  };
}

/** Commit all updates and deletes in a single Git commit (with [skip ci] when KV handles serving). */
async function commitBatchToGitHub(env, updates, deletes, message) {
  const branch = env.GITHUB_BRANCH || 'main';
  const refRes = await githubFetch(env, `/git/ref/heads/${encodeURIComponent(branch)}`);
  if (!refRes.ok) throw new Error(`GitHub ref lookup failed (${refRes.status}): ${await refRes.text()}`);
  const baseCommitSha = (await refRes.json()).object.sha;

  const commitRes = await githubFetch(env, `/git/commits/${baseCommitSha}`);
  if (!commitRes.ok) throw new Error(`GitHub commit lookup failed (${commitRes.status})`);
  const baseTreeSha = (await commitRes.json()).tree.sha;

  const tree = [
    ...updates.map((u) => ({
      path: u.path,
      mode: '100644',
      type: 'blob',
      content: u.content,
    })),
    ...deletes.map((d) => ({
      path: d.path,
      mode: '100644',
      type: 'blob',
      sha: null,
    })),
  ];

  const treeRes = await githubFetch(env, '/git/trees', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ base_tree: baseTreeSha, tree }),
  });
  if (!treeRes.ok) throw new Error(`GitHub create tree failed (${treeRes.status}): ${await treeRes.text()}`);
  const newTreeSha = (await treeRes.json()).sha;

  const skipSuffix = env.CONTENT_KV ? ' [skip ci]' : '';
  const commitMsg = message || `content: update ${updates.length + deletes.length} file(s) via Admin Studio${skipSuffix}`;

  const newCommitRes = await githubFetch(env, '/git/commits', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: commitMsg,
      tree: newTreeSha,
      parents: [baseCommitSha],
    }),
  });
  if (!newCommitRes.ok) throw new Error(`GitHub create commit failed (${newCommitRes.status})`);
  const newCommit = await newCommitRes.json();

  const patchRes = await githubFetch(env, `/git/refs/heads/${encodeURIComponent(branch)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sha: newCommit.sha }),
  });
  if (!patchRes.ok) throw new Error(`GitHub update ref failed (${patchRes.status}): ${await patchRes.text()}`);

  return { sha: newCommit.sha, htmlUrl: newCommit.html_url };
}

/* -------------------- KV Data Layer (Newest-Wins vs ASSETS) -------------------- */

async function fetchJsonFromAssets(request, env, assetPath) {
  if (!env.ASSETS) return null;
  const assetUrl = new URL(assetPath, request.url);
  const res = await env.ASSETS.fetch(new Request(assetUrl.toString()));
  if (!res.ok) return null;
  return res.json();
}

async function shouldUseKv(request, env) {
  if (!env.CONTENT_KV) return false;
  const [kvManifest, assetManifest] = await Promise.all([
    env.CONTENT_KV.get('data/manifest.json', 'json'),
    fetchJsonFromAssets(request, env, '/data/manifest.json'),
  ]);
  if (!kvManifest) return false;
  if (!assetManifest) return true;
  return (kvManifest.generatedAt || '') >= (assetManifest.generatedAt || '');
}

async function readActiveJson(request, env, dataPath, preferKv) {
  if (preferKv && env.CONTENT_KV) {
    const fromKv = await env.CONTENT_KV.get(dataPath.replace(/^\//, ''), 'json');
    if (fromKv) return fromKv;
  }
  return fetchJsonFromAssets(request, env, dataPath.startsWith('/') ? dataPath : `/${dataPath}`);
}

function upsertSearchRecord(searchIndex, record) {
  const idx = searchIndex.findIndex((r) => r.id === record.id && r.type === record.type);
  if (idx >= 0) searchIndex[idx] = record;
  else searchIndex.push(record);
}

async function writeShardToKv(env, kvKey, payload) {
  const raw = JSON.stringify(payload);
  await env.CONTENT_KV.put(kvKey, raw);
  return {
    hash: await sha256Prefix(raw),
    bytes: new TextEncoder().encode(raw).length,
  };
}

async function syncChangesToKv(request, env, updates, deletes) {
  if (!env.CONTENT_KV) return null;

  const preferKv = await shouldUseKv(request, env);
  const manifest = (await readActiveJson(request, env, '/data/manifest.json', preferKv)) || {
    schemaVersion: 1,
    generatedAt: '',
    buildHash: '',
    shards: { sslg: {}, searchIndex: {}, grades: {} },
  };
  let searchIndex = (await readActiveJson(request, env, '/data/search-index.json', preferKv)) || [];

  let sslgDirty = false;
  let sslg = null;
  const dirtyGrades = new Map();

  async function ensureSslg() {
    if (!sslg) {
      sslg = (await readActiveJson(request, env, '/data/sslg.json', preferKv)) || {
        schemaVersion: 1,
        announcements: [],
        calendar: [],
        guidebook: { title: 'Student Guidebook', updatedAt: '', sections: [] },
        committees: [],
      };
    }
    return sslg;
  }

  async function ensureGrade(grade) {
    if (!dirtyGrades.has(grade)) {
      const existing = (await readActiveJson(request, env, `/data/grades/${grade.toLowerCase()}.json`, preferKv)) || {
        schemaVersion: 1,
        grade,
        subjects: [],
        reviewers: [],
        flashcardDecks: [],
      };
      dirtyGrades.set(grade, existing);
    }
    return dirtyGrades.get(grade);
  }

  for (const u of updates) {
    const gradeMatch = u.path.match(/^content\/grades\/(g\d+)\/([^/]+)$/);
    if (gradeMatch) {
      const grade = gradeMatch[1].toUpperCase();
      const filename = gradeMatch[2];
      const shard = await ensureGrade(grade);

      if (filename.endsWith('.md')) {
        const { reviewer, searchRecord } = compileReviewerFromMd(u.content, u.path);
        const idx = shard.reviewers.findIndex((r) => r.id === reviewer.id);
        if (idx >= 0) shard.reviewers[idx] = reviewer;
        else shard.reviewers.push(reviewer);
        upsertSearchRecord(searchIndex, searchRecord);
      } else if (filename.endsWith('.json')) {
        const { deck, searchRecord } = compileDeckFromJson(u.content, u.path);
        const idx = shard.flashcardDecks.findIndex((d) => d.id === deck.id);
        if (idx >= 0) shard.flashcardDecks[idx] = deck;
        else shard.flashcardDecks.push(deck);
        upsertSearchRecord(searchIndex, searchRecord);
      }
      shard.subjects = rebuildSubjects(shard.reviewers, shard.flashcardDecks);
      continue;
    }

    if (u.path === 'content/sslg/announcements.json') {
      const s = await ensureSslg();
      const list = JSON.parse(u.content);
      s.announcements = list.map((item) => ({
        ...item,
        bodyHtml: markdownToHtml(item.body || item.summary || ''),
      }));
      searchIndex = searchIndex.filter((r) => r.type !== 'announcement');
      for (const item of s.announcements) {
        searchIndex.push({
          id: item.id,
          type: 'announcement',
          grade: 'all',
          subject: item.category || 'SSLG',
          title: item.title,
          tags: [String(item.category || 'sslg').toLowerCase()],
          excerpt: item.summary || '',
          route: `#/sslg/announcement/${item.id}`,
        });
      }
      sslgDirty = true;
    } else if (u.path === 'content/sslg/calendar.json') {
      const s = await ensureSslg();
      s.calendar = JSON.parse(u.content);
      searchIndex = searchIndex.filter((r) => r.type !== 'event');
      for (const evt of s.calendar) {
        searchIndex.push({
          id: evt.id,
          type: 'event',
          grade: (evt.grades || ['all']).join(','),
          subject: evt.type || 'event',
          title: evt.title,
          tags: [evt.type || 'event', evt.date || ''],
          excerpt: `${evt.date} • ${evt.location || 'Campus'}`,
          route: '#/sslg/calendar',
        });
      }
      sslgDirty = true;
    } else if (u.path === 'content/sslg/committees.json') {
      const s = await ensureSslg();
      s.committees = JSON.parse(u.content);
      sslgDirty = true;
    } else if (u.path === 'content/sslg/guidebook.md') {
      const s = await ensureSslg();
      const { guidebook, searchRecords } = compileGuidebookFromMd(u.content);
      s.guidebook = guidebook;
      searchIndex = searchIndex.filter((r) => r.type !== 'guidebook');
      searchIndex.push(...searchRecords);
      sslgDirty = true;
    }
  }

  for (const d of deletes) {
    const gradeMatch = d.path.match(/^content\/grades\/(g\d+)\/([^/]+)\.(md|json)$/);
    if (gradeMatch) {
      const grade = gradeMatch[1].toUpperCase();
      const slug = gradeMatch[2];
      const ext = gradeMatch[3];
      const shard = await ensureGrade(grade);
      if (ext === 'md') {
        shard.reviewers = shard.reviewers.filter((r) => r.id !== slug);
        searchIndex = searchIndex.filter((r) => !(r.id === slug && (r.type === 'reviewer' || r.type === 'module')));
      } else {
        shard.flashcardDecks = shard.flashcardDecks.filter((dk) => dk.id !== slug);
        searchIndex = searchIndex.filter((r) => !(r.id === slug && r.type === 'deck'));
      }
      shard.subjects = rebuildSubjects(shard.reviewers, shard.flashcardDecks);
    }
  }

  if (sslgDirty && sslg) {
    const meta = await writeShardToKv(env, 'data/sslg.json', sslg);
    manifest.shards.sslg = { path: './data/sslg.json', ...meta };
  }

  for (const [grade, shard] of dirtyGrades.entries()) {
    const key = `data/grades/${grade.toLowerCase()}.json`;
    const meta = await writeShardToKv(env, key, shard);
    manifest.shards.grades[grade] = {
      path: `./${key}`,
      itemCount: shard.reviewers.length + shard.flashcardDecks.length,
      ...meta,
    };
  }

  const searchMeta = await writeShardToKv(env, 'data/search-index.json', searchIndex);
  manifest.shards.searchIndex = { path: './data/search-index.json', ...searchMeta };

  const combined =
    `${manifest.shards.sslg.hash || ''}:${searchMeta.hash}:` +
    GRADES.map((g) => manifest.shards.grades?.[g]?.hash || '').join(':');
  manifest.buildHash = await sha256Prefix(combined);
  manifest.generatedAt = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');

  await env.CONTENT_KV.put('data/manifest.json', JSON.stringify(manifest));
  return manifest;
}

/* -------------------- Request Router -------------------- */

export default {
  async fetch(request, env) {
    const cors = getCorsHeaders(request, env);
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: cors });
    }

    const url = new URL(request.url);
    const { pathname } = url;

    // Serve /data/* from KV when newer than static ASSETS
    if (request.method === 'GET' && pathname.startsWith('/data/')) {
      if (await shouldUseKv(request, env)) {
        const kvKey = pathname.replace(/^\//, '');
        const cachedJson = await env.CONTENT_KV.get(kvKey);
        if (cachedJson !== null) {
          const isManifest = pathname === '/data/manifest.json';
          return new Response(cachedJson, {
            status: 200,
            headers: {
              'Content-Type': 'application/json; charset=utf-8',
              'Cache-Control': isManifest ? 'no-store' : 'public, max-age=60',
              'X-Content-Source': 'kv',
            },
          });
        }
      }
      if (env.ASSETS) return env.ASSETS.fetch(request);
    }

    if (pathname === '/api/health' && request.method === 'GET') {
      return jsonResponse(
        {
          ok: true,
          configured: {
            passcode: Boolean(env.ADMIN_PASSCODE),
            github: Boolean(env.GITHUB_TOKEN),
            kv: Boolean(env.CONTENT_KV),
            hotline: Boolean(env.DISCORD_WEBHOOK_URL),
          },
          repo: env.GITHUB_REPO || 'OmniScripterStorm/Student-Hub',
          branch: env.GITHUB_BRANCH || 'main',
        },
        200,
        cors
      );
    }

    if (pathname === '/api/hotline' && request.method === 'POST') {
      if (!env.DISCORD_WEBHOOK_URL) {
        return jsonResponse({ error: 'Hotline webhook is not configured yet.' }, 503, cors);
      }

      const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
      const cache = caches.default;
      const rlKey = new Request(`https://rate-limit.internal/hotline/${encodeURIComponent(ip)}`);
      const rlHit = await cache.match(rlKey);
      const count = rlHit ? Number(await rlHit.text()) : 0;
      if (count >= 5) {
        return jsonResponse(
          { error: 'Rate limit reached. Please wait a few minutes before sending another message.' },
          429,
          cors
        );
      }

      let body;
      try {
        body = await request.json();
      } catch {
        return jsonResponse({ error: 'Invalid JSON body.' }, 400, cors);
      }

      const message = String(body?.message || '').trim().slice(0, 1800);
      if (!message) {
        return jsonResponse({ error: 'Please write a message first.' }, 400, cors);
      }

      const category = String(body?.category || 'General').trim().slice(0, 40) || 'General';
      const anonymous = Boolean(body?.anonymous);
      const senderName = anonymous ? 'Anonymous' : (String(body?.name || '').trim().slice(0, 80) || 'Not provided');
      const section = anonymous ? 'Hidden' : (String(body?.section || '').trim().slice(0, 40) || 'Not provided');

      const discordPayload = {
        embeds: [
          {
            title: `SSLG Hotline • ${category}`,
            description: message,
            color: category.toLowerCase() === 'urgent' ? 0xdc2626 : 0x123c27,
            fields: [
              { name: 'From', value: senderName, inline: true },
              { name: 'Section', value: section, inline: true },
            ],
            timestamp: new Date().toISOString(),
          },
        ],
      };

      try {
        const hookRes = await fetch(env.DISCORD_WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(discordPayload),
        });
        if (!hookRes.ok) {
          throw new Error(`Webhook HTTP ${hookRes.status}`);
        }
        await cache.put(
          rlKey,
          new Response(String(count + 1), { headers: { 'Cache-Control': 'max-age=900' } })
        );
        return jsonResponse({ ok: true }, 200, cors);
      } catch (err) {
        return jsonResponse({ error: `Failed to deliver message: ${err.message}` }, 502, cors);
      }
    }

    if (pathname === '/api/submit-pdf' && request.method === 'POST') {
      if (!env.DISCORD_WEBHOOK_URL && !env.GITHUB_TOKEN) {
        return jsonResponse({ error: 'PDF inbox is not configured yet.' }, 503, cors);
      }

      const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
      const cache = caches.default;
      const rlKey = new Request(`https://rate-limit.internal/pdf/${encodeURIComponent(ip)}`);
      const rlHit = await cache.match(rlKey);
      const count = rlHit ? Number(await rlHit.text()) : 0;
      if (count >= 5) {
        return jsonResponse(
          { error: 'Rate limit reached. Please wait a few minutes before uploading another PDF.' },
          429,
          cors
        );
      }

      let body;
      try {
        body = await request.json();
      } catch {
        return jsonResponse({ error: 'Invalid JSON body.' }, 400, cors);
      }

      const rawName = String(body?.filename || 'submission.pdf').trim();
      const safeName = rawName.replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/^-+|-+$/g, '') || 'submission.pdf';
      const finalName = safeName.toLowerCase().endsWith('.pdf') ? safeName : `${safeName}.pdf`;
      const contentBase64 = String(body?.contentBase64 || '').replace(/\s+/g, '');
      if (!contentBase64) {
        return jsonResponse({ error: 'Missing PDF file content.' }, 400, cors);
      }

      let pdfBytes;
      try {
        const bin = atob(contentBase64);
        if (bin.length > 10 * 1024 * 1024) {
          return jsonResponse({ error: 'PDF must be smaller than 10 MB.' }, 413, cors);
        }
        if (!bin.startsWith('%PDF-')) {
          return jsonResponse({ error: 'Invalid PDF file.' }, 400, cors);
        }
        pdfBytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) pdfBytes[i] = bin.charCodeAt(i);
      } catch {
        return jsonResponse({ error: 'Invalid base64 PDF payload.' }, 400, cors);
      }

      const subject = String(body?.subject || 'General').trim().slice(0, 80) || 'General';
      const sender = String(body?.sender || 'Anonymous Student').trim().slice(0, 80) || 'Anonymous Student';
      const notes = String(body?.notes || '').trim().slice(0, 500);

      try {
        let githubUrl = '';
        if (env.GITHUB_TOKEN) {
          const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
          const subPath = `submissions/${stamp}-${finalName}`;
          const ghRes = await githubFetch(env, `/contents/${subPath}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              message: `submissions: add ${finalName} [skip ci]`,
              content: contentBase64,
              branch: env.GITHUB_BRANCH || 'main',
            }),
          });
          if (ghRes.ok) {
            const ghData = await ghRes.json();
            githubUrl = ghData?.content?.html_url || '';
          }
        }

        if (env.DISCORD_WEBHOOK_URL) {
          const embed = {
            title: `SSLG Reviewer Submission • ${subject}`,
            color: 0x123c27,
            fields: [
              { name: 'File', value: finalName, inline: true },
              { name: 'From', value: sender, inline: true },
              ...(notes ? [{ name: 'Notes', value: notes }] : []),
              ...(githubUrl ? [{ name: 'GitHub Inbox', value: githubUrl }] : []),
            ],
            timestamp: new Date().toISOString(),
          };

          const canAttach = pdfBytes.length <= 8 * 1024 * 1024;
          let hookRes;
          if (canAttach) {
            const form = new FormData();
            form.append('payload_json', JSON.stringify({ embeds: [embed] }));
            form.append('files[0]', new Blob([pdfBytes], { type: 'application/pdf' }), finalName);
            hookRes = await fetch(env.DISCORD_WEBHOOK_URL, { method: 'POST', body: form });
          } else {
            hookRes = await fetch(env.DISCORD_WEBHOOK_URL, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ embeds: [embed] }),
            });
          }
          if (!hookRes.ok && !githubUrl) {
            throw new Error(`Webhook HTTP ${hookRes.status}`);
          }
        }

        await cache.put(
          rlKey,
          new Response(String(count + 1), { headers: { 'Cache-Control': 'max-age=900' } })
        );
        return jsonResponse({ ok: true }, 200, cors);
      } catch (err) {
        return jsonResponse({ error: `Failed to submit PDF: ${err.message}` }, 502, cors);
      }
    }

    if (pathname === '/api/login' && request.method === 'POST') {
      if (!env.ADMIN_PASSCODE) {
        return jsonResponse({ error: 'Worker ADMIN_PASSCODE secret is not configured yet.' }, 503, cors);
      }

      const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
      const rateState = await checkRateLimit(ip);
      if (rateState.limited) {
        return jsonResponse(
          { error: 'Too many failed attempts. Please wait 15 minutes and try again.' },
          429,
          cors,
          { 'Retry-After': String(LOGIN_WINDOW_SECONDS) }
        );
      }

      let body;
      try {
        body = await request.json();
      } catch {
        return jsonResponse({ error: 'Invalid JSON body.' }, 400, cors);
      }

      const ok = await verifyPasscode(body?.passcode, env.ADMIN_PASSCODE);
      if (!ok) {
        await recordFailedAttempt(rateState);
        return jsonResponse({ error: 'Incorrect passcode.' }, 401, cors);
      }

      const now = Math.floor(Date.now() / 1000);
      const exp = now + TOKEN_TTL_SECONDS;
      const token = await signToken({ sub: 'sslg-admin', iat: now, exp }, env);
      return jsonResponse({ token, expiresAt: exp * 1000 }, 200, cors);
    }

    // All /api/* routes below require a valid session token
    if (pathname.startsWith('/api/')) {
      const session = await requireAuth(request, env);
      if (!session) {
        return jsonResponse({ error: 'Unauthorized. Please sign in.' }, 401, cors);
      }

      if (pathname === '/api/me' && request.method === 'GET') {
        return jsonResponse({ authenticated: true, role: 'admin', expiresAt: session.exp * 1000 }, 200, cors);
      }

      if (!env.GITHUB_TOKEN) {
        return jsonResponse({ error: 'Worker GITHUB_TOKEN secret is not configured yet.' }, 503, cors);
      }

      if (pathname === '/api/file' && request.method === 'GET') {
        const path = url.searchParams.get('path') || '';
        if (!isAllowedPath(path)) return jsonResponse({ error: 'Path not allowed.' }, 403, cors);
        try {
          const file = await getFileFromGitHub(env, path);
          if (!file) return jsonResponse({ error: 'File not found.' }, 404, cors);
          return jsonResponse(file, 200, cors);
        } catch (err) {
          return jsonResponse({ error: err.message }, 502, cors);
        }
      }

      if (pathname === '/api/commit-batch' && request.method === 'POST') {
        let body;
        try {
          body = await request.json();
        } catch {
          return jsonResponse({ error: 'Invalid JSON body.' }, 400, cors);
        }
        const updates = Array.isArray(body?.updates) ? body.updates : [];
        const deletes = Array.isArray(body?.deletes) ? body.deletes : [];
        if (!updates.length && !deletes.length) {
          return jsonResponse({ error: 'Nothing to commit.' }, 400, cors);
        }

        for (const u of updates) {
          if (!isAllowedPath(u?.path) || typeof u?.content !== 'string') {
            return jsonResponse({ error: `Invalid update entry: ${u?.path}` }, 400, cors);
          }
        }
        for (const d of deletes) {
          if (!isAllowedPath(d?.path)) {
            return jsonResponse({ error: `Invalid delete entry: ${d?.path}` }, 400, cors);
          }
        }

        try {
          const commit = await commitBatchToGitHub(env, updates, deletes, body?.message);
          const manifest = await syncChangesToKv(request, env, updates, deletes);
          return jsonResponse(
            {
              committed: [...updates.map((u) => ({ path: u.path })), ...deletes.map((d) => ({ path: d.path }))],
              commitSha: commit.sha,
              instantKv: Boolean(manifest),
              buildHash: manifest?.buildHash || null,
            },
            200,
            cors
          );
        } catch (err) {
          return jsonResponse({ error: err.message }, 502, cors);
        }
      }

      return jsonResponse({ error: 'Not found.' }, 404, cors);
    }

    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return jsonResponse({ error: 'Not found.' }, 404, cors);
  },
};
