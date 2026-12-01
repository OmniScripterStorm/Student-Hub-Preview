/**
 * Lightweight JS content compiler for TagSci Student Hub Worker.
 * Mirrors build/compile.py so Admin Studio edits compile directly into KV
 * without triggering a full Cloudflare Workers Build.
 */

export const SCHEMA_VERSION = 1;
export const GRADES = ['G7', 'G8', 'G9', 'G10', 'G11', 'G12'];

export async function sha256Prefix(text, length = 12) {
  const bytes = new TextEncoder().encode(text);
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  let hex = '';
  for (let i = 0; i < digest.length; i++) {
    hex += digest[i].toString(16).padStart(2, '0');
  }
  return hex.slice(0, length);
}

function escapeHtml(str, escapeQuotes = false) {
  let out = String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  if (escapeQuotes) out = out.replace(/"/g, '&quot;');
  return out;
}

export function stripHtml(rawHtml = '') {
  return String(rawHtml).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

export function parseFrontmatter(text, sourceName = 'markdown') {
  const match = String(text).match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*\r?\n?([\s\S]*)$/);
  if (!match) {
    throw new Error(`${sourceName}: Missing YAML frontmatter block (--- ... ---)`);
  }

  const rawMeta = match[1];
  const body = match[2].trim();
  const meta = {};
  let currentListKey = null;

  for (const line of rawMeta.split(/\r?\n/)) {
    const stripped = line.trim();
    if (!stripped || stripped.startsWith('#')) continue;
    if (stripped.startsWith('- ') && currentListKey) {
      meta[currentListKey] = meta[currentListKey] || [];
      meta[currentListKey].push(stripped.slice(2).trim());
      continue;
    }
    const colonIdx = line.indexOf(':');
    if (colonIdx === -1) {
      throw new Error(`${sourceName}: Invalid frontmatter line: ${line}`);
    }
    const key = line.slice(0, colonIdx).trim();
    const val = line.slice(colonIdx + 1).trim();
    if (val === '') {
      currentListKey = key;
      meta[key] = [];
    } else {
      currentListKey = null;
      meta[key] = val;
    }
  }

  return { meta, body };
}

function sanitizeImgSrc(src) {
  const s = src.trim();
  if (/^(https?:\/\/|\.?\.?\/|data:image\/)/.test(s) || !s.includes(':')) {
    return escapeHtml(s, true);
  }
  return '';
}

function inlineMd(text) {
  const mathTokens = [];
  let protectedText = String(text).replace(
    /\$\$[\s\S]*?\$\$|\\\[[\s\S]*?\\\]|(?<!\\)\$[^\$\n]+?(?<!\\)\$|\\\([\s\S]*?\\\)/g,
    (m) => {
      const idx = mathTokens.length;
      mathTokens.push(escapeHtml(m, false));
      return `\x00MATH_${idx}\x00`;
    }
  );

  const imgTokens = [];
  protectedText = protectedText.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (full, alt, rawSrc) => {
    const src = sanitizeImgSrc(rawSrc);
    if (!src) return escapeHtml(full, false);
    const idx = imgTokens.length;
    imgTokens.push(`<img class="md-img" src="${src}" alt="${escapeHtml(alt, true)}" loading="lazy" />`);
    return `\x00IMG_${idx}\x00`;
  });

  let out = escapeHtml(protectedText, false);
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  out = out.replace(
    /\|\|([^|\n]+?)\|\|/g,
    '<span class="spoiler" tabindex="0" role="button" aria-expanded="false" title="Click to reveal">$1</span>'
  );

  out = out.replace(/\x00IMG_(\d+)\x00/g, (_, idx) => imgTokens[Number(idx)]);
  return out.replace(/\x00MATH_(\d+)\x00/g, (_, idx) => mathTokens[Number(idx)]);
}

function splitTableRow(line) {
  let s = line.trim();
  if (s.startsWith('|')) s = s.slice(1);
  if (s.endsWith('|')) s = s.slice(0, -1);

  const tokens = [];
  const masked = s.replace(
    /\$\$[\s\S]*?\$\$|\\\[[\s\S]*?\\\]|(?<!\\)\$[^\$\n]+?(?<!\\)\$|\\\([\s\S]*?\\\)|\|\|[^|\n]+?\|\|/g,
    (m) => {
      const idx = tokens.length;
      tokens.push(m);
      return `\x00CELL_${idx}\x00`;
    }
  );

  return masked
    .split('|')
    .map((cell) => cell.trim().replace(/\x00CELL_(\d+)\x00/g, (_, idx) => tokens[Number(idx)]));
}

function parseTableSep(line, expectedCols) {
  if (!line.includes('|')) return null;
  const cells = splitTableRow(line);
  if (cells.length !== expectedCols) return null;
  const aligns = [];
  for (const c of cells) {
    if (!/^:?-{3,}:?$/.test(c)) return null;
    if (c.startsWith(':') && c.endsWith(':')) aligns.push('center');
    else if (c.endsWith(':')) aligns.push('right');
    else aligns.push('left');
  }
  return aligns;
}

export function markdownToHtml(mdText = '') {
  const lines = String(mdText).split(/\r?\n/);
  const out = [];
  let listType = null;
  let paraBuf = [];

  const flushPara = () => {
    if (!paraBuf.length) return;
    const parts = [];
    for (let idx = 0; idx < paraBuf.length; idx++) {
      parts.push(inlineMd(paraBuf[idx].text));
      if (idx < paraBuf.length - 1) parts.push(paraBuf[idx].br ? '<br />' : ' ');
    }
    out.push(`<p>${parts.join('')}</p>`);
    paraBuf = [];
  };

  const closeList = () => {
    if (listType) {
      out.push(`</${listType}>`);
      listType = null;
    }
  };

  let i = 0;
  const n = lines.length;
  while (i < n) {
    const s = lines[i].trim();
    if (!s) {
      flushPara();
      closeList();
      i += 1;
      continue;
    }

    if (s.startsWith(':::spoiler')) {
      flushPara();
      closeList();
      const title = s.slice(10).trim() || 'Show Answer';
      const inner = [];
      i += 1;
      while (i < n && lines[i].trim() !== ':::') {
        inner.push(lines[i]);
        i += 1;
      }
      if (i < n && lines[i].trim() === ':::') i += 1;
      out.push(
        `<details class="md-spoiler"><summary>${inlineMd(title)}</summary>` +
          `<div class="md-spoiler-body">${markdownToHtml(inner.join('\n'))}</div></details>`
      );
      continue;
    }

    if (s.startsWith('>')) {
      flushPara();
      closeList();
      const quoteLines = [];
      while (i < n && lines[i].trim().startsWith('>')) {
        const q = lines[i].trim().slice(1);
        quoteLines.push(q.startsWith(' ') ? q.slice(1) : q);
        i += 1;
      }
      out.push(`<blockquote>${markdownToHtml(quoteLines.join('\n'))}</blockquote>`);
      continue;
    }

    if (s.includes('|') && i + 1 < n) {
      const headers = splitTableRow(s);
      const aligns = parseTableSep(lines[i + 1].trim(), headers.length);
      if (aligns) {
        flushPara();
        closeList();
        const thHtml = headers
          .map((h, idx) => `<th style="text-align:${aligns[idx]}">${inlineMd(h)}</th>`)
          .join('');
        const bodyRows = [];
        i += 2;
        while (i < n) {
          const rowS = lines[i].trim();
          if (!rowS || !rowS.includes('|')) break;
          const cells = splitTableRow(rowS);
          const tds = headers
            .map((_, idx) => {
              const align = idx < aligns.length ? aligns[idx] : 'left';
              return `<td style="text-align:${align}">${inlineMd(cells[idx] || '')}</td>`;
            })
            .join('');
          bodyRows.push(`<tr>${tds}</tr>`);
          i += 1;
        }
        out.push(
          `<div class="table-wrap"><table><thead><tr>${thHtml}</tr></thead><tbody>${bodyRows.join('')}</tbody></table></div>`
        );
        continue;
      }
    }

    if (s.startsWith('### ')) {
      flushPara();
      closeList();
      out.push(`<h3>${inlineMd(s.slice(4))}</h3>`);
    } else if (s.startsWith('## ')) {
      flushPara();
      closeList();
      out.push(`<h2>${inlineMd(s.slice(3))}</h2>`);
    } else if (s.startsWith('# ')) {
      flushPara();
      closeList();
      out.push(`<h1>${inlineMd(s.slice(2))}</h1>`);
    } else if (s.startsWith('- ')) {
      flushPara();
      if (listType !== 'ul') {
        closeList();
        out.push('<ul>');
        listType = 'ul';
      }
      out.push(`<li>${inlineMd(s.slice(2))}</li>`);
    } else if (/^\d+\.\s+/.test(s)) {
      flushPara();
      if (listType !== 'ol') {
        closeList();
        out.push('<ol>');
        listType = 'ol';
      }
      out.push(`<li>${inlineMd(s.replace(/^\d+\.\s+/, ''))}</li>`);
    } else {
      closeList();
      const rawLine = lines[i].replace(/\r?\n$/, '');
      const hardBreak = rawLine.endsWith('  ') || s.endsWith('\\');
      const lineText = s.endsWith('\\') ? s.slice(0, -1).trimEnd() : s;
      paraBuf.push({ text: lineText, br: hardBreak });
    }

    i += 1;
  }

  flushPara();
  closeList();
  return out.join('\n');
}

export function compileReviewerFromMd(rawMd, sourceName) {
  const { meta, body } = parseFrontmatter(rawMd, sourceName);
  for (const req of ['id', 'grade', 'subject', 'subjectName', 'title']) {
    if (!meta[req]) throw new Error(`${sourceName}: Missing required field '${req}'`);
  }

  const formulas = [];
  for (const rawFormula of Array.isArray(meta.formulas) ? meta.formulas : []) {
    if (String(rawFormula).includes('|')) {
      const idx = rawFormula.indexOf('|');
      formulas.push({
        label: rawFormula.slice(0, idx).trim(),
        expr: rawFormula.slice(idx + 1).trim(),
      });
    }
  }

  const tags = String(meta.tags || '')
    .split(',')
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);
  const bodyHtml = markdownToHtml(body);
  const excerpt = stripHtml(bodyHtml).slice(0, 150);
  const itemType = String(meta.type || 'reviewer').trim().toLowerCase() === 'module' ? 'module' : 'reviewer';

  const reviewer = {
    id: meta.id,
    grade: meta.grade,
    subject: meta.subject,
    subjectName: meta.subjectName,
    title: meta.title,
    type: itemType,
    attachment: String(meta.attachment || meta.pdf || '').trim(),
    term: meta.term || '',
    quarter: meta.quarter || '',
    author: meta.author || 'Academic Committee',
    tags,
    formulas,
    body,
    bodyHtml,
    excerpt,
  };

  const searchRecord = {
    id: reviewer.id,
    type: itemType,
    grade: reviewer.grade,
    subject: reviewer.subjectName,
    title: reviewer.title,
    tags,
    excerpt,
    route: `#/library/${reviewer.grade}/${reviewer.id}`,
  };

  return { reviewer, searchRecord };
}

export function compileDeckFromJson(rawJson, sourceName) {
  const deck = JSON.parse(rawJson);
  for (const req of ['id', 'grade', 'subject', 'subjectName', 'title', 'cards']) {
    if (!deck[req]) throw new Error(`${sourceName}: Missing required deck field '${req}'`);
  }
  const searchRecord = {
    id: deck.id,
    type: 'deck',
    grade: deck.grade,
    subject: deck.subjectName,
    title: deck.title,
    tags: ['flashcards', deck.subject],
    excerpt: `${deck.cards.length} active recall cards`,
    route: `#/practice/${deck.grade}/${deck.id}`,
  };
  return { deck, searchRecord };
}

export function compileGuidebookFromMd(rawMd) {
  const { meta, body } = parseFrontmatter(rawMd, 'content/sslg/guidebook.md');
  const sections = [];
  const searchRecords = [];

  for (const chunk of body.split(/^##\s+/m)) {
    const trimmed = chunk.trim();
    if (!trimmed) continue;
    const nl = trimmed.indexOf('\n');
    const title = (nl === -1 ? trimmed : trimmed.slice(0, nl)).trim();
    const rest = (nl === -1 ? '' : trimmed.slice(nl + 1)).trim();
    const secId = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const bodyHtml = markdownToHtml(rest);
    sections.push({ id: secId, title, bodyHtml });
    searchRecords.push({
      id: `guidebook-${secId}`,
      type: 'guidebook',
      grade: 'all',
      subject: 'Guidebook',
      title,
      tags: ['guidebook', 'policy'],
      excerpt: stripHtml(bodyHtml).slice(0, 140),
      route: `#/guidebook/${secId}`,
    });
  }

  return {
    guidebook: {
      title: meta.title || 'Student Guidebook',
      updatedAt: meta.updatedAt || '',
      sections,
    },
    searchRecords,
  };
}

export function rebuildSubjects(reviewers = [], flashcardDecks = []) {
  const map = new Map();
  for (const r of reviewers) {
    const entry = map.get(r.subject) || {
      id: r.subject,
      name: r.subjectName,
      reviewerCount: 0,
      formulaCount: 0,
      deckCount: 0,
    };
    entry.reviewerCount += 1;
    entry.formulaCount += (r.formulas || []).length;
    map.set(r.subject, entry);
  }
  for (const d of flashcardDecks) {
    const entry = map.get(d.subject) || {
      id: d.subject,
      name: d.subjectName,
      reviewerCount: 0,
      formulaCount: 0,
      deckCount: 0,
    };
    entry.deckCount += 1;
    map.set(d.subject, entry);
  }
  return [...map.values()];
}
