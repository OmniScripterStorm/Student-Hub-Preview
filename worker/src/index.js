/**
 * TagSci Student Hub — Admin API Worker
 *
 * Provides passcode authentication (rate-limited, constant-time verified),
 * HMAC-signed short-lived session tokens, and path-restricted GitHub Contents API
 * read/write/delete operations so no GitHub PAT ever enters the browser.
 */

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

function encodeUtf8Base64(text) {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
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

async function githubFetch(env, apiPath, options = {}) {
  const repo = env.GITHUB_REPO || 'OmniScripterStorm/Student-Hub';
  const url = `https://api.github.com/repos/${repo}${apiPath}`;
  return fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${env.GITHUB_TOKEN}`,
      Accept: 'application/vnd.github+json',
      'User-Agent': 'TagSci-Student-Hub-Worker/1.0',
      ...(options.headers || {}),
    },
  });
}

async function getFileFromGitHub(env, path) {
  const branch = env.GITHUB_BRANCH || 'main';
  const res = await githubFetch(env, `/contents/${path}?ref=${encodeURIComponent(branch)}`);
  if (res.status === 404) return null;
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`GitHub GET ${path} failed (${res.status}): ${errText}`);
  }
  const data = await res.json();
  return {
    path: data.path,
    sha: data.sha,
    content: decodeUtf8Base64(data.content || ''),
  };
}

async function putFileToGitHub(env, path, content, sha, message) {
  const branch = env.GITHUB_BRANCH || 'main';
  let resolvedSha = sha;
  if (!resolvedSha) {
    const existing = await getFileFromGitHub(env, path);
    if (existing) resolvedSha = existing.sha;
  }
  const res = await githubFetch(env, `/contents/${path}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: message || `content: update ${path} via TagSci Admin Studio`,
      content: encodeUtf8Base64(content),
      branch,
      ...(resolvedSha ? { sha: resolvedSha } : {}),
    }),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`GitHub PUT ${path} failed (${res.status}): ${errText}`);
  }
  const data = await res.json();
  return { path, sha: data.content?.sha, commitUrl: data.commit?.html_url };
}

async function deleteFileFromGitHub(env, path, sha, message) {
  const branch = env.GITHUB_BRANCH || 'main';
  let resolvedSha = sha;
  if (!resolvedSha) {
    const existing = await getFileFromGitHub(env, path);
    if (!existing) return { path, deleted: false, reason: 'Not found' };
    resolvedSha = existing.sha;
  }
  const res = await githubFetch(env, `/contents/${path}`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: message || `content: delete ${path} via TagSci Admin Studio`,
      sha: resolvedSha,
      branch,
    }),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`GitHub DELETE ${path} failed (${res.status}): ${errText}`);
  }
  return { path, deleted: true };
}

export default {
  async fetch(request, env) {
    const cors = getCorsHeaders(request, env);
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: cors });
    }

    const url = new URL(request.url);
    const { pathname } = url;

    if (pathname === '/api/health' && request.method === 'GET') {
      return jsonResponse(
        {
          ok: true,
          configured: {
            passcode: Boolean(env.ADMIN_PASSCODE),
            github: Boolean(env.GITHUB_TOKEN),
          },
          repo: env.GITHUB_REPO || 'OmniScripterStorm/Student-Hub',
          branch: env.GITHUB_BRANCH || 'main',
        },
        200,
        cors
      );
    }

    if (pathname === '/api/login' && request.method === 'POST') {
      if (!env.ADMIN_PASSCODE) {
        return jsonResponse(
          { error: 'Worker ADMIN_PASSCODE secret is not configured yet.' },
          503,
          cors
        );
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

    // All routes below require a valid session token
    const session = await requireAuth(request, env);
    if (!session) {
      return jsonResponse({ error: 'Unauthorized. Please sign in.' }, 401, cors);
    }

    if (pathname === '/api/me' && request.method === 'GET') {
      return jsonResponse(
        { authenticated: true, role: 'admin', expiresAt: session.exp * 1000 },
        200,
        cors
      );
    }

    if (!env.GITHUB_TOKEN) {
      return jsonResponse(
        { error: 'Worker GITHUB_TOKEN secret is not configured yet.' },
        503,
        cors
      );
    }

    if (pathname === '/api/file' && request.method === 'GET') {
      const path = url.searchParams.get('path') || '';
      if (!isAllowedPath(path)) {
        return jsonResponse({ error: 'Path not allowed.' }, 403, cors);
      }
      try {
        const file = await getFileFromGitHub(env, path);
        if (!file) return jsonResponse({ error: 'File not found.' }, 404, cors);
        return jsonResponse(file, 200, cors);
      } catch (err) {
        return jsonResponse({ error: err.message }, 502, cors);
      }
    }

    if (pathname === '/api/file' && request.method === 'PUT') {
      let body;
      try {
        body = await request.json();
      } catch {
        return jsonResponse({ error: 'Invalid JSON body.' }, 400, cors);
      }
      const { path, content, sha, message } = body || {};
      if (!isAllowedPath(path) || typeof content !== 'string') {
        return jsonResponse({ error: 'Invalid path or content.' }, 400, cors);
      }
      try {
        const result = await putFileToGitHub(env, path, content, sha, message);
        return jsonResponse(result, 200, cors);
      } catch (err) {
        return jsonResponse({ error: err.message }, 502, cors);
      }
    }

    if (pathname === '/api/file' && request.method === 'DELETE') {
      let body;
      try {
        body = await request.json();
      } catch {
        return jsonResponse({ error: 'Invalid JSON body.' }, 400, cors);
      }
      const { path, sha, message } = body || {};
      if (!isAllowedPath(path)) {
        return jsonResponse({ error: 'Path not allowed.' }, 403, cors);
      }
      try {
        const result = await deleteFileFromGitHub(env, path, sha, message);
        return jsonResponse(result, 200, cors);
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

      const committed = [];
      try {
        for (const u of updates) {
          committed.push(await putFileToGitHub(env, u.path, u.content, u.sha, u.message));
        }
        for (const d of deletes) {
          committed.push(await deleteFileFromGitHub(env, d.path, d.sha, d.message));
        }
        return jsonResponse({ committed }, 200, cors);
      } catch (err) {
        return jsonResponse({ error: err.message, committed }, 502, cors);
      }
    }

    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return jsonResponse({ error: 'Not found.' }, 404, cors);
  },
};
