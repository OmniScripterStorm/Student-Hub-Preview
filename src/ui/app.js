import { StudentHub, state, router } from '../core/hub.js';
import { STORAGE_KEYS, ADMIN_WORKER_URL } from '../core/config.js';
import { renderMathInHtml, parseMathSyntax } from './math_engine.js';

const ACTIVE_GRADE = 'G11';

function renderFormulaExpr(expr = '') {
  const safe = esc(expr);
  if (/(\$|\\\(|\\\[)/.test(expr)) return renderMathInHtml(safe);
  if (/(\\|\^|_)/.test(expr)) return parseMathSyntax(safe);
  return safe;
}

const hub = new StudentHub();
let sslgData = null;
let gradeData = null;

// Local UI state
let activeTab = 'bulletin';
let vaultType = 'all'; // 'all' | 'reviewer' | 'module' | 'saved'
let vaultSubject = 'all';
let vaultQuery = '';
let flashcardSubject = 'all';
let activeReviewerId = null;
let activeDeckId = null;
let activeAnnouncementId = null;
let drillState = null; // { deck, queue, index, flipped, reviewed, mode, history }

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

function esc(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatDateBox(isoDate) {
  const d = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(d.getTime())) return { mon: 'TBA', day: '--' };
  const mon = d.toLocaleString('en-US', { month: 'short' }).toUpperCase();
  const day = String(d.getDate()).padStart(2, '0');
  return { mon, day };
}

function getCompletedEvents() {
  try {
    return new Set(JSON.parse(localStorage.getItem(STORAGE_KEYS.completedEvents) || '[]'));
  } catch {
    return new Set();
  }
}

function toggleCompletedEvent(id) {
  const set = getCompletedEvents();
  if (set.has(id)) set.delete(id);
  else set.add(id);
  localStorage.setItem(STORAGE_KEYS.completedEvents, JSON.stringify([...set]));
  renderSidebarCalendar();
}

function applyTheme(theme) {
  document.body.classList.toggle('dark', theme === 'dark');
}

/* -------------------- Subtle Web Audio UI Feedback -------------------- */

let audioCtx = null;

function isSoundEnabled() {
  try {
    return localStorage.getItem('tsh_sound') !== 'off';
  } catch {
    return true;
  }
}

function applySoundUi() {
  const btn = $('#btn-sound');
  if (!btn) return;
  const on = isSoundEnabled();
  btn.classList.toggle('is-muted', !on);
  btn.setAttribute('aria-pressed', String(on));
  btn.title = on ? 'UI Sounds: On' : 'UI Sounds: Off';
}

function playTone(freq, duration = 0.06, type = 'sine', gainVal = 0.035, delay = 0) {
  if (!isSoundEnabled()) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  } catch {
    // Ignore audio errors on restricted devices
  }
}

const sfx = {
  boot: () => {
    // Editorial Bell (C5-E5-G5-D6) + Orbit Shimmer overtones
    playTone(523.25, 0.24, 'sine', 0.045, 0.02);
    playTone(659.25, 0.24, 'sine', 0.045, 0.11);
    playTone(783.99, 0.26, 'triangle', 0.035, 0.20);
    playTone(1174.66, 0.48, 'sine', 0.042, 0.29);
    playTone(1567.98, 0.40, 'triangle', 0.018, 0.32);
  },
  flip: () => playTone(520, 0.045, 'triangle', 0.025),
  tick: () => playTone(660, 0.035, 'sine', 0.02),
  complete: () => {
    playTone(587.33, 0.09, 'sine', 0.03, 0);
    playTone(880, 0.14, 'sine', 0.035, 0.07);
  },
  sent: () => {
    playTone(523.25, 0.08, 'sine', 0.03, 0);
    playTone(783.99, 0.12, 'sine', 0.03, 0.06);
  },
};

let statusTimer = null;

function setStatusPill(offline, updatedCount = 0) {
  const pill = $('#status-pill');
  if (!pill) return;
  if (statusTimer) {
    clearTimeout(statusTimer);
    statusTimer = null;
  }
  pill.classList.remove('offline', 'online', 'synced');

  if (offline) {
    pill.textContent = 'Offline Mode';
    pill.classList.add('offline');
  } else if (updatedCount > 0) {
    pill.textContent = 'Synced new materials';
    pill.classList.add('synced');
    statusTimer = setTimeout(() => {
      setStatusPill(false, 0);
    }, 5000);
  } else {
    pill.textContent = 'Online';
    pill.classList.add('online');
  }
}

function showTab(tabName) {
  activeTab = tabName;
  $$('.view').forEach((el) => el.classList.remove('active'));
  const target = $(`#tab-${tabName}`);
  if (target) target.classList.add('active');

  $$('.tab').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
  });
}

/* -------------------- Mobile Strip & Sidebar -------------------- */

function parseLocalDate(dateStr) {
  if (typeof dateStr !== 'string') return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr.trim());
  if (m) {
    return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  }
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return null;
  d.setHours(0, 0, 0, 0);
  return d;
}

function getUpcomingCalendarEvents() {
  const list = sslgData?.calendar;
  if (!Array.isArray(list)) return [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayMs = today.getTime();

  return list
    .map((evt) => {
      const d = parseLocalDate(evt.date);
      const ms = d ? d.getTime() : Number.MAX_SAFE_INTEGER;
      return { evt, ms, isToday: Boolean(d && ms === todayMs) };
    })
    .filter((item) => item.ms >= todayMs)
    .sort((a, b) => a.ms - b.ms);
}

function renderMobileStrip() {
  const strip = $('#mobile-strip');
  if (!strip || !sslgData?.calendar) return;
  const upcoming = getUpcomingCalendarEvents();
  strip.style.display = upcoming.length ? '' : 'none';
  strip.innerHTML = upcoming
    .map(({ evt, isToday }) => {
      const { mon, day } = formatDateBox(evt.date);
      return `<div class="strip-chip${isToday ? ' is-today' : ''}"><span class="strip-date">${esc(mon)} ${esc(day)}</span><span>${esc(evt.title)}</span></div>`;
    })
    .join('');
}

function renderSidebarCalendar() {
  const container = $('#sidebar-calendar');
  if (!container || !sslgData?.calendar) return;
  const upcoming = getUpcomingCalendarEvents();

  if (!upcoming.length) {
    container.innerHTML = '<p class="muted-sm">No upcoming events.</p>';
    return;
  }

  container.innerHTML = upcoming
    .map(({ evt, isToday }) => {
      const { mon, day } = formatDateBox(evt.date);
      return `
        <div class="deadline${isToday ? ' is-today' : ''}">
          <div class="date-box">${esc(mon)}<br/>${esc(day)}</div>
          <div style="flex:1">
            <strong>${esc(evt.title)}${isToday ? ' <span class="today-badge">Today</span>' : ''}</strong>
            <div class="deadline-meta">${esc(evt.time || '')}${evt.location ? ` • ${esc(evt.location)}` : ''}</div>
          </div>
        </div>`;
    })
    .join('');
}

/* -------------------- Bulletin Tab -------------------- */

function renderBulletin() {
  const container = $('#tab-bulletin');
  if (!container) return;

  const announcements = sslgData?.announcements || [];

  if (activeAnnouncementId) {
    const ann = announcements.find((a) => a.id === activeAnnouncementId);
    if (!ann) {
      activeAnnouncementId = null;
    } else {
      container.innerHTML = `
        <article class="reader-card">
          <div class="reader-top">
            <button class="btn-ghost" type="button" id="btn-back-bulletin">&larr; Back to Bulletin</button>
            <span class="tag tag-forest">${esc(ann.category || 'Notice')}</span>
          </div>
          <div class="section-kicker">SSLG Dispatch${ann.publishedAt ? ` • ${esc(ann.publishedAt)}` : ''}</div>
          <h1>${esc(ann.title)}</h1>
          ${ann.summary ? `<p class="lead-body" style="margin-top:6px;">${esc(ann.summary)}</p>` : ''}
          <div class="prose">${renderMathInHtml(ann.bodyHtml || '')}</div>
        </article>`;

      $('#btn-back-bulletin').addEventListener('click', () => {
        activeAnnouncementId = null;
        router.navigate('#/bulletin');
      });
      return;
    }
  }

  const featured = announcements.find((a) => a.priority === 'featured') || announcements[0];
  const otherAnnouncements = announcements.filter((a) => a !== featured);
  const reviewers = gradeData?.reviewers || [];
  const bookmarks = new Set(state.getBookmarks());

  const leadHtml = featured
    ? `
      <article class="lead-story dispatch-memo">
        <div class="dispatch-memo-bar">
          <span>${esc(featured.category || 'SSLG')}</span>
          ${(featured.publishedAt || featured.author) ? `<span class="dispatch-memo-meta">${esc([featured.author, featured.publishedAt].filter(Boolean).join(' • '))}</span>` : ''}
        </div>
        <h1>${esc(featured.title)}</h1>
        ${featured.summary ? `<p class="lead-body">${esc(featured.summary)}</p>` : ''}
        <div class="prose">${renderMathInHtml(featured.bodyHtml || '')}</div>
        <div class="lead-actions">
          <button class="btn-outline" type="button" data-nav="#/vault">Study Vault &rarr;</button>
          <button class="btn-ghost" type="button" data-nav="#/flashcards">Active Recall</button>
        </div>
      </article>`
    : `
      <div class="page-header">
        <h1>The TagSci Student Hub</h1>
        <p class="page-sub">No announcements right now.</p>
      </div>`;

  const dispatchesHtml = otherAnnouncements.length
    ? `
      <div class="section-kicker" style="margin-top: 8px;">Campus Dispatches</div>
      <div class="article-list" style="margin-bottom: 22px;">
        ${otherAnnouncements
          .map(
            (a) => `
          <div class="article-row" data-nav="#/sslg/announcement/${esc(a.id)}">
            <div>
              <h3>${esc(a.title)}</h3>
              <p>${esc(a.summary || '')}</p>
            </div>
            <div class="row-meta">
              <span class="tag tag-forest">${esc(a.category || 'Notice')}</span>
            </div>
          </div>`
          )
          .join('')}
      </div>`
    : '';

  const reviewersHtml = `
    <div class="section-kicker">Recently Published Grade 11 Reviewers</div>
    <div class="article-list">
      ${
        reviewers.length
          ? reviewers
              .map((r) => {
                const isSaved = bookmarks.has(r.id);
                return `
                <div class="article-row" data-open-reviewer="${esc(r.id)}">
                  <div>
                    <h3>${esc(r.title)}</h3>
                    <p>${esc(r.subjectName)} ${r.quarter ? `• ${esc(r.quarter)}` : ''} • ${renderMathInHtml(esc(r.excerpt))}</p>
                  </div>
                  <div class="row-meta">
                    <span class="tag">${esc(r.subjectName)}</span>
                    <button class="bookmark-btn ${isSaved ? 'saved' : ''}" type="button" data-bookmark="${esc(r.id)}" aria-label="Bookmark reviewer">
                      ${isSaved ? 'Saved' : 'Save'}
                    </button>
                  </div>
                </div>`;
              })
              .join('')
          : '<p class="muted-sm" style="padding: 14px 0;">No Grade 11 reviewers published yet.</p>'
      }
    </div>`;

  container.innerHTML = leadHtml + dispatchesHtml + reviewersHtml;

  container.querySelectorAll('[data-nav]').forEach((el) => {
    el.addEventListener('click', () => router.navigate(el.dataset.nav));
  });
  container.querySelectorAll('[data-open-reviewer]').forEach((row) => {
    row.addEventListener('click', (e) => {
      if (e.target.closest('[data-bookmark]')) return;
      router.navigate(`#/library/${ACTIVE_GRADE}/${row.dataset.openReviewer}`);
    });
  });
  container.querySelectorAll('[data-bookmark]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      state.toggleBookmark(btn.dataset.bookmark);
      renderBulletin();
      if (activeTab === 'vault') renderVault();
    });
  });
}

/* -------------------- Study Vault Tab -------------------- */

function renderVault() {
  const container = $('#tab-vault');
  if (!container) return;

  const reviewers = gradeData?.reviewers || [];
  const bookmarks = new Set(state.getBookmarks());

  // Reader mode if a reviewer/module is selected
  if (activeReviewerId) {
    const rev = reviewers.find((r) => r.id === activeReviewerId);
    if (!rev) {
      activeReviewerId = null;
    } else {
      const isSaved = bookmarks.has(rev.id);
      const typeLabel = rev.type === 'module' ? 'Module' : 'Reviewer';
      const attachmentHtml = rev.attachment
        ? `
          <div style="margin: 12px 0;">
            <a class="btn-outline" style="margin-top:0;" href="${esc(rev.attachment)}" target="_blank" rel="noopener noreferrer">Open / Download PDF &rarr;</a>
          </div>`
        : '';
      const formulasHtml =
        rev.formulas && rev.formulas.length
          ? `
          <div class="formula-box">
            <div class="section-kicker" style="margin-bottom: 4px;">Formula Sheet</div>
            ${rev.formulas
              .map(
                (f) => `
              <div class="formula-item">
                <span class="formula-label">${esc(f.label)}</span>
                <code class="formula-expr">${renderFormulaExpr(f.expr)}</code>
              </div>`
              )
              .join('')}
          </div>`
          : '';

      container.innerHTML = `
        <article class="reader-card">
          <div class="reader-top">
            <button class="btn-ghost" type="button" id="btn-back-vault">&larr; Back to Study Vault</button>
            <button class="bookmark-btn ${isSaved ? 'saved' : ''}" type="button" id="btn-reader-bookmark">
              ${isSaved ? 'Saved' : `Save ${typeLabel}`}
            </button>
          </div>
          <div class="section-kicker">${esc(typeLabel)} • ${esc(rev.subjectName)}${(rev.term || rev.quarter) ? ` • ${esc(rev.term || rev.quarter)}` : ''} • Grade 11</div>
          <h1>${esc(rev.title)}</h1>
          <p class="muted-xs" style="margin-bottom: 12px;">By ${esc(rev.author || 'SSLG Academic Committee')}</p>
          ${attachmentHtml}
          ${formulasHtml}
          <div class="prose">${renderMathInHtml(rev.bodyHtml || '')}</div>
        </article>`;

      $('#btn-back-vault').addEventListener('click', () => {
        activeReviewerId = null;
        router.navigate('#/vault');
      });
      $('#btn-reader-bookmark').addEventListener('click', () => {
        state.toggleBookmark(rev.id);
        renderVault();
        renderBulletin();
      });
      return;
    }
  }

  // Filter by upper row (type: all | reviewer | module | saved)
  const typeFiltered = reviewers.filter((r) => {
    const itemType = r.type === 'module' ? 'module' : 'reviewer';
    if (vaultType === 'saved') return bookmarks.has(r.id);
    if (vaultType !== 'all' && itemType !== vaultType) return false;
    return true;
  });

  // Derive subjects dynamically from the matching items
  const dynamicSubjectsMap = new Map();
  for (const r of typeFiltered) {
    if (r.subject && !dynamicSubjectsMap.has(r.subject)) {
      dynamicSubjectsMap.set(r.subject, r.subjectName || r.subject);
    }
  }
  const dynamicSubjects = Array.from(dynamicSubjectsMap, ([id, name]) => ({ id, name }));
  if (vaultSubject !== 'all' && !dynamicSubjectsMap.has(vaultSubject)) {
    vaultSubject = 'all';
  }

  // Filter by lower row (subject) + keyword search
  const filtered = typeFiltered.filter((r) => {
    if (vaultSubject !== 'all' && r.subject !== vaultSubject) return false;
    if (vaultQuery.trim()) {
      const q = vaultQuery.trim().toLowerCase();
      const hay = `${r.title} ${r.subjectName} ${(r.tags || []).join(' ')} ${r.excerpt}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  container.innerHTML = `
    <div class="page-header">
      <h1>Study Vault</h1>
      <p class="page-sub">Reviewers, modules, and formula sheets.</p>
    </div>

    <div class="filter-bar filter-bar-upper" aria-label="Resource Type Filter">
      <button class="pill ${vaultType === 'all' ? 'active' : ''}" type="button" data-type="all">All</button>
      <button class="pill ${vaultType === 'reviewer' ? 'active' : ''}" type="button" data-type="reviewer">Reviewer</button>
      <button class="pill ${vaultType === 'module' ? 'active' : ''}" type="button" data-type="module">Module</button>
      <button class="pill ${vaultType === 'saved' ? 'active' : ''}" type="button" data-type="saved">Saved (${bookmarks.size})</button>
      <input id="vault-filter-input" class="filter-input" type="search" placeholder="Filter topics…" value="${esc(vaultQuery)}" />
    </div>

    <div class="filter-bar filter-bar-subjects" aria-label="Subject Filter">
      <button class="pill ${vaultSubject === 'all' ? 'active' : ''}" type="button" data-subj="all">All Subjects</button>
      ${dynamicSubjects
        .map(
          (s) =>
            `<button class="pill ${vaultSubject === s.id ? 'active' : ''}" type="button" data-subj="${esc(s.id)}">${esc(s.name)}</button>`
        )
        .join('')}
    </div>

    <div class="article-list">
      ${
        filtered.length
          ? filtered
              .map((r) => {
                const isSaved = bookmarks.has(r.id);
                const typeLabel = r.type === 'module' ? 'Module' : 'Reviewer';
                const formulaCount = r.formulas?.length || 0;
                const formulaMeta = formulaCount > 0 ? ` • ${formulaCount} ${formulaCount === 1 ? 'formula' : 'formulas'}` : '';
                return `
                <div class="article-row" data-open-reviewer="${esc(r.id)}">
                  <div>
                    <h3>${esc(r.title)}</h3>
                    <p>${esc(r.subjectName)}${(r.term || r.quarter) ? ` • ${esc(r.term || r.quarter)}` : ''}${formulaMeta}</p>
                  </div>
                  <div class="row-meta">
                    <span class="tag tag-forest">${esc(typeLabel)}</span>
                    <span class="tag">${esc(r.subjectName)}</span>
                    <button class="bookmark-btn ${isSaved ? 'saved' : ''}" type="button" data-bookmark="${esc(r.id)}">
                      ${isSaved ? 'Saved' : 'Save'}
                    </button>
                  </div>
                </div>`;
              })
              .join('')
          : '<p class="muted-sm" style="padding: 16px 0;">No matching Grade 11 materials found.</p>'
      }
    </div>`;

  container.querySelectorAll('[data-type]').forEach((btn) => {
    btn.addEventListener('click', () => {
      vaultType = btn.dataset.type;
      renderVault();
    });
  });

  container.querySelectorAll('[data-subj]').forEach((btn) => {
    btn.addEventListener('click', () => {
      vaultSubject = btn.dataset.subj;
      renderVault();
    });
  });

  const input = $('#vault-filter-input');
  if (input) {
    input.addEventListener('input', (e) => {
      vaultQuery = e.target.value;
      renderVault();
      const nextInput = $('#vault-filter-input');
      if (nextInput) {
        nextInput.focus();
        nextInput.setSelectionRange(vaultQuery.length, vaultQuery.length);
      }
    });
  }

  container.querySelectorAll('[data-open-reviewer]').forEach((row) => {
    row.addEventListener('click', (e) => {
      if (e.target.closest('[data-bookmark]')) return;
      router.navigate(`#/library/${ACTIVE_GRADE}/${row.dataset.openReviewer}`);
    });
  });

  container.querySelectorAll('[data-bookmark]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      state.toggleBookmark(btn.dataset.bookmark);
      renderVault();
      renderBulletin();
    });
  });
}

/* -------------------- Active Recall (MCQ Test System) -------------------- */

const MCQ_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
let testTimerHandle = null;

function shuffleArray(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function stopTestTimer() {
  if (testTimerHandle) {
    clearInterval(testTimerHandle);
    testTimerHandle = null;
  }
}

function formatClock(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function isMcqItem(item) {
  return Boolean(item && Array.isArray(item.questions) && item.questions.length > 0);
}

function startDeckDrill(deck, { cram = false, shuffle = false } = {}) {
  stopTestTimer();
  const progress = state.getSrsProgress();
  const now = Date.now();
  const dueCards = (deck.cards || []).filter((c) => !progress[c.id] || progress[c.id].dueAt <= now);
  const useDue = !cram && dueCards.length > 0;
  let queue = useDue ? [...dueCards] : [...(deck.cards || [])];
  if (shuffle) queue = shuffleArray(queue);

  drillState = {
    kind: 'deck',
    deck,
    queue,
    index: 0,
    flipped: false,
    reviewed: 0,
    mode: useDue ? 'due' : 'cram',
    history: [],
  };
}

function rateCurrentCard(quality) {
  if (!drillState || drillState.kind !== 'deck' || drillState.index >= drillState.queue.length) return;
  const card = drillState.queue[drillState.index];
  const prevSrs = state.getSrsProgress()[card.id] || null;
  let requeuedAt = null;

  state.reviewCard(card.id, quality);

  if (quality < 3) {
    const insertAt = Math.min(drillState.index + 3, drillState.queue.length);
    drillState.queue.splice(insertAt, 0, card);
    requeuedAt = insertAt;
  }

  drillState.history.push({
    cardId: card.id,
    prevSrs,
    prevIndex: drillState.index,
    requeuedAt,
  });

  drillState.index += 1;
  drillState.flipped = false;
  drillState.reviewed += 1;
  renderFlashcards();
  scrollPageTop();
}

function undoLastRating() {
  if (!drillState || drillState.kind !== 'deck' || !drillState.history.length) return;
  const last = drillState.history.pop();
  state.restoreCardSrs(last.cardId, last.prevSrs);
  if (last.requeuedAt !== null) {
    drillState.queue.splice(last.requeuedAt, 1);
  }
  drillState.index = last.prevIndex;
  drillState.flipped = true;
  drillState.reviewed = Math.max(0, drillState.reviewed - 1);
  renderFlashcards();
}

function startTestSession(test, { mode = 'practice', shuffleQ = true, shuffleC = true, onlyIds = null } = {}) {
  stopTestTimer();
  const baseQuestions = test.questions || [];
  let qs = onlyIds ? baseQuestions.filter((q) => onlyIds.includes(q.id)) : [...baseQuestions];
  if (shuffleQ) qs = shuffleArray(qs);

  const prepared = qs.map((q) => {
    const indexed = (q.choices || []).map((text, idx) => ({ text, isCorrect: idx === q.answer }));
    const finalChoices = shuffleC ? shuffleArray(indexed) : indexed;
    return {
      ...q,
      choices: finalChoices.map((c) => c.text),
      answer: finalChoices.findIndex((c) => c.isCorrect),
    };
  });

  const minutes = Number(test.minutes) || Math.max(3, Math.ceil(prepared.length * 1.5));
  drillState = {
    kind: 'test',
    test,
    mode,
    questions: prepared,
    index: 0,
    answers: {},
    flagged: new Set(),
    showNav: false,
    submitted: false,
    reviewFilter: 'all',
    startedAt: Date.now(),
    secondsLeft: mode === 'exam' ? minutes * 60 : 0,
    elapsedSec: 0,
  };

  if (mode === 'exam') {
    testTimerHandle = setInterval(() => {
      if (!drillState || drillState.submitted) return stopTestTimer();
      drillState.secondsLeft = Math.max(0, drillState.secondsLeft - 1);
      const timerEl = document.getElementById('mcq-timer');
      if (timerEl) timerEl.textContent = formatClock(drillState.secondsLeft);
      if (drillState.secondsLeft === 0) submitTestSession();
    }, 1000);
  }
}

function selectMcqChoice(choiceIdx) {
  if (!drillState || drillState.submitted) return;
  const q = drillState.questions[drillState.index];
  if (!q) return;
  if (drillState.mode === 'practice' && drillState.answers[q.id] !== undefined) return;
  drillState.answers[q.id] = choiceIdx;
  sfx.tick();
  renderFlashcards();
}

function submitTestSession() {
  if (!drillState || drillState.submitted) return;
  stopTestTimer();
  drillState.submitted = true;
  drillState.elapsedSec = Math.round((Date.now() - drillState.startedAt) / 1000);

  const total = drillState.questions.length;
  const missedIds = [];
  let correct = 0;
  for (const q of drillState.questions) {
    if (drillState.answers[q.id] === q.answer) correct += 1;
    else missedIds.push(q.id);
  }
  const pct = Math.round((correct / Math.max(1, total)) * 100);
  state.saveTestResult(drillState.test.id, { score: correct, total, pct, missedIds });
  sfx.complete();
  renderFlashcards();
  scrollPageTop();
}

function renderMcqExcerpt(q) {
  if (!q || !q.excerpt) return '';
  return `
    <blockquote class="mcq-excerpt">
      <div class="mcq-excerpt-body">${renderMathInHtml(esc(q.excerpt))}</div>
      ${q.source ? `<cite class="mcq-excerpt-source">${esc(q.source)}</cite>` : ''}
    </blockquote>`;
}

function renderFlashcardDeckStage(container, deck) {
  if (!drillState || drillState.kind !== 'deck' || drillState.deck.id !== deck.id) {
    startDeckDrill(deck);
  }

  if (drillState.index >= drillState.queue.length) {
    const stats = state.getDeckStats(deck);
    container.innerHTML = `
      <div class="flashcard-stage">
        <div class="flashcard-progress"><div class="flashcard-progress-fill" style="width:100%;"></div></div>
        <div class="section-kicker">${esc(deck.subjectName)} • Session Complete</div>
        <h1 style="font-family:'Newsreader',Georgia,serif;margin-bottom:8px;">Nice work!</h1>
        <p class="muted-sm" style="margin-bottom:16px;">
          You completed ${drillState.reviewed} review(s) in <strong>${esc(deck.title)}</strong>.
          Mastered: ${stats.mastered}/${stats.total} • Due now: ${stats.due}.
        </p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn-outline" type="button" id="btn-drill-again">Cram All Cards</button>
          <button class="btn-ghost" type="button" id="btn-drill-shuffle">Shuffle &amp; Cram</button>
          <button class="btn-ghost" type="button" id="btn-reset-deck">Reset Progress</button>
          <button class="btn-ghost" type="button" id="btn-back-decks">Back to Active Recall</button>
        </div>
      </div>`;

    $('#btn-drill-again').addEventListener('click', () => {
      startDeckDrill(deck, { cram: true });
      renderFlashcards();
    });
    $('#btn-drill-shuffle').addEventListener('click', () => {
      startDeckDrill(deck, { cram: true, shuffle: true });
      renderFlashcards();
    });
    $('#btn-reset-deck').addEventListener('click', () => {
      state.resetDeckProgress(deck);
      startDeckDrill(deck);
      renderFlashcards();
    });
    $('#btn-back-decks').addEventListener('click', () => {
      activeDeckId = null;
      drillState = null;
      router.navigate('#/flashcards');
    });
    return;
  }

  const card = drillState.queue[drillState.index];
  const pct = Math.round((drillState.index / Math.max(1, drillState.queue.length)) * 100);
  const nextDays = state.previewReviewInterval(card.id, 4);
  const nextLabel = nextDays === 1 ? '1 day' : `${nextDays} days`;

  container.innerHTML = `
    <div class="flashcard-stage">
      <div class="flashcard-progress" aria-hidden="true">
        <div class="flashcard-progress-fill" style="width:${pct}%;"></div>
      </div>
      <div class="reader-top">
        <button class="btn-ghost" type="button" id="btn-back-decks">&larr; Decks</button>
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          <button class="ctrl-btn" type="button" id="btn-undo-card" ${drillState.history.length ? '' : 'disabled'} title="Undo last rating (Z)">Undo</button>
          <button class="ctrl-btn" type="button" id="btn-shuffle-deck" title="Shuffle remaining cards">Shuffle</button>
          <span class="muted-xs">${drillState.index + 1} / ${drillState.queue.length}</span>
        </div>
      </div>
      <div class="section-kicker">${esc(deck.subjectName)} • ${esc(deck.title)}</div>

      <div class="flashcard-face${drillState.flipped ? ' is-flipped' : ''}" id="flashcard-face" role="button" tabindex="0" aria-label="Flip flashcard">
        <span class="muted-xs" style="margin-bottom:8px;">${drillState.flipped ? 'ANSWER' : 'PROMPT • Tap to flip'}</span>
        <h2>${renderMathInHtml(esc(drillState.flipped ? card.back : card.front))}</h2>
      </div>

      ${
        drillState.flipped
          ? `
        <div class="srs-actions">
          <button class="srs-btn again" type="button" data-q="0">
            <strong>Still Learning</strong>
            <span>Re-queue in session</span>
          </button>
          <button class="srs-btn good" type="button" data-q="4">
            <strong>Got It</strong>
            <span>Next: ${nextLabel}</span>
          </button>
        </div>`
          : `<button class="btn-outline" type="button" id="btn-flip-card" style="width:100%;min-height:48px;">Show Answer</button>`
      }
      <div class="flashcard-hint">Space / Enter: Flip • 1: Still Learning • 2: Got It • Z: Undo</div>
    </div>`;

  $('#btn-back-decks').addEventListener('click', () => {
    activeDeckId = null;
    drillState = null;
    router.navigate('#/flashcards');
  });

  $('#btn-undo-card')?.addEventListener('click', undoLastRating);
  $('#btn-shuffle-deck')?.addEventListener('click', () => {
    const done = drillState.queue.slice(0, drillState.index);
    const rest = shuffleArray(drillState.queue.slice(drillState.index));
    drillState.queue = [...done, ...rest];
    drillState.flipped = false;
    renderFlashcards();
  });

  const flip = () => {
    drillState.flipped = !drillState.flipped;
    sfx.flip();
    renderFlashcards();
  };

  $('#flashcard-face').addEventListener('click', flip);
  $('#flashcard-face').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.code === 'Space') {
      e.preventDefault();
      flip();
    }
  });
  $('#btn-flip-card')?.addEventListener('click', flip);
  container.querySelectorAll('[data-q]').forEach((btn) => {
    btn.addEventListener('click', () => rateCurrentCard(Number(btn.dataset.q)));
  });
}

function renderFlashcards() {
  const container = $('#tab-flashcards');
  if (!container) return;

  const tests = gradeData?.flashcardDecks || [];
  const subjects = gradeData?.subjects || [];

  if (activeDeckId) {
    const test = tests.find((d) => d.id === activeDeckId);
    if (!test) {
      stopTestTimer();
      activeDeckId = null;
      drillState = null;
    } else if (!isMcqItem(test)) {
      renderFlashcardDeckStage(container, test);
      return;
    } else {
      if (!drillState || drillState.kind !== 'test' || drillState.test.id !== test.id) {
        startTestSession(test, { mode: 'practice' });
      }

      // 1. Results & Review Screen
      if (drillState.submitted) {
        const total = drillState.questions.length;
        const correct = drillState.questions.filter((q) => drillState.answers[q.id] === q.answer).length;
        const pct = Math.round((correct / Math.max(1, total)) * 100);
        const missedIds = drillState.questions
          .filter((q) => drillState.answers[q.id] !== q.answer)
          .map((q) => q.id);
        const reviewList =
          drillState.reviewFilter === 'wrong'
            ? drillState.questions.filter((q) => drillState.answers[q.id] !== q.answer)
            : drillState.questions;
        const stats = state.getTestStats(test.id);

        container.innerHTML = `
          <div class="flashcard-stage" style="margin-bottom:16px;">
            <div class="flashcard-progress"><div class="flashcard-progress-fill" style="width:${pct}%;"></div></div>
            <div class="section-kicker">${esc(test.subjectName)} • Results</div>
            <h1 style="font-family:'Newsreader',Georgia,serif;margin-bottom:6px;">${correct} / ${total} (${pct}%)</h1>
            <p class="muted-sm" style="margin-bottom:16px;">
              Mode: ${drillState.mode === 'exam' ? 'Exam' : 'Practice'} • Time: ${formatClock(drillState.elapsedSec)}${stats ? ` • Best: ${stats.bestPct}%` : ''}
            </p>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              ${missedIds.length ? `<button class="btn-outline" style="margin-top:0;" type="button" id="btn-retry-missed">Retry Missed (${missedIds.length})</button>` : ''}
              <button class="btn-ghost" type="button" id="btn-retake-test">Retake Full Test</button>
              <button class="btn-ghost" type="button" id="btn-back-tests">Back to Tests</button>
            </div>
          </div>

          <div class="filter-bar">
            <button class="pill ${drillState.reviewFilter === 'all' ? 'active' : ''}" type="button" data-rev-filter="all">All (${total})</button>
            <button class="pill ${drillState.reviewFilter === 'wrong' ? 'active' : ''}" type="button" data-rev-filter="wrong">Incorrect (${missedIds.length})</button>
          </div>

          <div class="flashcard-stage">
            ${
              reviewList.length
                ? reviewList
                    .map((q, idx) => {
                      const chosen = drillState.answers[q.id];
                      const isRight = chosen === q.answer;
                      return `
                      <div class="mcq-review-item">
                        <div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:6px;">
                          <span class="section-kicker" style="margin-bottom:0;">Question ${idx + 1}</span>
                          <span class="tag ${isRight ? 'tag-forest' : ''}">${isRight ? 'Correct' : chosen === undefined ? 'Unanswered' : 'Incorrect'}</span>
                        </div>
                        ${renderMcqExcerpt(q)}
                        <p style="font-weight:600;margin-bottom:8px;">${renderMathInHtml(esc(q.prompt))}</p>
                        ${
                          chosen !== undefined && !isRight
                            ? `<p class="muted-sm" style="color:var(--danger);">Your answer: ${MCQ_LETTERS[chosen]}. ${renderMathInHtml(esc(q.choices[chosen]))}</p>`
                            : ''
                        }
                        <p class="muted-sm" style="color:var(--forest);font-weight:600;">Correct answer: ${MCQ_LETTERS[q.answer]}. ${renderMathInHtml(esc(q.choices[q.answer]))}</p>
                        ${q.explanation ? `<div class="mcq-explain"><strong>Explanation:</strong> ${renderMathInHtml(esc(q.explanation))}</div>` : ''}
                      </div>`;
                    })
                    .join('')
                : '<p class="muted-sm">Perfect score — no incorrect answers to review!</p>'
            }
          </div>`;

        $('#btn-retry-missed')?.addEventListener('click', () => {
          startTestSession(test, { mode: 'practice', onlyIds: missedIds });
          renderFlashcards();
        });
        $('#btn-retake-test')?.addEventListener('click', () => {
          startTestSession(test, { mode: drillState.mode });
          renderFlashcards();
        });
        $('#btn-back-tests')?.addEventListener('click', () => {
          stopTestTimer();
          activeDeckId = null;
          drillState = null;
          router.navigate('#/flashcards');
        });
        container.querySelectorAll('[data-rev-filter]').forEach((btn) => {
          btn.addEventListener('click', () => {
            drillState.reviewFilter = btn.dataset.revFilter;
            renderFlashcards();
          });
        });
        return;
      }

      // 2. Active Question Stage
      const q = drillState.questions[drillState.index];
      const chosen = drillState.answers[q.id];
      const hasAnswered = chosen !== undefined;
      const showFeedback = drillState.mode === 'practice' && hasAnswered;
      const pct = Math.round(((drillState.index + 1) / Math.max(1, drillState.questions.length)) * 100);
      const answeredCount = Object.keys(drillState.answers).length;
      const isLast = drillState.index === drillState.questions.length - 1;

      container.innerHTML = `
        <div class="flashcard-stage">
          <div class="flashcard-progress" aria-hidden="true">
            <div class="flashcard-progress-fill" style="width:${pct}%;"></div>
          </div>
          <div class="reader-top">
            <button class="btn-ghost" type="button" id="btn-back-tests">&larr; Tests</button>
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              ${
                drillState.mode === 'exam'
                  ? `<span class="tag" id="mcq-timer">${formatClock(drillState.secondsLeft)}</span>`
                  : `<span class="tag tag-forest">Practice</span>`
              }
              <button class="ctrl-btn" type="button" id="btn-flag-q">${drillState.flagged.has(q.id) ? 'Flagged ★' : 'Flag'}</button>
              <button class="ctrl-btn" type="button" id="btn-toggle-nav">Grid (${answeredCount}/${drillState.questions.length})</button>
            </div>
          </div>

          ${
            drillState.showNav
              ? `
            <div class="mcq-nav-grid">
              ${drillState.questions
                .map(
                  (item, i) => `
                <button type="button" data-jump-q="${i}"
                  class="mcq-nav-dot ${i === drillState.index ? 'current' : ''} ${drillState.answers[item.id] !== undefined ? 'answered' : ''} ${drillState.flagged.has(item.id) ? 'flagged' : ''}">
                  ${i + 1}
                </button>`
                )
                .join('')}
            </div>`
              : ''
          }

          <div class="section-kicker">${esc(test.subjectName)} • ${esc(test.title)} • Question ${drillState.index + 1} of ${drillState.questions.length}</div>
          ${renderMcqExcerpt(q)}
          <div class="mcq-prompt">${renderMathInHtml(esc(q.prompt))}</div>

          <div class="mcq-choices">
            ${q.choices
              .map((text, idx) => {
                let cls = '';
                if (showFeedback) {
                  if (idx === q.answer) cls = 'correct';
                  else if (idx === chosen) cls = 'wrong';
                } else if (idx === chosen) {
                  cls = 'selected';
                }
                return `
                <button class="mcq-choice ${cls}" type="button" data-choice="${idx}" ${showFeedback ? 'disabled' : ''}>
                  <span class="mcq-key">${MCQ_LETTERS[idx] || idx + 1}</span>
                  <span>${renderMathInHtml(esc(text))}</span>
                </button>`;
              })
              .join('')}
          </div>

          ${showFeedback && q.explanation ? `<div class="mcq-explain"><strong>Explanation:</strong> ${renderMathInHtml(esc(q.explanation))}</div>` : ''}

          <div class="mcq-stage-footer">
            <button class="btn-ghost" type="button" id="btn-prev-q" ${drillState.index === 0 ? 'disabled' : ''}>&larr; Previous</button>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              ${
                !isLast
                  ? `<button class="btn-outline" style="margin-top:0;" type="button" id="btn-next-q">Next &rarr;</button>`
                  : `<button class="btn-outline" style="margin-top:0;" type="button" id="btn-submit-test">Submit Test</button>`
              }
            </div>
          </div>

          <div class="flashcard-hint">1–4 or A–D: Choose • &larr;/&rarr;: Navigate • F: Flag</div>
        </div>`;

      $('#btn-back-tests').addEventListener('click', () => {
        stopTestTimer();
        activeDeckId = null;
        drillState = null;
        router.navigate('#/flashcards');
      });
      $('#btn-flag-q').addEventListener('click', () => {
        if (drillState.flagged.has(q.id)) drillState.flagged.delete(q.id);
        else drillState.flagged.add(q.id);
        renderFlashcards();
      });
      $('#btn-toggle-nav').addEventListener('click', () => {
        drillState.showNav = !drillState.showNav;
        renderFlashcards();
      });
      container.querySelectorAll('[data-jump-q]').forEach((btn) => {
        btn.addEventListener('click', () => {
          drillState.index = Number(btn.dataset.jumpQ);
          renderFlashcards();
          scrollPageTop();
        });
      });
      container.querySelectorAll('[data-choice]').forEach((btn) => {
        btn.addEventListener('click', () => selectMcqChoice(Number(btn.dataset.choice)));
      });
      $('#btn-prev-q')?.addEventListener('click', () => {
        if (drillState.index > 0) {
          drillState.index -= 1;
          renderFlashcards();
          scrollPageTop();
        }
      });
      $('#btn-next-q')?.addEventListener('click', () => {
        if (drillState.index < drillState.questions.length - 1) {
          drillState.index += 1;
          renderFlashcards();
          scrollPageTop();
        }
      });
      $('#btn-submit-test')?.addEventListener('click', submitTestSession);
      return;
    }
  }

  // 3. Test List View
  stopTestTimer();
  const filteredTests = tests.filter(
    (d) => flashcardSubject === 'all' || d.subject === flashcardSubject
  );

  container.innerHTML = `
    <div class="page-header">
      <h1>Active Recall</h1>
      <p class="page-sub">Flashcard decks and MCQ practice tests.</p>
    </div>

    <div class="filter-bar">
      <button class="pill ${flashcardSubject === 'all' ? 'active' : ''}" type="button" data-deck-subj="all">All Subjects</button>
      ${subjects
        .filter((s) => s.deckCount > 0)
        .map(
          (s) =>
            `<button class="pill ${flashcardSubject === s.id ? 'active' : ''}" type="button" data-deck-subj="${esc(s.id)}">${esc(s.name)}</button>`
        )
        .join('')}
    </div>

    <div class="article-list">
      ${
        filteredTests.length
          ? filteredTests
              .map((t) => {
                if (isMcqItem(t)) {
                  const qCount = t.questions.length;
                  const mins = Number(t.minutes) || Math.max(3, Math.ceil(qCount * 1.5));
                  const stats = state.getTestStats(t.id);
                  const bestPct = stats?.bestPct || 0;
                  return `
                  <div class="article-row" style="cursor:default;">
                    <div>
                      <h3>${esc(t.title)}</h3>
                      <p>${esc(t.subjectName)} • ${qCount} questions • ${mins} min exam${stats ? ` • Best: ${bestPct}%` : ''}</p>
                    </div>
                    <div class="row-meta" style="flex-wrap:wrap;">
                      ${stats ? `<div class="deck-meter" title="Best: ${bestPct}%"><div class="deck-meter-fill" style="width:${bestPct}%;"></div></div>` : ''}
                      <button class="btn-ghost" type="button" data-start-test="${esc(t.id)}" data-mode="practice">Practice</button>
                      <button class="btn-outline" style="margin-top:0;" type="button" data-start-test="${esc(t.id)}" data-mode="exam">Exam Mode</button>
                    </div>
                  </div>`;
                }

                const stats = state.getDeckStats(t);
                const pct = Math.round((stats.mastered / Math.max(1, stats.total)) * 100);
                return `
                <div class="article-row" style="cursor:default;">
                  <div>
                    <h3>${esc(t.title)}</h3>
                    <p>${esc(t.subjectName)} • ${stats.total} cards • ${stats.mastered} mastered • ${stats.due} due</p>
                  </div>
                  <div class="row-meta" style="flex-wrap:wrap;">
                    <div class="deck-meter" title="Mastered: ${pct}%"><div class="deck-meter-fill" style="width:${pct}%;"></div></div>
                    <button class="btn-ghost" type="button" data-start-deck="${esc(t.id)}" data-cram="1">Cram All</button>
                    <button class="btn-outline" style="margin-top:0;" type="button" data-start-deck="${esc(t.id)}" data-cram="0">${stats.due > 0 ? `Study (${stats.due} due)` : 'Review'}</button>
                  </div>
                </div>`;
              })
              .join('')
          : '<p class="muted-sm" style="padding: 16px 0;">No Grade 11 decks or tests available for this subject.</p>'
      }
    </div>`;

  container.querySelectorAll('[data-deck-subj]').forEach((btn) => {
    btn.addEventListener('click', () => {
      flashcardSubject = btn.dataset.deckSubj;
      renderFlashcards();
    });
  });

  container.querySelectorAll('[data-start-test]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const test = tests.find((t) => t.id === btn.dataset.startTest);
      if (!test) return;
      startTestSession(test, { mode: btn.dataset.mode });
      router.navigate(`#/practice/${ACTIVE_GRADE}/${test.id}`);
    });
  });

  container.querySelectorAll('[data-start-deck]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const deck = tests.find((t) => t.id === btn.dataset.startDeck);
      if (!deck) return;
      startDeckDrill(deck, { cram: btn.dataset.cram === '1' });
      router.navigate(`#/practice/${ACTIVE_GRADE}/${deck.id}`);
    });
  });
}

/* -------------------- Guidebook & SSLG Tabs -------------------- */

const GUIDEBOOK_KICKERS = {
  'institutional-foundation': 'Mission, Vision & Values',
  'code-of-conduct': 'Scientian Protocols',
  'types-of-offenses': 'Disciplinary Classifications',
};

function renderGuidebook(focusSectionId = null) {
  const container = $('#tab-guidebook');
  if (!container) return;

  const gb = sslgData?.guidebook || { title: 'Student Guidebook', sections: [] };
  const sections = gb.sections || [];

  container.innerHTML = `
    <div class="guidebook-toolbar">
      ${
        sections.length > 1
          ? `
        <div class="filter-bar" aria-label="Guidebook Sections">
          ${sections
            .map(
              (sec) =>
                `<button class="pill ${focusSectionId === sec.id ? 'active' : ''}" type="button" data-gb-jump="${esc(sec.id)}">${esc(sec.title)}</button>`
            )
            .join('')}
        </div>`
          : '<div></div>'
      }
      <button class="btn-outline guidebook-print-btn" type="button" id="btn-print-guidebook" title="Print Guidebook">
        Print
      </button>
    </div>

    <article class="guidebook-folio">
      <img src="./assets/tagsci-logo.png" alt="" aria-hidden="true" class="guidebook-watermark guidebook-watermark-top" />
      <img src="./assets/tagsci-logo.png" alt="" aria-hidden="true" class="guidebook-watermark guidebook-watermark-bottom" />

      <header class="guidebook-folio-header">
        <img src="./assets/tagsci-logo.png" alt="TagSci Official Crest" class="guidebook-crest" />
        <div class="section-kicker">Taguig Science High School • SSLG</div>
        <h1>${esc(gb.title)}</h1>
        ${
          gb.updatedAt
            ? `<p class="guidebook-meta">Official Handbook • Updated ${esc(gb.updatedAt)}</p>`
            : ''
        }
      </header>

      <div class="guidebook-folio-body">
        ${
          sections.length
            ? sections
                .map((sec) => {
                  const kicker = GUIDEBOOK_KICKERS[sec.id];
                  return `
              <section id="gb-${esc(sec.id)}" class="guidebook-folio-section" data-gb-section="${esc(sec.id)}">
                ${kicker ? `<div class="section-kicker">${esc(kicker)}</div>` : ''}
                <h2>${esc(sec.title)}</h2>
                <div class="prose">${renderMathInHtml(sec.bodyHtml || '')}</div>
              </section>`;
                })
                .join('')
            : '<p class="muted-sm">No guidebook sections published yet.</p>'
        }
      </div>

      <footer class="guidebook-folio-footer">
        <strong>Taguig Science High School • Supreme Secondary Learner Government (SSLG)</strong>
        <span>${esc(gb.title)}</span>
      </footer>
    </article>`;

  const printBtn = $('#btn-print-guidebook');
  if (printBtn) {
    printBtn.addEventListener('click', () => window.print());
  }

  container.querySelectorAll('[data-gb-jump]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(`gb-${btn.dataset.gbJump}`);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  if (focusSectionId) {
    const el = document.getElementById(`gb-${focusSectionId}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

let hotlineCategory = 'Academic';

function renderSSLG() {
  const container = $('#tab-sslg');
  if (!container) return;

  const committees = sslgData?.committees || [];
  const categories = ['Academic', 'Student Wellfare', 'Urgent', 'ETC'];

  container.innerHTML = `
    <section class="lead-story hotline-card">
      <h1>Representative Hotline</h1>
      <p class="lead-body">Message your Grade 11 SSLG reps.</p>

      <div class="filter-bar" style="margin-bottom:12px;" role="group" aria-label="Hotline Category">
        ${categories
          .map(
            (cat) =>
              `<button class="pill ${hotlineCategory === cat ? 'active' : ''}" type="button" data-hl-cat="${esc(cat)}">${esc(cat)}</button>`
          )
          .join('')}
      </div>

      <div class="hotline-anon-row">
        <label class="hotline-toggle">
          <input type="checkbox" id="hl-anon" />
          <span>Send anonymously</span>
        </label>
      </div>

      <div class="hotline-grid-2" id="hl-sender-wrap">
        <div class="hotline-field">
          <label for="hl-name">Name (optional)</label>
          <input id="hl-name" type="text" maxlength="80" placeholder="JV Rejuso" />
        </div>
        <div class="hotline-field">
          <label for="hl-section">Section (optional)</label>
          <input id="hl-section" type="text" maxlength="40" placeholder="11 - Franklin" />
        </div>
      </div>

      <div class="hotline-field">
        <label for="hl-message">Concern / Message</label>
        <textarea id="hl-message" maxlength="1800" placeholder="How can we help you?"></textarea>
      </div>

      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
        <button class="btn-outline" style="margin-top:0;" type="button" id="hl-submit">Send to Hotline</button>
      </div>
      <div id="hl-status" class="hotline-status" aria-live="polite"></div>
    </section>

    <div class="section-kicker">Committees &amp; Feedback</div>
    <div class="article-list">
      ${
        committees.length
          ? committees
              .map(
                (c) => `
              <div class="article-row" style="cursor:default;">
                <div>
                  <h3>${esc(c.name)}</h3>
                  <p>${esc(c.description)}</p>
                </div>
                <div class="row-meta">
                  ${
                    c.feedbackUrl
                      ? `<a class="btn-outline" style="margin-top:0;" href="${esc(c.feedbackUrl)}" target="_blank" rel="noopener noreferrer">Open Form &rarr;</a>`
                      : ''
                  }
                </div>
              </div>`
              )
              .join('')
          : '<p class="muted-sm" style="padding: 16px 0;">No committees listed yet.</p>'
      }
    </div>`;

  container.querySelectorAll('[data-hl-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      hotlineCategory = btn.dataset.hlCat;
      container.querySelectorAll('[data-hl-cat]').forEach((b) => {
        b.classList.toggle('active', b.dataset.hlCat === hotlineCategory);
      });
    });
  });

  const anonToggle = $('#hl-anon');
  const senderWrap = $('#hl-sender-wrap');
  anonToggle?.addEventListener('change', () => {
    if (senderWrap) senderWrap.style.display = anonToggle.checked ? 'none' : '';
  });

  $('#hl-submit')?.addEventListener('click', async () => {
    const msgEl = $('#hl-message');
    const nameEl = $('#hl-name');
    const sectionEl = $('#hl-section');
    const statusEl = $('#hl-status');
    const submitBtn = $('#hl-submit');
    const message = msgEl?.value.trim() || '';

    const cooldownUntil = Number(localStorage.getItem('tsh_hotline_until') || '0');
    const waitSec = Math.ceil((cooldownUntil - Date.now()) / 1000);
    if (waitSec > 0) {
      if (statusEl) {
        statusEl.className = 'hotline-status error';
        statusEl.textContent = `Please wait ${waitSec}s before sending another message.`;
      }
      return;
    }

    if (!message) {
      if (statusEl) {
        statusEl.className = 'hotline-status error';
        statusEl.textContent = 'Please write a message first.';
      }
      return;
    }

    if (submitBtn) submitBtn.disabled = true;
    if (statusEl) {
      statusEl.className = 'hotline-status';
      statusEl.textContent = 'Sending to SSLG Hotline…';
    }

    try {
      const res = await fetch(`${ADMIN_WORKER_URL}/api/hotline`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: hotlineCategory,
          anonymous: Boolean(anonToggle?.checked),
          name: nameEl?.value.trim() || '',
          section: sectionEl?.value.trim() || '',
          message,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);

      localStorage.setItem('tsh_hotline_until', String(Date.now() + 60_000));
      if (msgEl) msgEl.value = '';
      sfx.sent();
      if (statusEl) {
        statusEl.className = 'hotline-status ok';
        statusEl.textContent = 'Sent! Your Grade 11 SSLG Representative has received your message.';
      }
    } catch (err) {
      if (statusEl) {
        statusEl.className = 'hotline-status error';
        statusEl.textContent = err.message || 'Could not send message right now.';
      }
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}

/* -------------------- Search Modal -------------------- */

function openSearchModal() {
  const modal = $('#search-modal');
  const input = $('#search-input');
  if (!modal || !input) return;
  modal.hidden = false;
  input.value = '';
  input.focus();
  $('#search-results').innerHTML =
    '<p class="muted-sm" style="padding: 16px;">Type to search across Grade 11 reviewers, flashcards, announcements, and guidebook.</p>';
}

function closeSearchModal() {
  const modal = $('#search-modal');
  if (modal) modal.hidden = true;
}

async function handleSearchInput(query) {
  const resultsEl = $('#search-results');
  if (!resultsEl) return;
  if (!query.trim()) {
    resultsEl.innerHTML =
      '<p class="muted-sm" style="padding: 16px;">Type to search across Grade 11 reviewers, flashcards, announcements, and guidebook.</p>';
    return;
  }

  const hits = await hub.search(query, { grade: ACTIVE_GRADE, limit: 12 });
  if (!hits.length) {
    resultsEl.innerHTML = '<p class="muted-sm" style="padding: 16px;">No matching Grade 11 or SSLG results.</p>';
    return;
  }

  resultsEl.innerHTML = hits
    .map(
      (h) => `
      <div class="search-item" data-route="${esc(h.route)}">
        <div>
          <strong style="font-family:'Newsreader',Georgia,serif;font-size:1rem;">${esc(h.title)}</strong>
          <div class="muted-xs">${esc(h.subject)} • ${renderMathInHtml(esc(h.excerpt))}</div>
        </div>
        <span class="tag">${esc(h.type)}</span>
      </div>`
    )
    .join('');

  resultsEl.querySelectorAll('[data-route]').forEach((item) => {
    item.addEventListener('click', () => {
      closeSearchModal();
      router.navigate(item.dataset.route);
    });
  });
}

/* -------------------- Router -------------------- */

function scrollPageTop() {
  window.scrollTo({ top: 0, behavior: 'auto' });
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
}

function handleRoute(route) {
  const { view, params } = route;

  if (view === 'admin') {
    import('./admin.js').then(({ openAdminStudio }) => {
      openAdminStudio({
        sslgData,
        gradeData,
        onClose: () => router.navigate('#/bulletin'),
      });
    });
    return;
  }

  document.getElementById('admin-studio-root')?.remove();

  if (view === 'home' || view === 'bulletin') {
    activeReviewerId = null;
    activeDeckId = null;
    activeAnnouncementId = null;
    showTab('bulletin');
    renderBulletin();
  } else if (view === 'vault' || view === 'library') {
    activeReviewerId = params[1] || (params[0] && params[0] !== ACTIVE_GRADE ? params[0] : null);
    showTab('vault');
    renderVault();
  } else if (view === 'flashcards' || view === 'practice') {
    activeDeckId = params[1] || (params[0] && params[0] !== ACTIVE_GRADE ? params[0] : null);
    showTab('flashcards');
    renderFlashcards();
  } else if (view === 'guidebook') {
    activeAnnouncementId = null;
    showTab('guidebook');
    renderGuidebook(params[0] || null);
  } else if (view === 'sslg') {
    if (params[0] === 'announcement') {
      activeAnnouncementId = params[1] || null;
      showTab('bulletin');
      renderBulletin();
    } else if (params[0] === 'guidebook') {
      activeAnnouncementId = null;
      showTab('guidebook');
      renderGuidebook(params[1] || null);
    } else {
      activeAnnouncementId = null;
      showTab('sslg');
      renderSSLG();
    }
  } else {
    activeAnnouncementId = null;
    showTab('bulletin');
    renderBulletin();
  }

  const hasGuideFocus =
    (view === 'guidebook' && params[0]) || (view === 'sslg' && params[0] === 'guidebook' && params[1]);
  if (!hasGuideFocus) {
    scrollPageTop();
  }
}

/* -------------------- Boot -------------------- */

function setupPwaPrompt() {
  const popup = $('#pwa-popup');
  const installBtn = $('#pwa-install');
  const laterBtn = $('#pwa-later');
  const closeBtn = $('#pwa-close');
  const desc = $('#pwa-desc');
  if (!popup) return;

  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  if (isStandalone || localStorage.getItem('tsh_pwa_prompted')) return;

  let deferredPrompt = null;
  const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);

  const dismiss = () => {
    popup.hidden = true;
    localStorage.setItem('tsh_pwa_prompted', '1');
  };

  laterBtn?.addEventListener('click', dismiss);
  closeBtn?.addEventListener('click', dismiss);

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    if (!localStorage.getItem('tsh_pwa_prompted')) {
      popup.hidden = false;
    }
  });

  window.addEventListener('appinstalled', dismiss);

  installBtn?.addEventListener('click', async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      deferredPrompt = null;
      dismiss();
    } else if (isIos) {
      if (desc) desc.innerHTML = 'In Safari, tap <strong>Share</strong> then <strong>Add to Home Screen</strong>.';
      installBtn.style.display = 'none';
      if (laterBtn) laterBtn.textContent = 'Got It';
    } else {
      if (desc) desc.innerHTML = 'Open your browser menu (&vellip;) and tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.';
      installBtn.style.display = 'none';
      if (laterBtn) laterBtn.textContent = 'Got It';
    }
  });

  // Show on first launch even if beforeinstallprompt hasn't fired (e.g., iOS Safari or first visit)
  setTimeout(() => {
    if (!localStorage.getItem('tsh_pwa_prompted')) {
      if (isIos && desc) {
        desc.innerHTML = 'Tap <strong>Share</strong> in Safari, then choose <strong>Add to Home Screen</strong> for offline access.';
        if (installBtn) installBtn.style.display = 'none';
        if (laterBtn) laterBtn.textContent = 'Got It';
      }
      popup.hidden = false;
    }
  }, 1200);
}

function setupPdfDropbox() {
  const dropzone = $('#pdf-dropbox');
  const fileInput = $('#pdf-drop-input');
  const formEl = $('#pdf-drop-form');
  const nameEl = $('#pdf-drop-filename');
  const clearBtn = $('#pdf-drop-clear');
  const subjectEl = $('#pdf-drop-subject');
  const senderEl = $('#pdf-drop-sender');
  const notesEl = $('#pdf-drop-notes');
  const submitBtn = $('#pdf-drop-submit');
  const statusEl = $('#pdf-drop-status');
  if (!dropzone || !fileInput || !formEl || !submitBtn) return;

  let selectedFile = null;
  const MAX_BYTES = 10 * 1024 * 1024;

  const setStatus = (msg, kind = '') => {
    if (!statusEl) return;
    statusEl.className = kind ? `hotline-status ${kind}` : 'hotline-status';
    statusEl.textContent = msg;
  };

  const resetSelection = () => {
    selectedFile = null;
    fileInput.value = '';
    formEl.hidden = true;
    dropzone.hidden = false;
  };

  const selectFile = (file) => {
    if (!file) return;
    if (!/\.pdf$/i.test(file.name) && file.type !== 'application/pdf') {
      setStatus('Please choose a .pdf file.', 'error');
      return;
    }
    if (file.size > MAX_BYTES) {
      setStatus('PDF must be smaller than 10 MB.', 'error');
      return;
    }
    selectedFile = file;
    nameEl.textContent = `${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB)`;
    dropzone.hidden = true;
    formEl.hidden = false;
    setStatus('');
  };

  dropzone.addEventListener('click', () => fileInput.click());
  dropzone.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.code === 'Space') {
      e.preventDefault();
      fileInput.click();
    }
  });
  dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzone.classList.add('dragover');
  });
  dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
  dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.classList.remove('dragover');
    selectFile(e.dataTransfer?.files?.[0]);
  });

  fileInput.addEventListener('change', () => selectFile(fileInput.files?.[0]));
  clearBtn?.addEventListener('click', () => {
    resetSelection();
    setStatus('');
  });

  submitBtn.addEventListener('click', async () => {
    if (!selectedFile) return;
    const cooldownUntil = Number(localStorage.getItem('tsh_pdf_until') || '0');
    if (Date.now() < cooldownUntil) {
      const secs = Math.ceil((cooldownUntil - Date.now()) / 1000);
      setStatus(`Please wait ${secs}s before sending another PDF.`, 'error');
      return;
    }

    submitBtn.disabled = true;
    setStatus('Uploading PDF to SSLG review inbox…');
    try {
      const buf = await selectedFile.arrayBuffer();
      const bytes = new Uint8Array(buf);
      let bin = '';
      const chunk = 0x8000;
      for (let i = 0; i < bytes.length; i += chunk) {
        bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
      }
      const contentBase64 = btoa(bin);

      const res = await fetch(`${ADMIN_WORKER_URL}/api/submit-pdf`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename: selectedFile.name,
          contentBase64,
          subject: subjectEl?.value.trim() || 'General',
          sender: senderEl?.value.trim() || 'Anonymous Student',
          notes: notesEl?.value.trim() || '',
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `Upload failed (${res.status})`);

      localStorage.setItem('tsh_pdf_until', String(Date.now() + 30_000));
      resetSelection();
      if (subjectEl) subjectEl.value = '';
      if (notesEl) notesEl.value = '';
      setStatus('Sent! Your PDF is now in the SSLG review inbox.', 'ok');
    } catch (err) {
      setStatus(err.message || 'Could not upload PDF right now.', 'error');
    } finally {
      submitBtn.disabled = false;
    }
  });
}

async function boot() {
  // Lock persisted grade to Grade 11 while G11-only
  state.setSelectedGrade(ACTIVE_GRADE);
  applyTheme(state.getTheme());
  applySoundUi();
  setupPwaPrompt();

  // Wire global controls
  $('#btn-sound')?.addEventListener('click', () => {
    const next = !isSoundEnabled();
    try { localStorage.setItem('tsh_sound', next ? 'on' : 'off'); } catch {}
    applySoundUi();
    if (next) sfx.tick();
  });

  $('#btn-theme')?.addEventListener('click', () => {
    const next = document.body.classList.contains('dark') ? 'light' : 'dark';
    state.setTheme(next);
    applyTheme(next);
  });

  // Inline spoiler toggle (click or Enter/Space)
  document.addEventListener('click', (e) => {
    const sp = e.target.closest('.spoiler');
    if (sp) {
      const revealed = sp.classList.toggle('revealed');
      sp.setAttribute('aria-expanded', String(revealed));
    }
  });
  document.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.code === 'Space') && e.target.classList?.contains('spoiler')) {
      e.preventDefault();
      const revealed = e.target.classList.toggle('revealed');
      e.target.setAttribute('aria-expanded', String(revealed));
    }
  });

  $$('.tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeReviewerId = null;
      activeDeckId = null;
      router.navigate(`#/${btn.dataset.tab}`);
    });
  });

  $('#btn-search')?.addEventListener('click', openSearchModal);
  $('#search-close')?.addEventListener('click', closeSearchModal);
  $('#search-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'search-modal') closeSearchModal();
  });
  $('#search-input')?.addEventListener('input', (e) => handleSearchInput(e.target.value));

  $('#btn-pin-offline')?.addEventListener('click', async () => {
    const status = $('#pin-status');
    if (status) status.textContent = 'Caching Grade 11 shards…';
    try {
      await hub.pinOffline(ACTIVE_GRADE);
      if (status) status.textContent = 'Grade 11 saved for offline access.';
    } catch {
      if (status) status.textContent = 'Could not cache offline right now.';
    }
  });

  setupPdfDropbox();

  // Global keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openSearchModal();
      return;
    }
    if (e.key === 'Escape') {
      closeSearchModal();
      return;
    }

    // Active recall shortcuts (flashcard deck or MCQ test)
    if (activeTab === 'flashcards' && activeDeckId && drillState) {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      const k = e.key.toLowerCase();

      if (drillState.kind === 'deck' && drillState.index < drillState.queue.length) {
        if (e.code === 'Space' || e.key === 'Enter') {
          if (e.target.closest('button')) return;
          e.preventDefault();
          drillState.flipped = !drillState.flipped;
          renderFlashcards();
        } else if (drillState.flipped && e.key === '1') {
          e.preventDefault();
          rateCurrentCard(0);
        } else if (drillState.flipped && e.key === '2') {
          e.preventDefault();
          rateCurrentCard(4);
        } else if (k === 'z' && drillState.history.length) {
          e.preventDefault();
          undoLastRating();
        }
        return;
      }

      if (drillState.kind === 'test' && !drillState.submitted) {
        const map = { '1': 0, '2': 1, '3': 2, '4': 3, a: 0, b: 1, c: 2, d: 3 };
        if (k in map) {
          const q = drillState.questions[drillState.index];
          if (q && map[k] < q.choices.length) {
            e.preventDefault();
            selectMcqChoice(map[k]);
          }
        } else if (e.key === 'ArrowRight' || e.key === 'Enter') {
          if (e.target.closest('button')) return;
          if (drillState.index < drillState.questions.length - 1) {
            e.preventDefault();
            drillState.index += 1;
            renderFlashcards();
          }
        } else if (e.key === 'ArrowLeft') {
          if (drillState.index > 0) {
            e.preventDefault();
            drillState.index -= 1;
            renderFlashcards();
          }
        } else if (k === 'f') {
          const q = drillState.questions[drillState.index];
          if (q) {
            e.preventDefault();
            if (drillState.flagged.has(q.id)) drillState.flagged.delete(q.id);
            else drillState.flagged.add(q.id);
            renderFlashcards();
          }
        }
      }
    }
  });

  initInAppBrowserBanner();
  const loaderStart = performance.now();
  if (isSoundEnabled()) {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) {
        if (!audioCtx) audioCtx = new Ctx();
        if (audioCtx.state === 'running') {
          sfx.function initInAppBrowserBanner() {
  const banner = $('#iab-banner');
  if (!banner) return;
  try {
    if (sessionStorage.getItem('tsh_iab_dismissed') === '1') return;
  } catch {}

  const ua = navigator.userAgent || '';
  const isMessengerOrFB = /FBAN|FBAV|FB_IAB|FBMD|FBIOS|Messenger|Orca-Android/i.test(ua);
  if (!isMessengerOrFB) return;

  const isAndroid = /Android/i.test(ua);
  const currentUrl = window.location.href;
  const intentUrl = `intent://${window.location.host}${window.location.pathname}${window.location.search}${window.location.hash}#Intent;scheme=https;S.browser_fallback_url=${encodeURIComponent(currentUrl)};end`;

  const message = isAndroid
    ? '<strong>Opened in Messenger.</strong> Open in Chrome or your default browser for offline mode &amp; PWA install.'
    : '<strong>Opened in Messenger.</strong> Tap <strong>&ctdot;</strong> &rarr; <strong>Open in External Browser</strong> (Safari) to install &amp; save offline.';

  banner.innerHTML = `
    <div class="wrap iab-banner-inner">
      <div class="iab-banner-text">${message}</div>
      <div class="iab-banner-actions">
        ${isAndroid ? `<a class="btn-outline" style="margin-top:0;" href="${esc(intentUrl)}">Open in Browser</a>` : ''}
        <button class="btn-ghost" type="button" id="iab-copy-link">Copy Link</button>
        <button class="ctrl-btn iab-close" type="button" id="iab-dismiss" aria-label="Dismiss">&times;</button>
      </div>
    </div>`;
  banner.hidden = false;

  $('#iab-copy-link')?.addEventListener('click', async () => {
    const btn = $('#iab-copy-link');
    try {
      await navigator.clipboard.writeText(currentUrl);
      if (btn) btn.textContent = 'Copied!';
    } catch {
      if (btn) btn.textContent = 'Copy failed';
    }
  });

  $('#iab-dismiss')?.addEventListener('click', () => {
    banner.hidden = true;
    try {
      sessionStorage.setItem('tsh_iab_dismissed', '1');
    } catch {}
  });
}

boot();
        } else {
          audioCtx.resume().then(() => {
            if (audioCtx.state === 'running' && $('#app-loader')) sfx.function initInAppBrowserBanner() {
  const banner = $('#iab-banner');
  if (!banner) return;
  try {
    if (sessionStorage.getItem('tsh_iab_dismissed') === '1') return;
  } catch {}

  const ua = navigator.userAgent || '';
  const isMessengerOrFB = /FBAN|FBAV|FB_IAB|FBMD|FBIOS|Messenger|Orca-Android/i.test(ua);
  if (!isMessengerOrFB) return;

  const isAndroid = /Android/i.test(ua);
  const currentUrl = window.location.href;
  const intentUrl = `intent://${window.location.host}${window.location.pathname}${window.location.search}${window.location.hash}#Intent;scheme=https;S.browser_fallback_url=${encodeURIComponent(currentUrl)};end`;

  const message = isAndroid
    ? '<strong>Opened in Messenger.</strong> Open in Chrome or your default browser for offline mode &amp; PWA install.'
    : '<strong>Opened in Messenger.</strong> Tap <strong>&ctdot;</strong> &rarr; <strong>Open in External Browser</strong> (Safari) to install &amp; save offline.';

  banner.innerHTML = `
    <div class="wrap iab-banner-inner">
      <div class="iab-banner-text">${message}</div>
      <div class="iab-banner-actions">
        ${isAndroid ? `<a class="btn-outline" style="margin-top:0;" href="${esc(intentUrl)}">Open in Browser</a>` : ''}
        <button class="btn-ghost" type="button" id="iab-copy-link">Copy Link</button>
        <button class="ctrl-btn iab-close" type="button" id="iab-dismiss" aria-label="Dismiss">&times;</button>
      </div>
    </div>`;
  banner.hidden = false;

  $('#iab-copy-link')?.addEventListener('click', async () => {
    const btn = $('#iab-copy-link');
    try {
      await navigator.clipboard.writeText(currentUrl);
      if (btn) btn.textContent = 'Copied!';
    } catch {
      if (btn) btn.textContent = 'Copy failed';
    }
  });

  $('#iab-dismiss')?.addEventListener('click', () => {
    banner.hidden = true;
    try {
      sessionStorage.setItem('tsh_iab_dismissed', '1');
    } catch {}
  });
}

boot();
          }).catch(() => {});
        }
      }
    } catch {}
  }

  try {
    const bootInfo = await hub.init();
    setStatusPill(bootInfo.offline, bootInfo.updatedShards.length);

    const [sslg, g11] = await Promise.all([hub.getSSLG(), hub.getGradeData(ACTIVE_GRADE)]);
    sslgData = sslg;
    gradeData = g11;

    renderMobileStrip();
    renderSidebarCalendar();
    router.onRouteChange(handleRoute);
  } catch (err) {
    console.error(err);
    setStatusPill(true, 0);
    $('#tab-bulletin').innerHTML = `
      <div class="lead-story">
        <div class="section-kicker">Load Error</div>
        <h1>Could not load Student Hub data</h1>
        <p class="lead-body">Make sure you are serving the built <code>dist/</code> folder over HTTP/HTTPS (not <code>file://</code>).</p>
      </div>`;
  } finally {
    const loader = $('#app-loader');
    if (loader) {
      const remaining = Math.max(0, 750 - (performance.now() - loaderStart));
      setTimeout(() => {
        loader.classList.add('is-done');
        setTimeout(() => loader.remove(), 260);
      }, remaining);
    }
  }
}

function initInAppBrowserBanner() {
  const banner = $('#iab-banner');
  if (!banner) return;
  try {
    if (sessionStorage.getItem('tsh_iab_dismissed') === '1') return;
  } catch {}

  const ua = navigator.userAgent || '';
  const isMessengerOrFB = /FBAN|FBAV|FB_IAB|FBMD|FBIOS|Messenger|Orca-Android/i.test(ua);
  if (!isMessengerOrFB) return;

  const isAndroid = /Android/i.test(ua);
  const currentUrl = window.location.href;
  const intentUrl = `intent://${window.location.host}${window.location.pathname}${window.location.search}${window.location.hash}#Intent;scheme=https;S.browser_fallback_url=${encodeURIComponent(currentUrl)};end`;

  const message = isAndroid
    ? '<strong>Opened in Messenger.</strong> Open in Chrome or your default browser for offline mode &amp; PWA install.'
    : '<strong>Opened in Messenger.</strong> Tap <strong>&ctdot;</strong> &rarr; <strong>Open in External Browser</strong> (Safari) to install &amp; save offline.';

  banner.innerHTML = `
    <div class="wrap iab-banner-inner">
      <div class="iab-banner-text">${message}</div>
      <div class="iab-banner-actions">
        ${isAndroid ? `<a class="btn-outline" style="margin-top:0;" href="${esc(intentUrl)}">Open in Browser</a>` : ''}
        <button class="btn-ghost" type="button" id="iab-copy-link">Copy Link</button>
        <button class="ctrl-btn iab-close" type="button" id="iab-dismiss" aria-label="Dismiss">&times;</button>
      </div>
    </div>`;
  banner.hidden = false;

  $('#iab-copy-link')?.addEventListener('click', async () => {
    const btn = $('#iab-copy-link');
    try {
      await navigator.clipboard.writeText(currentUrl);
      if (btn) btn.textContent = 'Copied!';
    } catch {
      if (btn) btn.textContent = 'Copy failed';
    }
  });

  $('#iab-dismiss')?.addEventListener('click', () => {
    banner.hidden = true;
    try {
      sessionStorage.setItem('tsh_iab_dismissed', '1');
    } catch {}
  });
}

boot();
