# TagSci Student Hub — Content Standards & Templates

This document defines the authoring format, structural standards, and QA checklist for **Reviewers** and **Modules** in the TagSci Student Hub (`content/grades/g{7..12}/`).

All `.md` files are compiled by `build/compile.py` into `dist/data/grades/g{7..12}.json` and rendered by `src/ui/app.js` using the offline `src/ui/math_engine.js`.

---

## 1. File Placement & Naming

- **Location:** `content/grades/g<grade>/` (e.g., `content/grades/g11/`).
- **Filename:** lowercase kebab-case matching the frontmatter `id`, e.g. `finite-math-bayes.md` or `gen-chem-term2-reviewer.md`.
- **Flashcard Decks (optional):** `flashcards-<slug>.json` in the same folder (`id`, `grade`, `subject`, `subjectName`, `title`, `cards: [{ id, front, back }]`).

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
- **Theme-Safe Canvas:** Because SVGs loaded via `<img>` do not inherit the app's CSS variables or `.dark` class, always render an explicit light editorial background (`#faf8f4` or `#ffffff`) inside the `viewBox`.
- **Hub Palette:**
  - Background: `#faf8f4` (paper) / `#ffffff` (card)
  - Ink & Rules: `#17211c` (primary), `#5c6660` (muted), `#e4dfd5` (borders/guides)
  - Accents: Forest `#123c27` (fill `#e6f0eb`), Gold `#b45309` (fill `#fef3c7`), Crimson `#b91c1c` (fill `#fee2e2`), Teal `#0f766e` (fill `#ccfbf1`)
- **Clarity:** Use `Plus Jakarta Sans, system-ui, sans-serif` at `>= 12px–14px` (for a ~680px `viewBox`), keep `24–32px` padding, and use pure vector primitives (`<rect>`, `<circle>`, `<path>`, `<line>`, `<text>`, `<marker>`) with no `<foreignObject>` or scripts.

---

## 7. Committee QA & Build Checklist

Before marking any converted or generated material ready for release:

1. **Accuracy:** Definitions, formulas, units, and worked example answers match the Academic Committee's source `.pdf` / `.docx`.
2. **Format Fit:**
   - **Reviewer:** All formulas are in `formulas:` at the top; prose is concise and recall-oriented.
   - **Module:** Deep-dive explanations, worked examples, misconceptions, and progressive practice are present.
3. **Syntax Check:** No unsupported Markdown (`####`, nested lists); all math uses `$...$` / `$$...$$` compatible with `math_engine.js`.
4. **Compile Check:** Run `python build/compile.py` from the repository root and verify zero errors.
