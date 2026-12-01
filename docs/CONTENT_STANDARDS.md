# TagSci Student Hub — Content Standards & Templates

This document defines the authoring format, structural standards, and QA checklist for **Reviewers** and **Modules** in the TagSci Student Hub (`content/grades/g{7..12}/`).

All `.md` files are compiled by `build/compile.py` into `dist/data/grades/g{7..12}.json` and rendered by `src/ui/app.js` using the offline `src/ui/math_engine.js`.

---

## 1. File Placement & Naming

- **Location:** `content/grades/g<grade>/` (e.g., `content/grades/g11/`).
- **Filename:** lowercase kebab-case matching the frontmatter `id`, e.g. `finite-math-bayes.md` or `gen-chem-term2-reviewer.md`.
- **Active Recall Tests & Flashcard Decks:** `<subject>-<topic>-test.json` or `flashcards-<slug>.json` in the same folder (see **Section 8** for full schema and authoring standards).

---

## 2. Frontmatter Specification

Every `.md` file must begin with YAML-like frontmatter (`--- ... ---`):

```yaml
---
id: unique-kebab-case-id          # Required: matches filename
grade: G11                        # Required: G7 | G8 | G9 | G10 | G11 | G12
subject: finite-math              # Required: lowercase subject slug
subjectName: Finite Mathematics   # Required: display name
title: Topic or Exam Title        # Required: display title
type: reviewer                    # Optional: reviewer (default) | module
quarter: Q2                       # Optional: Q1 | Q2 | Q3 | Q4
author: SSLG Academic Committee   # Optional: defaults to SSLG
tags: tag1, tag2, tag3            # Optional: comma-separated search tags
attachment:                       # Optional: URL or path to source PDF
formulas:                         # Optional: rendered as top "Formula Sheet"
  - Formula Label | Expression
---
```

> **Note:** All `formulas:` entries render automatically in the **Formula Sheet** card at the very top of the reader before the body prose.

---

## 3. Supported Markdown & Math Syntax

`build/compile.py` uses a lightweight, zero-dependency Markdown compiler. Stick to supported syntax:

| Feature | Syntax | Notes |
| :--- | :--- | :--- |
| Headings | `#`, `##`, `###` | Do **not** use `####` (not parsed as heading) |
| Lists | `- item` or `1. item` | Keep lists flat (nested lists are not supported) |
| Emphasis | `**bold**`, `*italic*`, `` `code` `` | Standard inline formatting |
| Tables | GFM pipe tables (`\| ... \|`) | Supports `:---`, `:---:`, `---:` alignment |
| Callouts | `> **Label:** text` | Blockquotes for takeaways and warnings |
| Inline Spoiler | `\|\|hidden answer\|\|` | Click/Enter/Space to reveal |
| Block Spoiler | `:::spoiler Title` ... `:::` | Collapsible `<details>` block for solutions |
| Images | `![alt](src)` | Supports relative paths or `https://` |
| Inline / Block Math | `$...$`, `$$...$$`, `\(...\)`, `\[...\]` | Parsed by offline `math_engine.js` |

**Math Engine Guidelines:**
- Standard LaTeX commands supported: `\frac{a}{b}`, `\sqrt{x}`, `\sqrt[n]{x}`, `\sum`, `\int`, Greek letters (`\alpha`, `\Delta`, `\theta`, `\pi`, `\omega`, etc.), operators (`\cdot`, `\times`, `\pm`, `\approx`, `\neq`, `\le`, `\ge`, `\infty`, `\to`, `\implies`), superscripts `x^{2}`, subscripts `v_{0}`, `\vec{v}`, `\hat{i}`.
- Avoid custom LaTeX macros or external packages.

---

## 4. Reviewer Template (`type: reviewer`)

**Purpose:** Cover an entire subject for a Summative or Term exam. Optimized for **quick overview and active recall**.

- Place **all exam formulas** in the frontmatter `formulas:` list so they appear at the very start.
- Use summary tables, decision rules (*"When to use X vs. Y"*), common traps, and inline/block spoilers for rapid self-testing.

```markdown
---
id: <subject>-<exam-slug>
grade: G11
subject: <subject-slug>
subjectName: <Subject Name>
title: <Subject> — <Summative / Term> Reviewer
type: reviewer
quarter: Q2
author: SSLG Academic Committee
tags: reviewer, <subject>, <term>
formulas:
  - <Formula 1> | <Expression 1>
  - <Formula 2> | <Expression 2>
---

## 1. Exam Scope & Big Picture
> **Core Takeaway:** 1–2 sentences summarizing how the topics in this exam connect.

| Topic | Key Idea | Must-Know Rule / Condition |
| :--- | :--- | :--- |
| Topic 1 | ... | ... |
| Topic 2 | ... | ... |

## 2. High-Yield Concepts
### Topic 1: <Name>
- **Definition / Rule:** Concise, scannable bullet with **bold** keywords.
- **When to use:** Quick decision trigger.
- **Watch out:** Common exam trap or sign error.

### Topic 2: <Name>
- **Definition / Rule:** ...

## 3. Quick-Recall Drills
- **Q1:** Short concept or formula-selection question? Answer: ||hidden answer||
- **Q2:** Another rapid-recall check? Answer: ||hidden answer||

:::spoiler Mini Practice Check
1. **Problem:** ...  
   **Answer:** ... *(1-line justification)*
2. **Problem:** ...  
   **Answer:** ... *(1-line justification)*
:::
```

---

## 5. Module Template (`type: module`)

**Purpose:** Cover a single topic in great detail. Optimized for **deep understanding and mastery**.

- Start with clear learning objectives.
- Build intuition before formalism, show step-by-step worked examples (including edge cases), address misconceptions, and end with progressive practice problems with collapsible solutions.

```markdown
---
id: <subject>-<topic-slug>
grade: G11
subject: <subject-slug>
subjectName: <Subject Name>
title: <Topic Title>
type: module
quarter: Q2
author: SSLG Academic Committee
tags: module, <subject>, <topic>
formulas:
  - <Core Formula> | <Expression>
---

## Learning Objectives
By the end of this module, you should be able to:
- Objective 1
- Objective 2

## 1. Intuition & Core Concept
Plain-language explanation and mental model, followed by the formal definition.

## 2. Deep Dive & Mechanics
Step-by-step breakdown, derivations, or case-by-case rules.

> **Key Insight:** Highlight the underlying principle or constraint.

## 3. Worked Examples
### Example 1: Standard Application
**Given:** ...  
**Find:** ...  
**Solution:** Step-by-step walkthrough with units and reasoning.

### Example 2: Multi-Step / Edge Case
**Given:** ...  
**Find:** ...  
**Solution:** ...

## 4. Common Misconceptions
- **Mistake:** ... -> **Fix:** ...

## 5. Mastery Check (Practice Problems)
1. *(Basic)* ...
2. *(Intermediate)* ...
3. *(Challenge)* ...

:::spoiler Step-by-Step Solutions
1. **Solution 1:** ...
2. **Solution 2:** ...
3. **Solution 3:** ...
:::
```

---

## 6. SVG Diagram Standards

Include custom SVGs whenever visual structure speeds up comprehension (Venn diagrams, tree diagrams, free-body diagrams, circuits, graphs). Skip SVGs when a table or formula already communicates the idea cleanly.

- **Location & Embedding:** Save under `content/assets/diagrams/<item-id>-<slug>.svg` and embed with `![Descriptive alt text](./assets/diagrams/<item-id>-<slug>.svg)`.
- **Responsive Sizing:** Always include `viewBox="0 0 W H"` (e.g., `0 0 680 360`) and omit fixed pixel `width`/`height` attributes so `.md-img` scales cleanly on mobile and desktop.
- **Theme-Safe Canvas:** Because SVGs loaded via `<img>` do not inherit the app's CSS variables or `.dark` class, always render an explicit light editorial background (`#faf8f4`) inside the `viewBox`.
- **Editorial Textbook Craft (Avoid "AI Dashboard" SVGs):**
  - **Draw on Open Paper:** Do **not** wrap every concept in rounded white `rx="8"` UI cards or loud pastel boxes. Draw directly on `#faf8f4` using whitespace and thin `1px` `#e4dfd5` divider rules.
  - **Typography & Stroke Hierarchy:** Use `Georgia, serif` for figure titles (`FIG. 1 — ...`) paired with `system-ui, sans-serif` (`>= 11.5px`) for labels. Use `2px–2.4px` `#17211c` for primary figures and `1px` `#5c6660` (with `<circle r="2.5">` dot anchors) for leader/dimension lines.
  - **Color Restraint & Hatching:** Keep `~85%` of the diagram in `#17211c` / `#5c6660` ink, using **at most 1–2 accents** (`#123c27`, `#b45309`, or `#b91c1c`) to highlight the key focal point, and prefer subtle `<pattern>` diagonal hatching over heavy solid fills.
  - **Concise Labels & Real Geometry:** Keep SVG text to **1–4 word labels, symbols, and numbers** (leave full sentences for Markdown prose), and use smooth Bézier curves or Python-plotted coordinates for organic shapes and graphs.
- **Hub Palette:**
  - Background: `#faf8f4` (paper) / `#ffffff` (sparingly for high-contrast insets)
  - Ink & Rules: `#17211c` (primary), `#5c6660` (muted), `#e4dfd5` (borders/guides)
  - Accents: Forest `#123c27` (tint `#e6f0eb`), Gold `#b45309` (tint `#fef3c7`), Crimson `#b91c1c` (tint `#fee2e2`), Teal `#0f766e` (tint `#ccfbf1`)
- **Clarity:** Keep `24px` outer margins and use pure vector primitives (`<rect>`, `<circle>`, `<path>`, `<line>`, `<text>`, `<pattern>`, `<marker>`) with no `<foreignObject>` or scripts.

---

## 7. Committee QA & Build Checklist

Before marking any converted or generated material ready for release:

1. **Accuracy:** Definitions, formulas, units, and worked example answers match the Academic Committee's source `.pdf` / `.docx`.
2. **Format Fit:**
   - **Reviewer:** All formulas are in `formulas:` at the top; prose is concise and recall-oriented.
   - **Module:** Deep-dive explanations, worked examples, misconceptions, and progressive practice are present.
3. **Syntax Check:** No unsupported Markdown (`####`, nested lists); all math uses `$...$` / `$$...$$` compatible with `math_engine.js`.
4. **Compile Check:** Run `python build/compile.py` from the repository root and verify zero errors.

---

## 8. Active Recall Standards (MCQ Tests & Flashcard Decks)

All `.json` files inside `content/grades/g<grade>/` are compiled by `build/compile.py` into `flashcardDecks` inside `dist/data/grades/g<grade>.json` and served under the **Active Recall Tests** tab (`#/flashcards` / `#/practice/<grade>/<id>`).

### How the App Renders Tests vs. Flashcards
- **MCQ Tests (`questions`):** Full-featured multiple-choice engine. Supports **Practice Mode** (shuffled questions & choices, instant feedback + `explanation`), **Exam Mode** (timed countdown via `minutes`, question grid, flagging), **Retry Missed**, `excerpt`/`source` passages, and editing in the **Admin CMS** (`src/ui/admin.js`).
- **Flashcard Decks (`cards`):** Native **Flip-Card Active Recall with SM-2 Spaced Repetition** (`Still Learning` vs. `Got It`, `Review Due`, `Cram All`, `Undo`, `Reset Progress`). Each deck is rendered directly as flip cards in `src/ui/app.js`.

### 8.1 File Placement, Naming & Top-Level Schema

- **Location:** `content/grades/g<grade>/` (e.g., `content/grades/g11/`).
- **Naming:**
  - MCQ Tests: `<subject>-<topic>-test.json` (e.g., `genmath-trigonometry-test.json`, `kasaysayan-term2-test.json`).
  - Flashcard Decks: `flashcards-<subject>-<topic>.json` (e.g., `flashcards-gensci-homeostasis.json`).
- **Required Top-Level Fields:**
  - `id` *(string)*: Unique kebab-case slug matching the filename (without `.json`).
  - `grade` *(string)*: `G7` | `G8` | `G9` | `G10` | `G11` | `G12`.
  - `subject` *(string)*: Lowercase subject slug matching existing modules/reviewers (e.g., `general-mathematics`, `general-science`, `kasaysayan`, `lcs`, `finite-math`, `effcomm`, `mabkom`).
  - `subjectName` *(string)*: Display name (e.g., `General Mathematics`).
  - `title` *(string)*: Clear test or deck title (e.g., `Basic Trigonometry — Practice Test`).
- **Optional Top-Level Fields:**
  - `minutes` *(number)*: Exam Mode time limit in minutes (defaults to `Math.max(3, Math.ceil(qCount * 1.5))` if omitted).
  - `author` *(string)*: Author or committee credit.

> **Text & Math Rule:** `src/ui/app.js` passes `prompt`, `choices[]`, `explanation`, `front`, and `back` through `renderMathInHtml(esc(...))`. **Do NOT use Markdown (`**bold**`, `*italic*`, backticks) or raw HTML tags inside JSON strings** — they will render literally. Use plain text and `$...$` / `$$...$$` LaTeX math only.

---

### 8.2 MCQ Test Standard (`questions`)

Use this format for all quizzes, concept checks, and mock exams.

```json
{
  "id": "genmath-trigonometry-test",
  "grade": "G11",
  "subject": "general-mathematics",
  "subjectName": "General Mathematics",
  "title": "Basic Trigonometry — Active Recall Test",
  "minutes": 15,
  "questions": [
    {
      "id": "trig-q1",
      "prompt": "In a right triangle, if $\\sin \\theta = \\frac{3}{5}$ and $\\theta$ is acute, what is $\\cos \\theta$?",
      "choices": [
        "$\\frac{4}{5}$",
        "$\\frac{3}{4}$",
        "$\\frac{5}{4}$",
        "$\\frac{2}{5}$"
      ],
      "answer": 0,
      "explanation": "Using the Pythagorean identity $\\sin^{2}\\theta + \\cos^{2}\\theta = 1$: $\\cos\\theta = \\sqrt{1 - (3/5)^{2}} = \\sqrt{16/25} = \\frac{4}{5}$."
    }
  ]
}
```

**MCQ Authoring Rules:**
1. **Unique IDs:** Every question must have a unique `id` (e.g., `<short-slug>-q1`, `q2`, ...), used by `state.saveTestResult()` to track `missedIds` for **Retry Missed**.
2. **Optional `excerpt` & `source` (Passage/Source Analysis):** For reading-comprehension or historical-analysis questions, include `"excerpt"` (2–4 sentences; newlines `\n` preserved) and `"source"` (attribution). Rendered as a blockquote card above `prompt`.
3. **4 Choices (`A–D`):** Always provide **4** choices (`choices` array of length 4; `answer` is the 0-based integer index `0`–`3`).
4. **Shuffle-Safe, Anti-Elimination Choices:** `app.js` shuffles `choices` by default. **Never** use `"All of the above"`, `"None of the above"`, or `"Both A and B"`. Keep all 4 choices parallel in length and tone, and make distractors logical and plausible (partial truths, common misconceptions, or inverted causality) so students must evaluate each option.
5. **Required `explanation`:** Always include a concise 1–3 sentence `explanation` stating *why* the correct answer works (and briefly flagging the common trap).
6. **Recommended Sizing:**
   - **Topic Practice Quiz:** 10–15 questions (`minutes`: 15–20).
   - **Unit / Term Mock Exam:** 20–30 questions (`minutes`: 30–45).

---

### 8.3 Flashcard Deck Standard (`cards`)

Use `cards` **only** for rapid term/definition, formula-name, or factual recall drills where all answers in the deck share the same category.

```json
{
  "id": "flashcards-gensci-homeostasis",
  "grade": "G11",
  "subject": "general-science",
  "subjectName": "General Science",
  "title": "Homeostasis & Feedback — Flashcards",
  "cards": [
    {
      "id": "homeo-1",
      "front": "Which feedback mechanism counteracts a change to return the body to its set point?",
      "back": "Negative feedback"
    },
    {
      "id": "homeo-2",
      "front": "Which feedback mechanism amplifies a stimulus until an endpoint (like childbirth) is reached?",
      "back": "Positive feedback"
    }
  ]
}
```

**Flashcard Authoring Rules (for clean auto-MCQ conversion):**
1. **Minimum 6 Cards (never fewer than 4):** `app.js` pulls up to 3 distractors from other cards in the same deck. Fewer than 4 cards leaves choices missing.
2. **Atomic & Self-Contained:** One concept per card (`front`), one concise answer (`back`, ideally `<= 12` words).
3. **Homogeneous `back` Values:** Every `back` in a single deck must belong to the same type/scale (e.g., all hormone names, all historical dates, or all short definitions) so cross-sampled distractors are plausible and not trivially obvious.
4. **No Duplicate `back` Values:** If two cards have identical `back` text, a distractor could match the correct answer.

---

### 8.4 Active Recall QA Checklist

1. Valid JSON syntax (escape LaTeX backslashes as `\\`, e.g., `"$\\frac{1}{2}$"`).
2. `subject` and `subjectName` match existing subject slugs in `content/grades/g<grade>/`.
3. Every `question.id` / `card.id` is unique within the file, and `0 <= answer < choices.length`.
4. No Markdown formatting (`**`, `_`, `` ` ``) or raw HTML in JSON strings; math uses `$...$`.
5. Run `python build/compile.py` and confirm the new test/deck is counted in `dist/` with zero errors.
