import { ADMIN_WORKER_URL, STORAGE_KEYS } from '../core/config.js';
import { renderMathInHtml, parseMathSyntax } from './math_engine.js';

const ROOT_ID = 'admin-studio-root';

function esc(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function isSHS(grade) {
  return grade === 'G11' || grade === 'G12';
}

function renderFormulaExpr(expr = '') {
  const safe = esc(expr);
  if (/(\$|\\\(|\\\[)/.test(expr)) return renderMathInHtml(safe);
  if (/(\\|\^|_)/.test(expr)) return parseMathSyntax(safe);
  return safe;
}

function simpleMarkdownPreview(md = '') {
  const lines = String(md).split('\n');
  const out = [];
  let listType = null;
  const closeList = () => {
    if (listType) {
      out.push(`</${listType}>`);
      listType = null;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const s = lines[i].trim();
    if (!s) {
      closeList();
      continue;
    }
    if (s.startsWith(':::spoiler')) {
      closeList();
      const title = s.slice(10).trim() || 'Show Answer';
      const inner = [];
      i++;
      while (i < lines.length && lines[i].trim() !== ':::') {
        inner.push(lines[i]);
        i++;
      }
      out.push(
        `<details class="md-spoiler"><summary>${renderMathInHtml(esc(title))}</summary><div class="md-spoiler-body">${simpleMarkdownPreview(inner.join('\n'))}</div></details>`
      );
      continue;
    }
    if (s.startsWith('### ')) {
      closeList();
      out.push(`<h3>${renderMathInHtml(esc(s.slice(4)))}</h3>`);
    } else if (s.startsWith('## ')) {
      closeList();
      out.push(`<h2>${renderMathInHtml(esc(s.slice(3)))}</h2>`);
    } else if (s.startsWith('# ')) {
      closeList();
      out.push(`<h1>${renderMathInHtml(esc(s.slice(2)))}</h1>`);
    } else if (s.startsWith('> ')) {
      closeList();
      out.push(`<blockquote><p>${renderMathInHtml(esc(s.slice(2)))}</p></blockquote>`);
    } else if (s.startsWith('- ')) {
      if (listType !== 'ul') {
        closeList();
        out.push('<ul>');
        listType = 'ul';
      }
      out.push(`<li>${renderMathInHtml(esc(s.slice(2)))}</li>`);
    } else if (/^\d+\.\s+/.test(s)) {
      if (listType !== 'ol') {
        closeList();
        out.push('<ol>');
        listType = 'ol';
      }
      out.push(`<li>${renderMathInHtml(esc(s.replace(/^\d+\.\s+/, '')))}</li>`);
    } else if (s.includes('|') && i + 1 < lines.length && /^\|?[\s:|-]+\|?$/.test(lines[i + 1].trim())) {
      closeList();
      const splitRow = (row) => row.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
      const headers = splitRow(s);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].includes('|') && lines[i].trim()) {
        rows.push(`<tr>${splitRow(lines[i]).map((c) => `<td>${renderMathInHtml(esc(c))}</td>`).join('')}</tr>`);
        i++;
      }
      i--;
      out.push(
        `<div class="table-wrap"><table><thead><tr>${headers.map((h) => `<th>${renderMathInHtml(esc(h))}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`
      );
    } else {
      closeList();
      out.push(`<p>${renderMathInHtml(esc(s))}</p>`);
    }
  }
  closeList();
  return out.join('');
}

function extractBodyFromMarkdown(rawMd = '') {
  const match = rawMd.match(/^---\s*\n[\s\S]*?\n---\s*\n?([\s\S]*)$/);
  return match ? match[1].trim() : rawMd.trim();
}

async function workerFetch(path, options = {}, token = '') {
  const headers = { ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (options.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  const res = await fetch(`${ADMIN_WORKER_URL}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data?.error || `HTTP ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export async function openAdminStudio({ sslgData, gradeData, onClose }) {
  let root = document.getElementById(ROOT_ID);
  if (!root) {
    root = document.createElement('div');
    root.id = ROOT_ID;
    root.className = 'admin-studio-root';
    document.body.appendChild(root);
  }

  let authToken = sessionStorage.getItem(STORAGE_KEYS.adminToken) || '';
  let exportOnlyMode = false;

  async function verifySession() {
    if (!authToken) return false;
    try {
      await workerFetch('/api/me', { method: 'GET' }, authToken);
      return true;
    } catch {
      authToken = '';
      sessionStorage.removeItem(STORAGE_KEYS.adminToken);
      return false;
    }
  }

  function renderLogin(errorMsg = '') {
    root.innerHTML = `
      <div class="admin-login-wrap">
        <div class="admin-login-card">
          <div class="section-kicker">TagSci • Admin</div>
          <h1>Admin Studio</h1>
          <p class="muted-sm" style="margin-bottom:14px;">
            Enter the Admin Passcode to edit and publish Study Hub content.
          </p>
          <form id="adm-login-form">
            <div class="admin-field">
              <label for="adm-passcode">Passcode</label>
              <div class="admin-login-pass-row">
                <input id="adm-passcode" type="password" placeholder="Enter admin passcode…" autocomplete="current-password" required />
                <button class="ctrl-btn" type="button" id="adm-toggle-pass" aria-label="Show passcode">Show</button>
              </div>
            </div>
            ${errorMsg ? `<div class="admin-login-error" role="alert">${esc(errorMsg)}</div>` : ''}
            <div class="admin-login-actions">
              <button class="btn-ghost" type="button" id="adm-login-back">&larr; Back to Hub</button>
              <button class="btn-outline" style="margin-top:0;" type="submit" id="adm-login-submit">Sign In</button>
            </div>
          </form>
          <div style="margin-top:16px;padding-top:12px;border-top:1px solid var(--rule);display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <span class="muted-xs">No internet or testing locally?</span>
            <button class="btn-ghost" style="padding:5px 9px;font-size:0.74rem;" type="button" id="adm-export-only">Export-Only Mode</button>
          </div>
        </div>
      </div>
    `;

    const passInput = root.querySelector('#adm-passcode');
    const toggleBtn = root.querySelector('#adm-toggle-pass');
    passInput?.focus();

    toggleBtn?.addEventListener('click', () => {
      const hidden = passInput.type === 'password';
      passInput.type = hidden ? 'text' : 'password';
      toggleBtn.textContent = hidden ? 'Hide' : 'Show';
    });

    root.querySelector('#adm-login-back')?.addEventListener('click', () => {
      root.remove();
      onClose?.();
    });

    root.querySelector('#adm-export-only')?.addEventListener('click', () => {
      exportOnlyMode = true;
      startStudio();
    });

    root.querySelector('#adm-login-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const passcode = passInput.value;
      const submitBtn = root.querySelector('#adm-login-submit');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Verifying…';
      }
      try {
        const res = await workerFetch('/api/login', {
          method: 'POST',
          body: JSON.stringify({ passcode }),
        });
        authToken = res.token;
        sessionStorage.setItem(STORAGE_KEYS.adminToken, authToken);
        exportOnlyMode = false;
        startStudio();
      } catch (err) {
        renderLogin(err.message || 'Sign in failed.');
      }
    });
  }

  function startStudio() {
    const db = {
      vault: (gradeData?.reviewers || []).map((r) => ({
        id: r.id,
        grade: r.grade || 'G11',
        type: r.type || 'reviewer',
        subjectName: r.subjectName || '',
        subject: r.subject || '',
        term: r.term || (isSHS(r.grade || 'G11') ? 'T2' : ''),
        quarter: r.quarter || '',
        title: r.title || '',
        author: r.author || 'Academic Committee',
        tags: Array.isArray(r.tags) ? r.tags.join(', ') : (r.tags || ''),
        attachment: r.attachment || '',
        formulas: (r.formulas || []).map((f) => ({ ...f })),
        body: r.body || '',
        _existingHtml: r.bodyHtml || '',
        _rawLoaded: Boolean(r.body),
        _loadingRaw: false,
        _sha: null,
        dirty: false,
        isNew: false,
      })),
      announcements: (sslgData?.announcements || []).map((a) => ({
        id: a.id,
        category: a.category || 'Governance',
        priority: a.priority || 'normal',
        publishedAt: a.publishedAt || '',
        title: a.title || '',
        summary: a.summary || '',
        body: a.body || a.summary || '',
        _existingHtml: a.bodyHtml || '',
        _rawLoaded: true,
        dirty: false,
        isNew: false,
      })),
      flashcards: (gradeData?.flashcardDecks || []).map((d) => ({
        id: d.id,
        grade: d.grade || 'G11',
        subject: d.subject || '',
        subjectName: d.subjectName || '',
        title: d.title || '',
        minutes: d.minutes || 5,
        questions: (d.questions || []).map((q) => ({
          id: q.id,
          prompt: q.prompt || '',
          choices: [...(q.choices || ['', '', '', ''])],
          answer: Number(q.answer) || 0,
          explanation: q.explanation || '',
        })),
        _rawLoaded: true,
        dirty: false,
        isNew: false,
      })),
      calendar: (sslgData?.calendar || []).map((c) => ({
        ...c,
        _rawLoaded: true,
        dirty: false,
        isNew: false,
      })),
      inbox: [],
    };

    let activeCat = 'vault';
    let activeId = db.vault[0]?.id || null;
    let viewMode = 'split';
    let searchQuery = '';
    let deletedItems = [];
    let inboxLoading = false;

    const getActive = () => db[activeCat].find((x) => x.id === activeId) || null;
    const getPendingCount = () =>
      ['vault', 'announcements', 'flashcards', 'calendar']
        .flatMap((k) => db[k])
        .filter((x) => x.dirty).length + deletedItems.length;

    async function loadInboxSubmissions() {
      if (exportOnlyMode || !authToken || inboxLoading) return;
      inboxLoading = true;
      try {
        const res = await workerFetch('/api/submissions', { method: 'GET' }, authToken);
        db.inbox = (res.items || []).map((it) => ({
          ...it,
          title: it.filename || it.id,
          _rawLoaded: true,
          dirty: false,
          isNew: false,
        }));
        if (activeCat === 'inbox' && !getActive()) {
          activeId = db.inbox[0]?.id || null;
        }
        render();
      } catch {
        // Ignore silent background inbox fetch failures
      } finally {
        inboxLoading = false;
      }
    }

    function getRepoPath(cat, item) {
      if (cat === 'vault') return `content/grades/${(item.grade || 'G11').toLowerCase()}/${item.id}.md`;
      if (cat === 'flashcards') return `content/grades/${(item.grade || 'G11').toLowerCase()}/${item.id}.json`;
      if (cat === 'announcements') return 'content/sslg/announcements.json';
      return 'content/sslg/calendar.json';
    }

    function buildFileContent(cat, item) {
      if (!item) return '';
      if (cat === 'vault') {
        const slugSubj =
          item.subject ||
          item.subjectName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        const fLines = item.formulas.length
          ? 'formulas:\n' + item.formulas.map((f) => `  - ${f.label} | ${f.expr}`).join('\n') + '\n'
          : '';
        const periodLine = isSHS(item.grade || 'G11')
          ? `term: ${item.term || 'T1'}`
          : `quarter: ${item.quarter || 'Q1'}`;
        const tagsLine = item.tags ? `tags: ${item.tags}\n` : '';
        const attachLine = item.attachment ? `attachment: ${item.attachment}\n` : '';
        return `---\nid: ${item.id}\ngrade: ${item.grade || 'G11'}\nsubject: ${slugSubj}\nsubjectName: ${item.subjectName}\ntitle: ${item.title}\ntype: ${item.type}\n${periodLine}\nauthor: ${item.author}\n${tagsLine}${attachLine}${fLines}---\n\n${item.body}`;
      }
      if (cat === 'announcements') {
        return JSON.stringify(
          db.announcements.map(({ _existingHtml, _rawLoaded, dirty, isNew, ...rest }) => rest),
          null,
          2
        );
      }
      if (cat === 'calendar') {
        return JSON.stringify(
          db.calendar.map(({ _rawLoaded, dirty, isNew, ...rest }) => rest),
          null,
          2
        );
      }
      const { _rawLoaded, dirty, isNew, ...cleanDeck } = item;
      return JSON.stringify(cleanDeck, null, 2);
    }

    async function ensureRawSource(cat, item) {
      if (!item || item.isNew || item._rawLoaded || item._loadingRaw || exportOnlyMode || !authToken) return;
      if (cat !== 'vault') return;
      item._loadingRaw = true;
      try {
        const path = getRepoPath(cat, item);
        const file = await workerFetch(`/api/file?path=${encodeURIComponent(path)}`, { method: 'GET' }, authToken);
        item.body = extractBodyFromMarkdown(file.content);
        item._sha = file.sha;
        item._rawLoaded = true;
      } catch (err) {
        if (err.status === 401) {
          sessionStorage.removeItem(STORAGE_KEYS.adminToken);
          authToken = '';
          renderLogin('Session expired. Please sign in again.');
          return;
        }
      } finally {
        item._loadingRaw = false;
        if (getActive()?.id === item.id) {
          renderEditorPane();
          renderPreviewPane();
        }
      }
    }

    function render() {
      const item = getActive();
      const list = db[activeCat].filter(
        (x) =>
          !searchQuery ||
          `${x.title} ${x.subjectName || x.category || x.date || ''}`
            .toLowerCase()
            .includes(searchQuery.toLowerCase())
      );

      root.innerHTML = `
        <header class="admin-topbar">
          <div class="admin-brand">
            <button class="btn-ghost" type="button" id="adm-exit">&larr; Hub</button>
            <div class="admin-brand-title">TagSci Content Studio</div>
          </div>
          <div class="admin-top-actions">
            <div class="admin-seg">
              <button type="button" data-mode="edit" class="${viewMode === 'edit' ? 'active' : ''}">Edit</button>
              <button type="button" data-mode="split" class="${viewMode === 'split' ? 'active' : ''}">Split</button>
              <button type="button" data-mode="preview" class="${viewMode === 'preview' ? 'active' : ''}">Preview</button>
            </div>
            <button class="ctrl-btn" type="button" id="adm-theme">Theme</button>
            ${!exportOnlyMode ? '<button class="btn-ghost" type="button" id="adm-signout">Sign Out</button>' : ''}
            <button class="btn-outline" style="margin-top:0;" type="button" id="adm-publish">Publish / Export (${getPendingCount()})</button>
          </div>
        </header>

        <div class="admin-shell">
          <aside class="admin-sidebar">
            <div class="admin-sidebar-top">
              <input class="filter-input" id="adm-search" type="search" placeholder="Search materials…" value="${esc(searchQuery)}" />
              <div class="admin-cat-tabs">
                <button type="button" data-cat="vault" class="admin-cat-btn ${activeCat === 'vault' ? 'active' : ''}"><span>Study Vault</span><span>${db.vault.length}</span></button>
                <button type="button" data-cat="announcements" class="admin-cat-btn ${activeCat === 'announcements' ? 'active' : ''}"><span>Bulletins</span><span>${db.announcements.length}</span></button>
                <button type="button" data-cat="flashcards" class="admin-cat-btn ${activeCat === 'flashcards' ? 'active' : ''}"><span>Tests (MCQ)</span><span>${db.flashcards.length}</span></button>
                <button type="button" data-cat="calendar" class="admin-cat-btn ${activeCat === 'calendar' ? 'active' : ''}"><span>Calendar</span><span>${db.calendar.length}</span></button>
                <button type="button" data-cat="inbox" class="admin-cat-btn ${activeCat === 'inbox' ? 'active' : ''}"><span>PDF Inbox</span><span>${db.inbox.length}</span></button>
              </div>
              ${activeCat === 'inbox' ? '<button class="btn-ghost" style="margin-top:0;width:100%;" type="button" id="adm-inbox-refresh">Refresh Inbox</button>' : '<button class="btn-outline" style="margin-top:0;width:100%;" type="button" id="adm-new">+ New Item</button>'}
            </div>
            <div class="admin-item-list">
              ${list
                .map(
                  (it) => `
                <div class="admin-item-card ${it.id === activeId ? 'active' : ''}" data-select="${esc(it.id)}">
                  <div class="admin-item-title">${esc(it.title)}</div>
                  <div class="admin-item-meta">
                    <span>${esc(it.subjectName || it.subject || it.category || it.date || '')}</span>
                    <span>${it.dirty ? '<span class="admin-dirty">● Edited</span>' : ''}</span>
                  </div>
                </div>`
                )
                .join('')}
            </div>
          </aside>

          <main class="admin-workspace mode-${viewMode}">
            <section class="admin-editor-pane" id="adm-editor"></section>
            <section class="admin-preview-pane">
              <div class="admin-section-title">
                <span>Live Student Preview</span>
                <span class="tag">${esc(item?.grade || 'G11')}</span>
              </div>
              <div class="reader-card" id="adm-preview"></div>
            </section>
          </main>
        </div>

        <div id="adm-modal" class="modal-backdrop" hidden>
          <div class="modal-card" style="max-width:600px;padding:20px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
              <h2 style="font-family:'Newsreader',Georgia,serif;">Publish &amp; Export</h2>
              <button class="ctrl-btn" type="button" id="adm-modal-close">Close</button>
            </div>
            <div class="section-kicker" id="adm-modal-summary" style="margin-top:4px;"></div>
            <pre class="admin-code-out" id="adm-export-code"></pre>
            <div id="adm-gh-status" class="muted-xs" style="margin-bottom:10px;"></div>
            <div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;">
              <button class="btn-ghost" type="button" id="adm-download">Download File</button>
              <button class="btn-ghost" type="button" id="adm-copy">Copy</button>
              ${!exportOnlyMode ? '<button class="btn-outline" style="margin-top:0;" type="button" id="adm-commit">Publish to GitHub</button>' : ''}
            </div>
          </div>
        </div>
      `;

      renderEditorPane();
      renderPreviewPane();
      bindShellEvents();
      if (item && !item._rawLoaded && !item.isNew) {
        ensureRawSource(activeCat, item);
      }
    }

    function renderEditorPane() {
      const pane = root.querySelector('#adm-editor');
      const item = getActive();
      if (!pane) return;
      if (!item) {
        pane.innerHTML = '<p class="muted-sm">Select an item from the left or click <strong>+ New Item</strong>.</p>';
        return;
      }

      if (activeCat === 'vault') {
        const shs = isSHS(item.grade || 'G11');
        const periodField = shs
          ? `<div class="admin-field"><label>Term (SHS: 3 Terms)</label>
              <select data-bind="term">
                <option value="T1" ${(item.term || 'T1') === 'T1' ? 'selected' : ''}>Term 1 (T1)</option>
                <option value="T2" ${item.term === 'T2' ? 'selected' : ''}>Term 2 (T2)</option>
                <option value="T3" ${item.term === 'T3' ? 'selected' : ''}>Term 3 (T3)</option>
              </select></div>`
          : `<div class="admin-field"><label>Quarter (JHS: 4 Quarters)</label>
              <select data-bind="quarter">
                <option value="Q1" ${(item.quarter || 'Q1') === 'Q1' ? 'selected' : ''}>Quarter 1 (Q1)</option>
                <option value="Q2" ${item.quarter === 'Q2' ? 'selected' : ''}>Quarter 2 (Q2)</option>
                <option value="Q3" ${item.quarter === 'Q3' ? 'selected' : ''}>Quarter 3 (Q3)</option>
                <option value="Q4" ${item.quarter === 'Q4' ? 'selected' : ''}>Quarter 4 (Q4)</option>
              </select></div>`;

        pane.innerHTML = `
          <div class="admin-section-title">
            <span>Edit Study Material</span>
            <button class="btn-ghost" style="color:var(--danger);" type="button" id="adm-delete">Delete</button>
          </div>
          <div class="admin-grid-2">
            <div class="admin-field"><label>Grade Level</label>
              <select id="adm-grade">
                ${['G7', 'G8', 'G9', 'G10', 'G11', 'G12']
                  .map((g) => `<option value="${g}" ${(item.grade || 'G11') === g ? 'selected' : ''}>${g} (${isSHS(g) ? 'SHS' : 'JHS'})</option>`)
                  .join('')}
              </select>
            </div>
            <div class="admin-field"><label>Type</label>
              <select data-bind="type">
                <option value="reviewer" ${item.type === 'reviewer' ? 'selected' : ''}>Reviewer</option>
                <option value="module" ${item.type === 'module' ? 'selected' : ''}>Module</option>
              </select>
            </div>
          </div>
          <div class="admin-grid-2">
            ${periodField}
            <div class="admin-field"><label>Subject Name</label><input data-bind="subjectName" value="${esc(item.subjectName)}" /></div>
          </div>
          <div class="admin-grid-2">
            <div class="admin-field"><label>Title</label><input data-bind="title" value="${esc(item.title)}" /></div>
            <div class="admin-field"><label>Author</label><input data-bind="author" value="${esc(item.author)}" /></div>
          </div>
          <div class="admin-grid-2">
            <div class="admin-field"><label>File ID (slug)</label><input id="adm-slug-id" value="${esc(item.id)}" ${item.isNew ? '' : 'readonly title="Existing file ID"'} /></div>
            <div class="admin-field"><label>Tags (comma-separated)</label><input data-bind="tags" value="${esc(item.tags)}" placeholder="math, probability, stem" /></div>
          </div>
          <div class="admin-field"><label>PDF / Attachment URL (optional)</label><input data-bind="attachment" value="${esc(item.attachment)}" placeholder="./assets/file.pdf" /></div>

          <div class="admin-sub-box">
            <div class="admin-sub-head">
              <span>Formula Sheet (${item.formulas.length})</span>
              <button class="ctrl-btn" type="button" id="adm-add-formula">+ Add Formula</button>
            </div>
            ${item.formulas
              .map(
                (f, i) => `
              <div class="admin-builder-row">
                <input placeholder="Label" data-f-label="${i}" value="${esc(f.label)}" />
                <input placeholder="LaTeX expression" data-f-expr="${i}" value="${esc(f.expr)}" />
                <button class="ctrl-btn" style="color:var(--danger);" type="button" data-f-del="${i}">&times;</button>
              </div>`
              )
              .join('')}
          </div>

          <div class="admin-field">
            <label>Markdown + LaTeX Body ${item._loadingRaw ? '(Loading raw .md…)' : ''}</label>
            <div class="admin-md-toolbar">
              <button type="button" data-snip="\n## Heading\n">H2</button>
              <button type="button" data-snip="**bold**">Bold</button>
              <button type="button" data-snip="$x$">\$Math\$</button>
              <button type="button" data-snip="\n$$\n\\frac{a}{b}\n$$\n">\$\$Block\$\$</button>
              <button type="button" data-snip="\n| Col 1 | Col 2 |\n| :--- | :--- |\n| A | B |\n">Table</button>
              <button type="button" data-snip="\n> Note: ">Callout</button>
              <button type="button" data-snip="||answer||">||Spoiler||</button>
              <button type="button" data-snip="\n:::spoiler Show Solution\n1. Step 1\n:::\n">Solution Box</button>
            </div>
            <textarea id="adm-md-body" class="admin-md-editor" ${item._loadingRaw ? 'disabled' : ''} placeholder="${!item._rawLoaded ? 'Loading raw Markdown from Worker…' : ''}">${esc(item.body)}</textarea>
          </div>
        `;
      } else if (activeCat === 'flashcards') {
        const letters = ['A', 'B', 'C', 'D'];
        pane.innerHTML = `
          <div class="admin-section-title">
            <span>Edit MCQ Test</span>
            <button class="btn-ghost" style="color:var(--danger);" type="button" id="adm-delete">Delete</button>
          </div>
          <div class="admin-grid-2">
            <div class="admin-field"><label>Subject Name</label><input data-bind="subjectName" value="${esc(item.subjectName)}" /></div>
            <div class="admin-field"><label>Test Title</label><input data-bind="title" value="${esc(item.title)}" /></div>
          </div>
          <div class="admin-grid-2">
            <div class="admin-field"><label>Test ID (slug)</label><input id="adm-slug-id" value="${esc(item.id)}" ${item.isNew ? '' : 'readonly'} /></div>
            <div class="admin-field"><label>Exam Time (minutes)</label><input type="number" min="1" data-bind="minutes" value="${esc(item.minutes || 5)}" /></div>
          </div>
          <div class="admin-sub-box">
            <div class="admin-sub-head">
              <span>Questions (${item.questions.length})</span>
              <button class="ctrl-btn" type="button" id="adm-add-card">+ Add Question</button>
            </div>
            ${item.questions
              .map(
                (q, i) => `
              <div class="admin-sub-box" style="margin-bottom:10px;background:var(--paper);">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                  <span class="section-kicker" style="margin:0;">Question ${i + 1}</span>
                  <button class="ctrl-btn" style="color:var(--danger);" type="button" data-c-del="${i}">Delete Q</button>
                </div>
                <div class="admin-field"><label>Prompt</label><input data-q-prompt="${i}" value="${esc(q.prompt)}" placeholder="Question prompt (supports LaTeX $...$)…" /></div>
                <div class="admin-grid-2">
                  ${[0, 1, 2, 3]
                    .map(
                      (ci) => `
                    <div class="admin-field"><label>Choice ${letters[ci]}</label><input data-q-choice="${i}:${ci}" value="${esc(q.choices[ci] || '')}" /></div>`
                    )
                    .join('')}
                </div>
                <div class="admin-grid-2">
                  <div class="admin-field"><label>Correct Answer</label>
                    <select data-q-ans="${i}">
                      ${[0, 1, 2, 3].map((ci) => `<option value="${ci}" ${q.answer === ci ? 'selected' : ''}>Choice ${letters[ci]}</option>`).join('')}
                    </select>
                  </div>
                  <div class="admin-field"><label>Explanation</label><input data-q-exp="${i}" value="${esc(q.explanation || '')}" placeholder="Why is this correct?" /></div>
                </div>
              </div>`
              )
              .join('')}
          </div>
        `;
      } else if (activeCat === 'announcements') {
        pane.innerHTML = `
          <div class="admin-section-title">
            <span>Edit Announcement</span>
            <button class="btn-ghost" style="color:var(--danger);" type="button" id="adm-delete">Delete</button>
          </div>
          <div class="admin-grid-2">
            <div class="admin-field"><label>Priority</label>
              <select data-bind="priority">
                <option value="featured" ${item.priority === 'featured' ? 'selected' : ''}>Featured</option>
                <option value="normal" ${item.priority === 'normal' ? 'selected' : ''}>Normal</option>
              </select>
            </div>
            <div class="admin-field"><label>Category</label><input data-bind="category" value="${esc(item.category)}" /></div>
          </div>
          <div class="admin-grid-2">
            <div class="admin-field"><label>Published Date</label><input type="date" data-bind="publishedAt" value="${esc(item.publishedAt)}" /></div>
            <div class="admin-field"><label>Title</label><input data-bind="title" value="${esc(item.title)}" /></div>
          </div>
          <div class="admin-field"><label>Summary</label><input data-bind="summary" value="${esc(item.summary)}" /></div>
          <div class="admin-field"><label>Body (Markdown + LaTeX)</label><textarea id="adm-md-body" class="admin-md-editor" style="border-radius:6px;min-height:140px;">${esc(item.body)}</textarea></div>
        `;
      } else if (activeCat === 'inbox') {
        const kb = Math.max(1, Math.round((item.sizeBytes || 0) / 1024));
        pane.innerHTML = `
          <div class="admin-section-title">
            <span>Submitted PDF</span>
            <button class="btn-ghost" style="color:var(--danger);" type="button" id="adm-inbox-delete">Remove</button>
          </div>
          <div class="admin-grid-2">
            <div class="admin-field"><label>Filename</label><input value="${esc(item.filename)}" readonly /></div>
            <div class="admin-field"><label>Subject</label><input value="${esc(item.subject)}" readonly /></div>
          </div>
          <div class="admin-grid-2">
            <div class="admin-field"><label>Submitted By</label><input value="${esc(item.sender)}" readonly /></div>
            <div class="admin-field"><label>Size / Uploaded</label><input value="${kb} KB • ${esc((item.uploadedAt || '').slice(0, 16).replace('T', ' '))}" readonly /></div>
          </div>
          <div class="admin-field"><label>Notes</label><textarea style="min-height:80px;" readonly>${esc(item.notes || '—')}</textarea></div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
            <button class="btn-outline" style="margin-top:0;" type="button" id="adm-inbox-open">Open / Download PDF</button>
          </div>
          <div id="adm-inbox-status" class="muted-xs" style="margin-top:10px;"></div>
        `;
        pane.querySelector('#adm-inbox-open')?.addEventListener('click', async () => {
          const st = pane.querySelector('#adm-inbox-status');
          if (st) st.textContent = 'Fetching PDF from GitHub…';
          try {
            const res = await fetch(`${ADMIN_WORKER_URL}/api/submission-file?path=${encodeURIComponent(item.pdfPath)}`, {
              headers: { Authorization: `Bearer ${authToken}` },
            });
            if (!res.ok) throw new Error(`Failed (${res.status})`);
            const blob = await res.blob();
            const url = URL.createObjectURL(blob);
            window.open(url, '_blank', 'noopener');
            if (st) st.textContent = 'Opened PDF in a new tab.';
          } catch (err) {
            if (st) st.textContent = `Could not open PDF: ${err.message}`;
          }
        });
        pane.querySelector('#adm-inbox-delete')?.addEventListener('click', async () => {
          const st = pane.querySelector('#adm-inbox-status');
          if (st) st.textContent = 'Removing submission…';
          try {
            await workerFetch('/api/submission', {
              method: 'DELETE',
              body: JSON.stringify({
                pdfPath: item.pdfPath,
                pdfSha: item.pdfSha,
                metaPath: item.metaPath,
                metaSha: item.metaSha,
              }),
            }, authToken);
            db.inbox = db.inbox.filter((x) => x.id !== item.id);
            activeId = db.inbox[0]?.id || null;
            render();
          } catch (err) {
            if (st) st.textContent = `Delete failed: ${err.message}`;
          }
        });
        return;
      } else {
        pane.innerHTML = `
          <div class="admin-section-title">
            <span>Edit Calendar Event</span>
            <button class="btn-ghost" style="color:var(--danger);" type="button" id="adm-delete">Delete</button>
          </div>
          <div class="admin-field"><label>Event Title</label><input data-bind="title" value="${esc(item.title)}" /></div>
          <div class="admin-grid-2">
            <div class="admin-field"><label>Date</label><input type="date" data-bind="date" value="${esc(item.date)}" /></div>
            <div class="admin-field"><label>Time</label><input data-bind="time" value="${esc(item.time || '')}" /></div>
          </div>
          <div class="admin-grid-2">
            <div class="admin-field"><label>Location</label><input data-bind="location" value="${esc(item.location || '')}" /></div>
            <div class="admin-field"><label>Type</label>
              <select data-bind="type">
                <option value="event" ${item.type === 'event' ? 'selected' : ''}>Event</option>
                <option value="exam" ${item.type === 'exam' ? 'selected' : ''}>Exam</option>
                <option value="task" ${item.type === 'task' ? 'selected' : ''}>Task</option>
              </select>
            </div>
          </div>
        `;
      }

      bindEditorEvents(pane, item);
    }

    function renderPreviewPane() {
      const preview = root.querySelector('#adm-preview');
      const item = getActive();
      if (!preview) return;
      if (!item) {
        preview.innerHTML = '';
        return;
      }

      if (activeCat === 'vault') {
        const period = isSHS(item.grade || 'G11') ? item.term : item.quarter;
        const formulasHtml = item.formulas.length
          ? `<div class="formula-box">
              <div class="section-kicker" style="margin-bottom:4px;">Formula Sheet</div>
              ${item.formulas.map((f) => `<div class="formula-item"><span class="formula-label">${esc(f.label)}</span><code class="formula-expr">${renderFormulaExpr(f.expr)}</code></div>`).join('')}
            </div>`
          : '';
        const bodyHtml = item.body ? simpleMarkdownPreview(item.body) : renderMathInHtml(item._existingHtml || '');
        preview.innerHTML = `
          <div class="section-kicker">${esc(item.type)} • ${esc(item.subjectName)}${period ? ` • ${esc(period)}` : ''} • ${esc(item.grade || 'G11')}</div>
          <h1>${esc(item.title)}</h1>
          <p class="muted-xs" style="margin-bottom:12px;">By ${esc(item.author)}</p>
          ${formulasHtml}
          <div class="prose">${bodyHtml}</div>
        `;
      } else if (activeCat === 'flashcards') {
        const letters = ['A', 'B', 'C', 'D'];
        preview.innerHTML = `
          <div class="section-kicker">${esc(item.subjectName)} • ${item.questions.length} Questions • ${esc(item.minutes || 5)} min</div>
          <h1>${esc(item.title)}</h1>
          ${item.questions
            .map(
              (q, i) => `
            <div class="formula-box" style="margin:10px 0;">
              <div class="section-kicker">Question ${i + 1}</div>
              <div style="font-weight:600;margin-bottom:6px;">${renderMathInHtml(esc(q.prompt))}</div>
              ${q.choices
                .map(
                  (ch, ci) =>
                    `<div class="muted-sm" style="${ci === q.answer ? 'color:var(--forest);font-weight:700;' : ''}">${letters[ci]}. ${renderMathInHtml(esc(ch))}${ci === q.answer ? ' ✓' : ''}</div>`
                )
                .join('')}
              ${q.explanation ? `<div class="muted-xs" style="margin-top:6px;"><em>Explanation:</em> ${renderMathInHtml(esc(q.explanation))}</div>` : ''}
            </div>`
            )
            .join('')}
        `;
      } else if (activeCat === 'announcements') {
        const bodyHtml = item.body ? simpleMarkdownPreview(item.body) : renderMathInHtml(item._existingHtml || '');
        preview.innerHTML = `
          <div class="section-kicker">${esc(item.priority)} • ${esc(item.category)}${item.publishedAt ? ` • ${esc(item.publishedAt)}` : ''}</div>
          <h1>${esc(item.title)}</h1>
          <p class="lead-body">${esc(item.summary)}</p>
          <div class="prose">${bodyHtml}</div>
        `;
      } else if (activeCat === 'inbox') {
        preview.innerHTML = `
          <div class="section-kicker">Academic Desk Submission • ${esc(item.subject)}</div>
          <h1>${esc(item.filename)}</h1>
          <p class="muted-xs" style="margin-bottom:12px;">Submitted by ${esc(item.sender)}</p>
          <div class="prose">
            <p><strong>Repo Path:</strong> <code>${esc(item.pdfPath)}</code></p>
            ${item.notes ? `<p><strong>Notes:</strong> ${esc(item.notes)}</p>` : ''}
            <p>Click <strong>Open / Download PDF</strong> to inspect the file, or run <code>git pull</code> locally to process it from <code>inbox/pdfs/</code> and add it to the Study Vault.</p>
          </div>
        `;
      } else {
        preview.innerHTML = `
          <div class="section-kicker">${esc(item.date)}${item.time ? ` • ${esc(item.time)}` : ''}</div>
          <h1>${esc(item.title)}</h1>
          <p class="muted-sm">Location: ${esc(item.location || 'Campus')}</p>
        `;
      }
    }

    function markItemDirty(item) {
      item.dirty = true;
      root.querySelector('#adm-publish').textContent = `Publish / Export (${getPendingCount()})`;
      const activeCard = root.querySelector(`[data-select="${CSS.escape(item.id)}"] .admin-item-meta span:last-child`);
      if (activeCard) activeCard.innerHTML = '<span class="admin-dirty">● Edited</span>';
      renderPreviewPane();
    }

    function bindEditorEvents(pane, item) {
      pane.querySelector('#adm-delete')?.addEventListener('click', () => {
        if (!confirm(`Delete "${item.title}"?`)) return;
        if (!item.isNew) {
          deletedItems.push({ cat: activeCat, path: getRepoPath(activeCat, item), sha: item._sha, title: item.title });
        }
        db[activeCat] = db[activeCat].filter((x) => x.id !== item.id);
        activeId = db[activeCat][0]?.id || null;
        render();
      });

      pane.querySelector('#adm-slug-id')?.addEventListener('input', (e) => {
        if (!item.isNew) return;
        const slug = e.target.value.toLowerCase().replace(/[^a-z0-9._-]+/g, '-');
        item.id = slug || item.id;
        activeId = item.id;
        markItemDirty(item);
      });

      pane.querySelector('#adm-grade')?.addEventListener('change', (e) => {
        item.grade = e.target.value;
        if (isSHS(item.grade)) {
          item.term = item.term || 'T1';
          item.quarter = '';
        } else {
          item.quarter = item.quarter || 'Q1';
          item.term = '';
        }
        item.dirty = true;
        render();
      });

      pane.querySelectorAll('[data-bind]').forEach((el) => {
        el.addEventListener('input', () => {
          item[el.dataset.bind] = el.value;
          markItemDirty(item);
        });
      });

      pane.querySelector('#adm-md-body')?.addEventListener('input', (e) => {
        item.body = e.target.value;
        markItemDirty(item);
      });

      pane.querySelectorAll('[data-snip]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const ta = pane.querySelector('#adm-md-body');
          if (!ta) return;
          const start = ta.selectionStart;
          const end = ta.selectionEnd;
          ta.value = ta.value.slice(0, start) + btn.dataset.snip + ta.value.slice(end);
          ta.focus();
          item.body = ta.value;
          markItemDirty(item);
        });
      });

      pane.querySelector('#adm-add-formula')?.addEventListener('click', () => {
        item.formulas.push({ label: '', expr: '' });
        item.dirty = true;
        render();
      });
      pane.querySelectorAll('[data-f-label]').forEach((el) => {
        el.addEventListener('input', () => {
          item.formulas[Number(el.dataset.fLabel)].label = el.value;
          markItemDirty(item);
        });
      });
      pane.querySelectorAll('[data-f-expr]').forEach((el) => {
        el.addEventListener('input', () => {
          item.formulas[Number(el.dataset.fExpr)].expr = el.value;
          markItemDirty(item);
        });
      });
      pane.querySelectorAll('[data-f-del]').forEach((el) => {
        el.addEventListener('click', () => {
          item.formulas.splice(Number(el.dataset.fDel), 1);
          item.dirty = true;
          render();
        });
      });

      pane.querySelector('#adm-add-card')?.addEventListener('click', () => {
        item.questions.push({
          id: `q-${Date.now().toString().slice(-4)}`,
          prompt: '',
          choices: ['', '', '', ''],
          answer: 0,
          explanation: '',
        });
        item.dirty = true;
        render();
      });
      pane.querySelectorAll('[data-q-prompt]').forEach((el) => {
        el.addEventListener('input', () => {
          item.questions[Number(el.dataset.qPrompt)].prompt = el.value;
          markItemDirty(item);
        });
      });
      pane.querySelectorAll('[data-q-choice]').forEach((el) => {
        el.addEventListener('input', () => {
          const [qi, ci] = el.dataset.qChoice.split(':').map(Number);
          item.questions[qi].choices[ci] = el.value;
          markItemDirty(item);
        });
      });
      pane.querySelectorAll('[data-q-ans]').forEach((el) => {
        el.addEventListener('change', () => {
          item.questions[Number(el.dataset.qAns)].answer = Number(el.value);
          markItemDirty(item);
        });
      });
      pane.querySelectorAll('[data-q-exp]').forEach((el) => {
        el.addEventListener('input', () => {
          item.questions[Number(el.dataset.qExp)].explanation = el.value;
          markItemDirty(item);
        });
      });
      pane.querySelectorAll('[data-c-del]').forEach((el) => {
        el.addEventListener('click', () => {
          item.questions.splice(Number(el.dataset.cDel), 1);
          item.dirty = true;
          render();
        });
      });
    }

    function bindShellEvents() {
      root.querySelector('#adm-exit').addEventListener('click', () => {
        root.remove();
        onClose?.();
      });
      root.querySelector('#adm-theme').addEventListener('click', () => {
        const isDark = document.body.classList.toggle('dark');
        localStorage.setItem(STORAGE_KEYS.theme, isDark ? 'dark' : 'light');
      });
      root.querySelector('#adm-signout')?.addEventListener('click', () => {
        sessionStorage.removeItem(STORAGE_KEYS.adminToken);
        authToken = '';
        renderLogin();
      });
      root.querySelectorAll('[data-mode]').forEach((btn) => {
        btn.addEventListener('click', () => {
          viewMode = btn.dataset.mode;
          render();
        });
      });
      root.querySelectorAll('[data-cat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeCat = btn.dataset.cat;
          activeId = db[activeCat][0]?.id || null;
          render();
        });
      });
      root.querySelector('#adm-search').addEventListener('input', (e) => {
        searchQuery = e.target.value;
        render();
        const inp = root.querySelector('#adm-search');
        if (inp) {
          inp.focus();
          inp.setSelectionRange(searchQuery.length, searchQuery.length);
        }
      });
      root.querySelectorAll('[data-select]').forEach((card) => {
        card.addEventListener('click', () => {
          activeId = card.dataset.select;
          render();
        });
      });
      root.querySelector('#adm-inbox-refresh')?.addEventListener('click', loadInboxSubmissions);
      root.querySelector('#adm-new')?.addEventListener('click', () => {
        const id = `new-${activeCat}-${Date.now().toString().slice(-4)}`;
        if (activeCat === 'vault') {
          db.vault.unshift({
            id,
            grade: 'G11',
            type: 'reviewer',
            subjectName: 'General Mathematics',
            subject: 'general-math',
            term: 'T2',
            quarter: '',
            title: 'Untitled Material',
            author: 'Academic Committee',
            tags: '',
            attachment: '',
            formulas: [],
            body: '## Overview\nWrite content here…',
            _rawLoaded: true,
            dirty: true,
            isNew: true,
          });
        } else if (activeCat === 'announcements') {
          db.announcements.unshift({
            id,
            category: 'Academics',
            priority: 'normal',
            publishedAt: new Date().toISOString().slice(0, 10),
            title: 'New Announcement',
            summary: 'Summary…',
            body: 'Details…',
            _rawLoaded: true,
            dirty: true,
            isNew: true,
          });
        } else if (activeCat === 'flashcards') {
          db.flashcards.unshift({
            id,
            grade: 'G11',
            subject: 'general-chemistry',
            subjectName: 'General Chemistry',
            title: 'New MCQ Test',
            minutes: 5,
            questions: [
              {
                id: `${id}-1`,
                prompt: 'Sample question?',
                choices: ['Option A', 'Option B', 'Option C', 'Option D'],
                answer: 0,
                explanation: 'Option A is correct.',
              },
            ],
            _rawLoaded: true,
            dirty: true,
            isNew: true,
          });
        } else {
          db.calendar.unshift({
            id,
            title: 'New Event',
            date: new Date().toISOString().slice(0, 10),
            time: '08:00',
            location: 'Campus',
            type: 'event',
            grades: ['all'],
            _rawLoaded: true,
            dirty: true,
            isNew: true,
          });
        }
        activeId = id;
        render();
      });

      const modal = root.querySelector('#adm-modal');
      root.querySelector('#adm-publish').addEventListener('click', () => {
        const active = getActive();
        const pending = getPendingCount();
        root.querySelector('#adm-modal-summary').textContent = active
          ? `Previewing: ${getRepoPath(activeCat, active)} • ${pending} pending change(s)`
          : `${pending} pending change(s)`;
        root.querySelector('#adm-export-code').textContent = buildFileContent(activeCat, active);
        root.querySelector('#adm-gh-status').textContent = '';
        modal.hidden = false;
      });
      root.querySelector('#adm-modal-close').addEventListener('click', () => {
        modal.hidden = true;
      });
      root.querySelector('#adm-copy').addEventListener('click', () => {
        navigator.clipboard?.writeText(buildFileContent(activeCat, getActive()));
        root.querySelector('#adm-gh-status').textContent = 'Copied to clipboard.';
      });
      root.querySelector('#adm-download').addEventListener('click', () => {
        const item = getActive();
        const ext = activeCat === 'vault' ? 'md' : 'json';
        const blob = new Blob([buildFileContent(activeCat, item)], { type: 'text/plain' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `${item?.id || activeCat}.${ext}`;
        a.click();
      });

      root.querySelector('#adm-commit')?.addEventListener('click', async () => {
        const status = root.querySelector('#adm-gh-status');
        const commitBtn = root.querySelector('#adm-commit');

        const updatesMap = new Map();
        for (const [cat, items] of Object.entries(db)) {
          for (const it of items) {
            if (!it.dirty) continue;
            const path = getRepoPath(cat, it);
            updatesMap.set(path, {
              path,
              content: buildFileContent(cat, it),
              ...(cat === 'vault' && it._sha ? { sha: it._sha } : {}),
            });
          }
        }

        const deletes = deletedItems
          .filter((d) => d.cat === 'vault' || d.cat === 'flashcards')
          .map((d) => ({ path: d.path, ...(d.sha ? { sha: d.sha } : {}) }));

        // If announcements or calendar had deletions, include updated array file
        for (const d of deletedItems) {
          if (d.cat === 'announcements' || d.cat === 'calendar') {
            const path = getRepoPath(d.cat, {});
            updatesMap.set(path, { path, content: buildFileContent(d.cat, db[d.cat][0] || {}) });
          }
        }

        const updates = [...updatesMap.values()];
        if (!updates.length && !deletes.length) {
          status.textContent = 'No pending changes to publish.';
          return;
        }

        commitBtn.disabled = true;
        status.textContent = `Publishing ${updates.length + deletes.length} change(s) via Worker…`;
        try {
          const res = await workerFetch(
            '/api/commit-batch',
            { method: 'POST', body: JSON.stringify({ updates, deletes }) },
            authToken
          );
          Object.values(db).flat().forEach((it) => {
            it.dirty = false;
            it.isNew = false;
          });
          deletedItems = [];
          root.querySelector('#adm-publish').textContent = 'Publish / Export (0)';
          status.textContent = `Published ${res.committed?.length || 0} change(s) to GitHub. Site rebuilds automatically.`;
        } catch (err) {
          if (err.status === 401) {
            sessionStorage.removeItem(STORAGE_KEYS.adminToken);
            authToken = '';
            renderLogin('Session expired. Please sign in again.');
            return;
          }
          status.textContent = `Publish failed: ${err.message}`;
        } finally {
          commitBtn.disabled = false;
        }
      });
    }

    render();
    loadInboxSubmissions();
  }

  root.innerHTML = '<div class="admin-login-wrap"><div class="admin-login-card"><p class="muted-sm">Checking admin session…</p></div></div>';
  const authed = await verifySession();
  if (authed) {
    startStudio();
  } else {
    renderLogin();
  }
}
