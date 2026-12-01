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

function isInboxPdfPath(path) {
  return typeof path === 'string' && !path.includes('..') && /^inbox\/pdfs\/[a-z0-9][a-z0-9._-]*\.pdf$/.test(path);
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

async function putFileToGitHub(env, path, content, sha, message, isBase64 = false) {
  const branch = env.GITHUB_BRANCH || 'main';
  let resolvedSha = sha;
  if (!resolvedSha) {
    const existing = await getFileFromGitHub(env, path);
    if (existing) resolvedSha = existing.sha;
  }
  const encoded = isBase64 ? content.replace(/\s+/g, '') : encodeUtf8Base64(content);
  const res = await githubFetch(env, `/contents/${path}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: message || `content: update ${path} via TagSci Admin Studio`,
      content: encoded,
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

    if (pathname === '/api/hotline' && request.method === 'POST') {
      if (!env.DISCORD_HOTLINE_WEBHOOK) {
        return jsonResponse(
          { error: 'Hotline webhook is not configured yet.' },
          503,
          cors
        );
      }

      const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
      const cache = caches.default;
      const burstKey = new Request(`https://rate-limit.internal/hotline-burst/${encodeURIComponent(ip)}`);
      if (await cache.match(burstKey)) {
        return jsonResponse(
          { error: 'Please wait 60 seconds between hotline messages.' },
          429,
          cors,
          { 'Retry-After': '60' }
        );
      }
      const rlKey = new Request(`https://rate-limit.internal/hotline/${encodeURIComponent(ip)}`);
      const hit = await cache.match(rlKey);
      const count = hit ? Number(await hit.text()) : 0;
      if (count >= 5) {
        return jsonResponse(
          { error: 'Too many hotline submissions. Please wait 15 minutes and try again.' },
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

      const allowedCats = ['Academic', 'Student Wellfare', 'Urgent', 'ETC'];
      const category = allowedCats.includes(body?.category) ? body.category : 'ETC';
      const message = typeof body?.message === 'string' ? body.message.trim().slice(0, 1800) : '';
      const anonymous = Boolean(body?.anonymous);
      const name = typeof body?.name === 'string' ? body.name.trim().slice(0, 80) : '';
      const section = typeof body?.section === 'string' ? body.section.trim().slice(0, 40) : '';
      let sender = 'Unspecified Grade 11 Student';
      if (anonymous) {
        sender = 'Anonymous (Grade 11)';
      } else if (name && section) {
        sender = `${name} • ${section}`;
      } else if (name || section) {
        sender = name || section;
      } else if (typeof body?.sender === 'string' && body.sender.trim()) {
        sender = body.sender.trim().slice(0, 120);
      }

      if (!message) {
        return jsonResponse({ error: 'Please write a message first.' }, 400, cors);
      }

      const colorMap = {
        Urgent: 0xb91c1c,
        'Student Wellfare': 0xb45309,
        Academic: 0x123c27,
        ETC: 0x123c27,
      };

      const discordRes = await fetch(env.DISCORD_HOTLINE_WEBHOOK, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          embeds: [
            {
              title: `SSLG Representative Hotline • ${category}`,
              description: message,
              color: colorMap[category] || 0x123c27,
              fields: [
                { name: 'From', value: sender, inline: true },
                { name: 'Category', value: category, inline: true },
              ],
              timestamp: new Date().toISOString(),
            },
          ],
        }),
      });

      if (!discordRes.ok) {
        return jsonResponse({ error: 'Could not deliver message right now.' }, 502, cors);
      }

      await Promise.all([
        cache.put(
          burstKey,
          new Response('1', { headers: { 'Cache-Control': 'max-age=60' } })
        ),
        cache.put(
          rlKey,
          new Response(String(count + 1), {
            headers: { 'Cache-Control': `max-age=${LOGIN_WINDOW_SECONDS}` },
          })
        ),
      ]);

      return jsonResponse({ ok: true }, 200, cors);
    }

    if (pathname === '/api/submit-pdf' && request.method === 'POST') {
      if (!env.GITHUB_TOKEN) {
        return jsonResponse({ error: 'PDF dropbox is not configured yet.' }, 503, cors);
      }

      const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
      const cache = caches.default;
      const rlKey = new Request(`https://rate-limit.internal/pdf-submit/${encodeURIComponent(ip)}`);
      const burstKey = new Request(`https://rate-limit.internal/pdf-burst/${encodeURIComponent(ip)}`);
      const [rlHit, burstHit] = await Promise.all([cache.match(rlKey), cache.match(burstKey)]);
      const count = rlHit ? Number(await rlHit.text()) : 0;

      if (burstHit) {
        return jsonResponse({ error: 'Please wait 30 seconds before sending another PDF.' }, 429, cors);
      }
      if (count >= 5) {
        return jsonResponse({ error: 'Upload limit reached. Please try again in 15 minutes.' }, 429, cors);
      }

      let body;
      try {
        body = await request.json();
      } catch {
        return jsonResponse({ error: 'Invalid JSON body.' }, 400, cors);
      }

      const rawName = String(body?.filename || 'submission.pdf').trim();
      const subject = String(body?.subject || 'General').trim().slice(0, 80) || 'General';
      const sender = String(body?.sender || 'Anonymous Student').trim().slice(0, 80) || 'Anonymous Student';
      const notes = String(body?.notes || '').trim().slice(0, 400);
      const b64 = String(body?.contentBase64 || '').replace(/^data:application\/pdf;base64,/i, '').replace(/\s+/g, '');

      if (!b64) {
        return jsonResponse({ error: 'No PDF data received.' }, 400, cors);
      }

      let bytes;
      try {
        const bin = atob(b64);
        bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      } catch {
        return jsonResponse({ error: 'Invalid base64 PDF encoding.' }, 400, cors);
      }

      const MAX_PDF_BYTES = 10 * 1024 * 1024;
      if (bytes.length < 16 || bytes.length > MAX_PDF_BYTES) {
        return jsonResponse({ error: 'PDF must be smaller than 10 MB.' }, 400, cors);
      }
      // Verify %PDF- header magic bytes
      if (bytes[0] !== 0x25 || bytes[1] !== 0x50 || bytes[2] !== 0x44 || bytes[3] !== 0x46 || bytes[4] !== 0x2d) {
        return jsonResponse({ error: 'File does not appear to be a valid PDF.' }, 400, cors);
      }

      const baseSlug = rawName
        .replace(/\.pdf$/i, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 48) || 'document';
      const now = new Date();
      const stamp = now.toISOString().replace(/[-:T]/g, '').slice(0, 14);
      const id = `${stamp}_${baseSlug}`;
      const pdfPath = `inbox/pdfs/${id}.pdf`;
      const metaPath = `inbox/pdfs/${id}.json`;

      const meta = {
        id,
        filename: rawName.slice(0, 120),
        pdfPath,
        subject,
        sender,
        notes,
        sizeBytes: bytes.length,
        uploadedAt: now.toISOString(),
      };

      try {
        await putFileToGitHub(env, pdfPath, b64, null, `inbox: submit PDF ${meta.filename} (${subject})`, true);
        await putFileToGitHub(env, metaPath, JSON.stringify(meta, null, 2), null, `inbox: metadata for ${meta.filename}`);
      } catch (err) {
        return jsonResponse({ error: err.message }, 502, cors);
      }

      await Promise.all([
        cache.put(burstKey, new Response('1', { headers: { 'Cache-Control': 'max-age=30' } })),
        cache.put(rlKey, new Response(String(count + 1), { headers: { 'Cache-Control': `max-age=${LOGIN_WINDOW_SECONDS}` } })),
      ]);

      if (env.DISCORD_HOTLINE_WEBHOOK) {
        try {
          await fetch(env.DISCORD_HOTLINE_WEBHOOK, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              embeds: [
                {
                  title: `New PDF Dropped in Academic Desk`,
                  description: `**File:** ${meta.filename} (${Math.round(bytes.length / 1024)} KB)\n${notes ? `**Notes:** ${notes}` : ''}`.trim(),
                  color: 0x123c27,
                  fields: [
                    { name: 'Subject', value: subject, inline: true },
                    { name: 'From', value: sender, inline: true },
                  ],
                  timestamp: meta.uploadedAt,
                },
              ],
            }),
          });
        } catch {
          // Best-effort notification
        }
      }

      return jsonResponse({ ok: true, id, path: pdfPath }, 200, cors);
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

    if (pathname === '/api/submissions' && request.method === 'GET') {
      const branch = env.GITHUB_BRANCH || 'main';
      try {
        const res = await githubFetch(env, `/contents/inbox/pdfs?ref=${encodeURIComponent(branch)}`);
        if (res.status === 404) return jsonResponse({ items: [] }, 200, cors);
        if (!res.ok) {
          const errText = await res.text();
          throw new Error(`GitHub list inbox/pdfs failed (${res.status}): ${errText}`);
        }
        const entries = await res.json();
        const list = Array.isArray(entries) ? entries : [];
        const metaFiles = list.filter((e) => e.name.endsWith('.json'));
        const pdfFiles = list.filter((e) => e.name.endsWith('.pdf'));

        const metaMap = new Map();
        await Promise.all(
          metaFiles.map(async (m) => {
            try {
              const file = await getFileFromGitHub(env, m.path);
              if (file) metaMap.set(m.name.replace(/\.json$/, '.pdf'), { ...JSON.parse(file.content), metaSha: file.sha, metaPath: m.path });
            } catch {
              // Ignore malformed metadata sidecar
            }
          })
        );

        const items = pdfFiles
          .map((p) => {
            const meta = metaMap.get(p.name) || {};
            return {
              id: meta.id || p.name.replace(/\.pdf$/, ''),
              filename: meta.filename || p.name,
              pdfPath: p.path,
              pdfSha: p.sha,
              metaPath: meta.metaPath || null,
              metaSha: meta.metaSha || null,
              subject: meta.subject || 'General',
              sender: meta.sender || 'Student',
              notes: meta.notes || '',
              sizeBytes: meta.sizeBytes || p.size || 0,
              uploadedAt: meta.uploadedAt || '',
            };
          })
          .sort((a, b) => (b.id > a.id ? 1 : -1));

        return jsonResponse({ items }, 200, cors);
      } catch (err) {
        return jsonResponse({ error: err.message }, 502, cors);
      }
    }

    if (pathname === '/api/submission-file' && request.method === 'GET') {
      const path = url.searchParams.get('path') || '';
      if (!isInboxPdfPath(path)) {
        return jsonResponse({ error: 'Invalid submission path.' }, 403, cors);
      }
      const branch = env.GITHUB_BRANCH || 'main';
      try {
        const res = await githubFetch(env, `/contents/${path}?ref=${encodeURIComponent(branch)}`);
        if (res.status === 404) return jsonResponse({ error: 'File not found.' }, 404, cors);
        if (!res.ok) {
          const errText = await res.text();
          throw new Error(`GitHub GET ${path} failed (${res.status}): ${errText}`);
        }
        const data = await res.json();
        let bytes;
        if (data.content) {
          const clean = data.content.replace(/\s+/g, '');
          const bin = atob(clean);
          bytes = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        } else if (data.git_url) {
          const blobRes = await fetch(data.git_url, {
            headers: {
              Authorization: `Bearer ${env.GITHUB_TOKEN}`,
              Accept: 'application/vnd.github+json',
              'User-Agent': 'TagSci-Student-Hub-Worker/1.0',
            },
          });
          if (!blobRes.ok) throw new Error(`GitHub blob fetch failed (${blobRes.status})`);
          const blob = await blobRes.json();
          const clean = (blob.content || '').replace(/\s+/g, '');
          const bin = atob(clean);
          bytes = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        } else {
          throw new Error('Empty PDF payload from GitHub.');
        }

        const dlName = path.split('/').pop() || 'submission.pdf';
        return new Response(bytes, {
          status: 200,
          headers: {
            'Content-Type': 'application/pdf',
            'Content-Disposition': `inline; filename="${dlName}"`,
            'Cache-Control': 'no-store',
            ...cors,
          },
        });
      } catch (err) {
        return jsonResponse({ error: err.message }, 502, cors);
      }
    }

    if (pathname === '/api/submission' && request.method === 'DELETE') {
      let body;
      try {
        body = await request.json();
      } catch {
        return jsonResponse({ error: 'Invalid JSON body.' }, 400, cors);
      }
      const { pdfPath, pdfSha, metaPath, metaSha } = body || {};
      if (!isInboxPdfPath(pdfPath)) {
        return jsonResponse({ error: 'Invalid submission path.' }, 403, cors);
      }
      try {
        await deleteFileFromGitHub(env, pdfPath, pdfSha, `inbox: remove reviewed PDF ${pdfPath}`);
        if (metaPath && /^inbox\/pdfs\/[a-z0-9][a-z0-9._-]*\.json$/.test(metaPath)) {
          await deleteFileFromGitHub(env, metaPath, metaSha, `inbox: remove metadata ${metaPath}`);
        }
        return jsonResponse({ ok: true, deleted: pdfPath }, 200, cors);
      } catch (err) {
        return jsonResponse({ error: err.message }, 502, cors);
      }
    }

    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return jsonResponse({ error: 'Not found.' }, 404, cors);
  },
};
