#!/usr/bin/env python3
"""Static content compiler for TagSci Student Hub.

Reads authoring files from content/ and emits sharded, content-hashed JSON
bundles plus static app assets into dist/ for GitHub Pages deployment.
Uses Python standard library only so CI/CD requires zero pip installs.
"""

from __future__ import annotations

import hashlib
import html
import json
import re
import shutil
from datetime import datetime, timezone
from pathlib import Path

SCHEMA_VERSION = 1
GRADES = ["G7", "G8", "G9", "G10", "G11", "G12"]

ROOT_DIR = Path(__file__).resolve().parent.parent
CONTENT_DIR = ROOT_DIR / "content"
DIST_DIR = ROOT_DIR / "dist"
DATA_DIR = DIST_DIR / "data"


def sha256_prefix(raw_bytes: bytes, length: int = 12) -> str:
    return hashlib.sha256(raw_bytes).hexdigest()[:length]


def write_json(path: Path, payload: object) -> dict:
    path.parent.mkdir(parents=True, exist_ok=True)
    raw = json.dumps(payload, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    path.write_bytes(raw)
    return {
        "hash": sha256_prefix(raw),
        "bytes": len(raw),
    }


def parse_frontmatter(text: str, source_name: str) -> tuple[dict, str]:
    """Parse simple YAML-like frontmatter (scalars, comma lists, and `- ` lists)."""
    match = re.match(r"^---\s*\n(.*?)\n---\s*\n?(.*)$", text, flags=re.DOTALL)
    if not match:
        raise ValueError(f"{source_name}: Missing YAML frontmatter block (--- ... ---)")

    raw_meta, body = match.group(1), match.group(2).strip()
    meta: dict[str, object] = {}
    current_list_key: str | None = None

    for line in raw_meta.splitlines():
        stripped = line.strip()
        if not stripped or stripped.startswith("#"):
            continue
        if stripped.startswith("- ") and current_list_key:
            meta.setdefault(current_list_key, [])
            assert isinstance(meta[current_list_key], list)
            meta[current_list_key].append(stripped[2:].strip())
            continue

        if ":" not in line:
            raise ValueError(f"{source_name}: Invalid frontmatter line: {line}")

        key, val = line.split(":", 1)
        key = key.strip()
        val = val.strip()
        if val == "":
            current_list_key = key
            meta[key] = []
        else:
            current_list_key = None
            meta[key] = val

    return meta, body


def _sanitize_img_src(src: str) -> str:
    s = src.strip()
    if s.startswith(("http://", "https://", "./", "../", "/", "data:image/")):
        return html.escape(s, quote=True)
    if ":" not in s:
        return html.escape(s, quote=True)
    return ""


def inline_md(text: str) -> str:
    # 1. Protect LaTeX math spans before applying Markdown rules
    math_tokens: list[str] = []

    def stash_math(m: re.Match[str]) -> str:
        idx = len(math_tokens)
        math_tokens.append(html.escape(m.group(0), quote=False))
        return f"\x00MATH_{idx}\x00"

    protected = re.sub(
        r"\$\$[\s\S]*?\$\$|\\\[[\s\S]*?\\\]|(?<!\\)\$[^\$\n]+?(?<!\\)\$|\\\([\s\S]*?\\\)",
        stash_math,
        text,
    )

    # 2. Protect images ![alt](src) so underscores/asterisks in URLs are untouched
    img_tokens: list[str] = []

    def stash_img(m: re.Match[str]) -> str:
        alt = html.escape(m.group(1), quote=True)
        src = _sanitize_img_src(m.group(2))
        if not src:
            return html.escape(m.group(0), quote=False)
        idx = len(img_tokens)
        img_tokens.append(f'<img class="md-img" src="{src}" alt="{alt}" loading="lazy" />')
        return f"\x00IMG_{idx}\x00"

    protected = re.sub(r"!\[([^\]]*)\]\(([^)\s]+)\)", stash_img, protected)

    # 3. Escape HTML and apply inline Markdown + inline spoilers
    escaped = html.escape(protected, quote=False)
    escaped = re.sub(r"`([^`]+)`", r"<code>\1</code>", escaped)
    escaped = re.sub(r"\*\*(.+?)\*\*(?!\*)", r"<strong>\1</strong>", escaped)
    escaped = re.sub(r"\*([^*]+)\*", r"<em>\1</em>", escaped)
    escaped = re.sub(
        r"\|\|([^|\n]+?)\|\|",
        r'<span class="spoiler" tabindex="0" role="button" aria-expanded="false" title="Click to reveal">\1</span>',
        escaped,
    )

    # 4. Restore protected tokens
    escaped = re.sub(r"\x00IMG_(\d+)\x00", lambda m: img_tokens[int(m.group(1))], escaped)
    return re.sub(r"\x00MATH_(\d+)\x00", lambda m: math_tokens[int(m.group(1))], escaped)


def _split_table_row(line: str) -> list[str]:
    stripped = line.strip()
    if stripped.startswith("|"):
        stripped = stripped[1:]
    if stripped.endswith("|"):
        stripped = stripped[:-1]

    # Mask escaped pipes (\|), math ($...$), and inline spoilers (||...||)
    tokens: list[str] = []

    def stash(m: re.Match[str]) -> str:
        idx = len(tokens)
        tok = m.group(0)
        tokens.append("|" if tok == r"\|" else tok)
        return f"\x00CELL_{idx}\x00"

    masked = re.sub(
        r"\\\||\$\$[\s\S]*?\$\$|\\\[[\s\S]*?\\\]|(?<!\\)\$[^\$\n]+?(?<!\\)\$|\\\([\s\S]*?\\\)|\|\|[^|\n]+?\|\|",
        stash,
        stripped,
    )
    return [
        re.sub(r"\x00CELL_(\d+)\x00", lambda m: tokens[int(m.group(1))], cell.strip()).replace(r"\|", "|")
        for cell in masked.split("|")
    ]


def _parse_table_sep(line: str, expected_cols: int) -> list[str] | None:
    if "|" not in line:
        return None
    cells = _split_table_row(line)
    if len(cells) != expected_cols:
        return None
    aligns: list[str] = []
    for c in cells:
        if not re.match(r"^:?-{3,}:?$", c):
            return None
        if c.startswith(":") and c.endswith(":"):
            aligns.append("center")
        elif c.endswith(":"):
            aligns.append("right")
        else:
            aligns.append("left")
    return aligns


def markdown_to_html(md_text: str) -> str:
    """Convert Markdown (headings, lists, tables, blockquotes, images, spoilers) to safe HTML."""
    lines = md_text.splitlines()
    out: list[str] = []
    list_type: str | None = None
    para_buf: list[tuple[str, bool]] = []

    def flush_para() -> None:
        nonlocal para_buf
        if para_buf:
            parts: list[str] = []
            for idx, (text, br) in enumerate(para_buf):
                parts.append(inline_md(text))
                if idx < len(para_buf) - 1:
                    parts.append("<br />" if br else " ")
            out.append(f"<p>{''.join(parts)}</p>")
            para_buf = []

    def close_list() -> None:
        nonlocal list_type
        if list_type:
            out.append(f"</{list_type}>")
            list_type = None

    i = 0
    n = len(lines)
    while i < n:
        s = lines[i].strip()
        if not s:
            flush_para()
            close_list()
            i += 1
            continue

        # Block spoiler: :::spoiler Title ... :::
        if s.startswith(":::spoiler"):
            flush_para()
            close_list()
            title = s[len(":::spoiler"):].strip() or "Show Answer"
            inner_lines: list[str] = []
            i += 1
            while i < n and lines[i].strip() != ":::":
                inner_lines.append(lines[i])
                i += 1
            if i < n and lines[i].strip() == ":::":
                i += 1
            inner_html = markdown_to_html("\n".join(inner_lines))
            out.append(
                f'<details class="md-spoiler"><summary>{inline_md(title)}</summary>'
                f'<div class="md-spoiler-body">{inner_html}</div></details>'
            )
            continue

        # Blockquote: > ...
        if s.startswith(">"):
            flush_para()
            close_list()
            quote_lines: list[str] = []
            while i < n and lines[i].strip().startswith(">"):
                q = lines[i].strip()[1:]
                quote_lines.append(q[1:] if q.startswith(" ") else q)
                i += 1
            inner_html = markdown_to_html("\n".join(quote_lines))
            out.append(f"<blockquote>{inner_html}</blockquote>")
            continue

        # GFM Table: header | sep | rows
        if "|" in s and i + 1 < n:
            headers = _split_table_row(s)
            aligns = _parse_table_sep(lines[i + 1].strip(), len(headers))
            if aligns is not None:
                flush_para()
                close_list()
                th_html = "".join(
                    f'<th style="text-align:{aligns[idx]}">{inline_md(h)}</th>'
                    for idx, h in enumerate(headers)
                )
                body_rows: list[str] = []
                i += 2
                while i < n:
                    row_s = lines[i].strip()
                    if not row_s or "|" not in row_s:
                        break
                    cells = _split_table_row(row_s)
                    tds = "".join(
                        f'<td style="text-align:{aligns[idx] if idx < len(aligns) else "left"}">'
                        f'{inline_md(cells[idx] if idx < len(cells) else "")}</td>'
                        for idx in range(len(headers))
                    )
                    body_rows.append(f"<tr>{tds}</tr>")
                    i += 1
                out.append(
                    f'<div class="table-wrap"><table><thead><tr>{th_html}</tr></thead>'
                    f'<tbody>{"".join(body_rows)}</tbody></table></div>'
                )
                continue

        # Headings
        if s.startswith("### "):
            flush_para()
            close_list()
            out.append(f"<h3>{inline_md(s[4:])}</h3>")
        elif s.startswith("## "):
            flush_para()
            close_list()
            out.append(f"<h2>{inline_md(s[3:])}</h2>")
        elif s.startswith("# "):
            flush_para()
            close_list()
            out.append(f"<h1>{inline_md(s[2:])}</h1>")
        # Unordered list
        elif s.startswith("- "):
            flush_para()
            if list_type != "ul":
                close_list()
                out.append("<ul>")
                list_type = "ul"
            out.append(f"<li>{inline_md(s[2:])}</li>")
        # Ordered list
        elif re.match(r"^\d+\.\s+", s):
            flush_para()
            if list_type != "ol":
                close_list()
                out.append("<ol>")
                list_type = "ol"
            item_text = re.sub(r"^\d+\.\s+", "", s, count=1)
            out.append(f"<li>{inline_md(item_text)}</li>")
        else:
            close_list()
            raw_line = lines[i].rstrip("\r\n")
            hard_break = raw_line.endswith("  ") or s.endswith("\\")
            line_text = s[:-1].rstrip() if s.endswith("\\") else s
            para_buf.append((line_text, hard_break))

        i += 1

    flush_para()
    close_list()
    return "\n".join(out)


def strip_html(raw_html: str) -> str:
    text = re.sub(r"<[^>]+>", " ", raw_html)
    return re.sub(r"\s+", " ", html.unescape(text)).strip()


def compile_sslg(search_index: list[dict]) -> dict:
    sslg_dir = CONTENT_DIR / "sslg"
    announcements = json.loads((sslg_dir / "announcements.json").read_text(encoding="utf-8"))
    calendar = json.loads((sslg_dir / "calendar.json").read_text(encoding="utf-8"))
    committees = json.loads((sslg_dir / "committees.json").read_text(encoding="utf-8"))

    for item in announcements:
        raw_body = item.get("body", item.get("summary", ""))
        item["body"] = raw_body
        item["bodyHtml"] = markdown_to_html(raw_body)
        search_index.append({
            "id": item["id"],
            "type": "announcement",
            "grade": "all",
            "subject": item.get("category", "SSLG"),
            "title": item["title"],
            "tags": [item.get("category", "sslg").lower()],
            "excerpt": item.get("summary", ""),
            "route": f"#/sslg/announcement/{item['id']}",
        })

    for evt in calendar:
        search_index.append({
            "id": evt["id"],
            "type": "event",
            "grade": ",".join(evt.get("grades", ["all"])),
            "subject": evt.get("type", "event"),
            "title": evt["title"],
            "tags": [evt.get("type", "event"), evt.get("date", "")],
            "excerpt": f"{evt['date']} • {evt.get('location', 'Campus')}",
            "route": "#/sslg/calendar",
        })

    gb_meta, gb_body = parse_frontmatter(
        (sslg_dir / "guidebook.md").read_text(encoding="utf-8"),
        "content/sslg/guidebook.md",
    )
    sections = []
    for chunk in re.split(r"(?m)^##\s+", gb_body):
        chunk = chunk.strip()
        if not chunk:
            continue
        first_line, _, rest = chunk.partition("\n")
        sec_id = re.sub(r"[^a-z0-9]+", "-", first_line.lower()).strip("-")
        body_html = markdown_to_html(rest.strip())
        sections.append({
            "id": sec_id,
            "title": first_line.strip(),
            "bodyHtml": body_html,
        })
        search_index.append({
            "id": f"guidebook-{sec_id}",
            "type": "guidebook",
            "grade": "all",
            "subject": "Guidebook",
            "title": first_line.strip(),
            "tags": ["guidebook", "sslg", "policy"],
            "excerpt": strip_html(body_html)[:140],
            "route": f"#/sslg/guidebook/{sec_id}",
        })

    payload = {
        "schemaVersion": SCHEMA_VERSION,
        "announcements": announcements,
        "calendar": calendar,
        "guidebook": {
            "title": gb_meta.get("title", "Student Guidebook"),
            "updatedAt": gb_meta.get("updatedAt", ""),
            "sections": sections,
        },
        "committees": committees,
    }
    meta = write_json(DATA_DIR / "sslg.json", payload)
    return {"path": "./data/sslg.json", **meta}


def compile_grades(search_index: list[dict]) -> dict[str, dict]:
    grades_manifest: dict[str, dict] = {}
    grades_root = CONTENT_DIR / "grades"

    for grade in GRADES:
        grade_dir = grades_root / grade.lower()
        reviewers: list[dict] = []
        decks: list[dict] = []
        subjects_map: dict[str, dict] = {}

        if grade_dir.exists():
            for md_file in sorted(grade_dir.glob("*.md")):
                meta, body = parse_frontmatter(md_file.read_text(encoding="utf-8"), str(md_file))
                for req in ("id", "grade", "subject", "subjectName", "title"):
                    if req not in meta:
                        raise ValueError(f"{md_file}: Missing required frontmatter field '{req}'")

                formulas = []
                for raw_formula in meta.get("formulas", []):
                    if "|" in raw_formula:
                        label, expr = raw_formula.split("|", 1)
                        formulas.append({"label": label.strip(), "expr": expr.strip()})

                tags_raw = meta.get("tags", "")
                tags = [t.strip().lower() for t in str(tags_raw).split(",") if t.strip()]
                body_html = markdown_to_html(body)
                excerpt = strip_html(body_html)[:150]

                raw_type = str(meta.get("type", "reviewer")).strip().lower()
                item_type = "module" if raw_type == "module" else "reviewer"
                attachment = str(meta.get("attachment") or meta.get("pdf") or "").strip()

                reviewer = {
                    "id": meta["id"],
                    "grade": meta["grade"],
                    "subject": meta["subject"],
                    "subjectName": meta["subjectName"],
                    "title": meta["title"],
                    "type": item_type,
                    "attachment": attachment,
                    "term": meta.get("term", ""),
                    "quarter": meta.get("quarter", ""),
                    "author": meta.get("author", "SSLG"),
                    "tags": tags,
                    "formulas": formulas,
                    "body": body,
                    "bodyHtml": body_html,
                    "excerpt": excerpt,
                }
                reviewers.append(reviewer)

                subj = subjects_map.setdefault(
                    str(meta["subject"]),
                    {
                        "id": meta["subject"],
                        "name": meta["subjectName"],
                        "reviewerCount": 0,
                        "formulaCount": 0,
                        "deckCount": 0,
                    },
                )
                subj["reviewerCount"] += 1
                subj["formulaCount"] += len(formulas)

                search_index.append({
                    "id": reviewer["id"],
                    "type": item_type,
                    "grade": reviewer["grade"],
                    "subject": reviewer["subjectName"],
                    "title": reviewer["title"],
                    "tags": tags,
                    "excerpt": excerpt,
                    "route": f"#/library/{reviewer['grade']}/{reviewer['id']}",
                })

            for json_file in sorted(grade_dir.glob("*.json")):
                deck = json.loads(json_file.read_text(encoding="utf-8"))
                for req in ("id", "grade", "subject", "subjectName", "title"):
                    if req not in deck:
                        raise ValueError(f"{json_file}: Missing required test/deck field '{req}'")
                if "questions" not in deck and "cards" not in deck:
                    raise ValueError(f"{json_file}: Must contain 'questions' or 'cards'")
                decks.append(deck)

                subj = subjects_map.setdefault(
                    deck["subject"],
                    {
                        "id": deck["subject"],
                        "name": deck["subjectName"],
                        "reviewerCount": 0,
                        "formulaCount": 0,
                        "deckCount": 0,
                    },
                )
                subj["deckCount"] += 1

                is_mcq = "questions" in deck
                count = len(deck["questions"]) if is_mcq else len(deck["cards"])
                search_index.append({
                    "id": deck["id"],
                    "type": "test" if is_mcq else "deck",
                    "grade": deck["grade"],
                    "subject": deck["subjectName"],
                    "title": deck["title"],
                    "tags": ["test" if is_mcq else "flashcards", deck["subject"]],
                    "excerpt": f"{count} multiple-choice questions" if is_mcq else f"{count} active recall cards",
                    "route": f"#/practice/{deck['grade']}/{deck['id']}",
                })

        payload = {
            "schemaVersion": SCHEMA_VERSION,
            "grade": grade,
            "subjects": list(subjects_map.values()),
            "reviewers": reviewers,
            "flashcardDecks": decks,
        }
        out_path = DATA_DIR / "grades" / f"{grade.lower()}.json"
        meta_info = write_json(out_path, payload)
        grades_manifest[grade] = {
            "path": f"./data/grades/{grade.lower()}.json",
            "itemCount": len(reviewers) + len(decks),
            **meta_info,
        }

    return grades_manifest


def copy_static_shell(build_hash: str) -> None:
    for item in (".nojekyll", "_headers", "manifest.json", "index.html"):
        src = ROOT_DIR / item
        if src.exists():
            shutil.copy2(src, DIST_DIR / item)

    sw_src = ROOT_DIR / "service-worker.js"
    if sw_src.exists():
        sw_text = sw_src.read_text(encoding="utf-8")
        sw_text = sw_text.replace("__BUILD_HASH__", build_hash)
        (DIST_DIR / "service-worker.js").write_text(sw_text, encoding="utf-8")

    src_dir = ROOT_DIR / "src"
    if src_dir.exists():
        shutil.copytree(src_dir, DIST_DIR / "src", dirs_exist_ok=True)

    assets_dir = CONTENT_DIR / "assets"
    if assets_dir.exists():
        shutil.copytree(assets_dir, DIST_DIR / "assets", dirs_exist_ok=True)


def main() -> None:
    if DIST_DIR.exists():
        shutil.rmtree(DIST_DIR)
    DATA_DIR.mkdir(parents=True, exist_ok=True)

    search_index: list[dict] = []
    sslg_meta = compile_sslg(search_index)
    grades_meta = compile_grades(search_index)
    search_meta = write_json(DATA_DIR / "search-index.json", search_index)

    app_shell_hashes: list[str] = []
    for asset_name in ("index.html", "manifest.json"):
        asset_path = ROOT_DIR / asset_name
        if asset_path.exists():
            app_shell_hashes.append(sha256_prefix(asset_path.read_bytes()))
    src_dir = ROOT_DIR / "src"
    if src_dir.exists():
        for src_file in sorted(p for p in src_dir.rglob("*") if p.is_file()):
            app_shell_hashes.append(sha256_prefix(src_file.read_bytes()))

    combined = (
        f"{sslg_meta['hash']}:{search_meta['hash']}:"
        + ":".join(grades_meta[g]["hash"] for g in GRADES)
        + ":"
        + ":".join(app_shell_hashes)
    )
    build_hash = sha256_prefix(combined.encode("utf-8"))

    manifest = {
        "schemaVersion": SCHEMA_VERSION,
        "generatedAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "buildHash": build_hash,
        "shards": {
            "sslg": sslg_meta,
            "searchIndex": {"path": "./data/search-index.json", **search_meta},
            "grades": grades_meta,
        },
    }
    write_json(DATA_DIR / "manifest.json", manifest)
    copy_static_shell(build_hash)

    total_items = sum(g["itemCount"] for g in grades_meta.values())
    print(
        f"Built dist/ (hash={build_hash}) | {len(GRADES)} grade shards | "
        f"{total_items} study items | {len(search_index)} search records"
    )


if __name__ == "__main__":
    main()
