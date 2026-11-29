import { StudentHub, state, router } from '../core/hub.js';
import { STORAGE_KEYS } from '../core/config.js';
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

function renderMobileStrip() {
  const strip = $('#mobile-strip');
  if (!strip || !sslgData?.calendar) return;
  strip.innerHTML = sslgData.calendar
    .map((evt) => {
      const { mon, day } = formatDateBox(evt.date);
      return `<div class="strip-chip"><span class="strip-date">${esc(mon)} ${esc(day)}</span><span>${esc(evt.title)}</span></div>`;
    })
    .join('');
}

function renderSidebarCalendar() {
  const container = $('#sidebar-calendar');
  if (!container || !sslgData?.calendar) return;
  const completed = getCompletedEvents();

  container.innerHTML = sslgData.calendar
    .map((evt) => {
      const { mon, day } = formatDateBox(evt.date);
      const isDone = completed.has(evt.id);
      return `
        <div class="deadline ${isDone ? 'done' : ''}">
          <div class="date-box">${esc(mon)}<br/>${esc(day)}</div>
          <div style="flex:1">
            <strong>${esc(evt.title)}</strong>
            <div class="deadline-meta">${esc(evt.time || '')}${evt.location ? ` • ${esc(evt.location)}` : ''}</div>
          </div>
          <input type="checkbox" ${isDone ? 'checked' : ''} data-evt-id="${esc(evt.id)}" title="Mark complete" aria-label="Mark ${esc(evt.title)} complete" />
        </div>`;
    })
    .join('');

  container.querySelectorAll('input[data-evt-id]').forEach((cb) => {
    cb.addEventListener('change', () => toggleCompletedEvent(cb.dataset.evtId));
  });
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
      <article class="lead-story">
        <div class="section-kicker">Featured Dispatch • ${esc(featured.category || 'SSLG')}</div>
        <h1>${esc(featured.title)}</h1>
        <p class="lead-body">${esc(featured.summary || '')}</p>
        <div class="prose">${renderMathInHtml(featured.bodyHtml || '')}</div>
        <div style="margin-top: 12px; display: flex; gap: 8px; flex-wrap: wrap;">
          <button class="btn-outline" type="button" data-nav="#/vault">Open Study Vault &rarr;</button>
          <button class="btn-ghost" type="button" data-nav="#/flashcards">Practice Active Recall</button>
        </div>
      </article>`
    : `
      <article class="lead-story">
        <div class="section-kicker">Grade 11 Academic Companion</div>
        <h1>Welcome to The TagSci Student Hub</h1>
        <p class="lead-body">No campus announcements right now. Jump straight into your Grade 11 reviewers or active recall decks.</p>
        <div style="margin-top: 12px; display: flex; gap: 8px; flex-wrap: wrap;">
          <button class="btn-outline" type="button" data-nav="#/vault">Open Study Vault &rarr;</button>
          <button class="btn-ghost" type="button" data-nav="#/flashcards">Practice Active Recall</button>
        </div>
      </article>`;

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
    <div class="lead-story">
      <div class="section-kicker">Grade 11 Archive</div>
      <h1>Study Vault</h1>
      <p class="lead-body">
        Filter by resource type and subject to read Grade 11 reviewers, modules, and formula sheets in one distraction-free reader.
      </p>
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

/* -------------------- Active Recall Tab -------------------- */

function shuffleArray(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function startDeckDrill(deck, { cram = false, shuffle = false } = {}) {
  const progress = state.getSrsProgress();
  const now = Date.now();
  const dueCards = (deck.cards || []).filter((c) => !progress[c.id] || progress[c.id].dueAt <= now);
  const useDue = !cram && dueCards.length > 0;
  let queue = useDue ? [...dueCards] : [...(deck.cards || [])];
  if (shuffle) queue = shuffleArray(queue);

  drillState = {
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
  if (!drillState || drillState.index >= drillState.queue.length) return;
  const card = drillState.queue[drillState.index];
  const prevSrs = state.getSrsProgress()[card.id] || null;
  let requeuedAt = null;

  state.reviewCard(card.id, quality);

  // Re-queue missed cards a few steps ahead so the student recalls them before finishing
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
}

function undoLastRating() {
  if (!drillState || !drillState.history.length) return;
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

function renderFlashcards() {
  const container = $('#tab-flashcards');
  if (!container) return;

  const decks = gradeData?.flashcardDecks || [];
  const subjects = gradeData?.subjects || [];

  if (activeDeckId) {
    const deck = decks.find((d) => d.id === activeDeckId);
    if (!deck) {
      activeDeckId = null;
      drillState = null;
    } else {
      if (!drillState || drillState.deck.id !== deck.id) {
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
              <button class="btn-ghost" type="button" id="btn-back-decks">Back to Decks</button>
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

          <div class="flashcard-face" id="flashcard-face" role="button" tabindex="0" aria-label="Flip flashcard">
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
        renderFlashcards();
      };
      const face = $('#flashcard-face');
      face.addEventListener('click', flip);
      face.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          flip();
        }
      });
      $('#btn-flip-card')?.addEventListener('click', flip);

      container.querySelectorAll('[data-q]').forEach((btn) => {
        btn.addEventListener('click', () => rateCurrentCard(Number(btn.dataset.q)));
      });
      return;
    }
  }

  const filteredDecks = decks.filter(
    (d) => flashcardSubject === 'all' || d.subject === flashcardSubject
  );

  container.innerHTML = `
    <div class="lead-story">
      <div class="section-kicker">Spaced Repetition • Grade 11</div>
      <h1>Active Recall Decks</h1>
      <p class="lead-body">
        Quick active-recall drills with 2-step self-rating (Still Learning vs. Got It) and local SM-2 mastery tracking.
      </p>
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
        filteredDecks.length
          ? filteredDecks
              .map((d) => {
                const stats = state.getDeckStats(d);
                const masteryPct = Math.round((stats.mastered / Math.max(1, stats.total)) * 100);
                return `
                <div class="article-row" data-open-deck="${esc(d.id)}">
                  <div>
                    <h3>${esc(d.title)}</h3>
                    <p>${esc(d.subjectName)} • ${stats.total} cards • ${stats.mastered} mastered</p>
                  </div>
                  <div class="row-meta">
                    <div class="deck-meter" title="${masteryPct}% mastered">
                      <div class="deck-meter-fill" style="width:${masteryPct}%;"></div>
                    </div>
                    <span class="tag">${stats.due} due</span>
                  </div>
                </div>`;
              })
              .join('')
          : '<p class="muted-sm" style="padding: 16px 0;">No Grade 11 flashcard decks available for this subject.</p>'
      }
    </div>`;

  container.querySelectorAll('[data-deck-subj]').forEach((btn) => {
    btn.addEventListener('click', () => {
      flashcardSubject = btn.dataset.deckSubj;
      renderFlashcards();
    });
  });

  container.querySelectorAll('[data-open-deck]').forEach((row) => {
    row.addEventListener('click', () => {
      router.navigate(`#/practice/${ACTIVE_GRADE}/${row.dataset.openDeck}`);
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

function renderSSLG() {
  const container = $('#tab-sslg');
  if (!container) return;

  const committees = sslgData?.committees || [];

  container.innerHTML = `
    <div class="lead-story">
      <div class="section-kicker">Governance &amp; Welfare</div>
      <h1>SSLG Committees &amp; Desk</h1>
      <p class="lead-body">
        Connect with Supreme Secondary Learner Government committees, submit feedback, or contribute Grade 11 reviewers.
      </p>
    </div>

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
}

/* -------------------- Boot -------------------- */

async function boot() {
  // Lock persisted grade to Grade 11 while G11-only
  state.setSelectedGrade(ACTIVE_GRADE);
  applyTheme(state.getTheme());

  // Wire global controls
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

    // Active recall shortcuts
    if (activeTab === 'flashcards' && activeDeckId && drillState) {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key.toLowerCase() === 'z' && drillState.history.length > 0) {
        e.preventDefault();
        undoLastRating();
        return;
      }
      if (drillState.index < drillState.queue.length) {
        if (e.code === 'Space' || e.key === 'Enter') {
          if (e.target.closest('button')) return;
          e.preventDefault();
          drillState.flipped = !drillState.flipped;
          renderFlashcards();
        } else if (drillState.flipped && (e.key === '1' || e.key === 'ArrowLeft')) {
          e.preventDefault();
          rateCurrentCard(0);
        } else if (drillState.flipped && (e.key === '2' || e.key === 'ArrowRight')) {
          e.preventDefault();
          rateCurrentCard(4);
        }
      }
    }
  });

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
  }
}

boot();
