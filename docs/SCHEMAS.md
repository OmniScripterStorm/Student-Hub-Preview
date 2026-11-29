# TagSci Student Hub — Data & State Schemas

All data files are statically generated into `dist/data/` by `build/compile.py` and served over GitHub Pages.

## 1. `data/manifest.json`
Loaded on app boot (`cache: 'no-store'`) to detect shard updates without downloading unchanged grade data.

```json
{
  "schemaVersion": 1,
  "generatedAt": "2026-11-26T03:40:00Z",
  "buildHash": "a1b2c3d4e5f6",
  "shards": {
    "sslg": {
      "path": "./data/sslg.json",
      "hash": "sha256-hex-prefix",
      "bytes": 4200
    },
    "searchIndex": {
      "path": "./data/search-index.json",
      "hash": "sha256-hex-prefix",
      "bytes": 1800
    },
    "grades": {
      "G7": { "path": "./data/grades/g7.json", "hash": "...", "bytes": 1200, "itemCount": 1 },
      "G11": { "path": "./data/grades/g11.json", "hash": "...", "bytes": 6400, "itemCount": 3 }
    }
  }
}
```

## 2. `data/sslg.json`
Shared across all grade levels (G7–G12).

```json
{
  "schemaVersion": 1,
  "announcements": [
    {
      "id": "sslg-elections-2026",
      "title": "SSLG General Elections & Miting de Avance",
      "category": "Governance",
      "priority": "featured",
      "publishedAt": "2026-11-25",
      "summary": "Miting de Avance on Nov 28; school-wide voting opens Dec 1.",
      "bodyHtml": "<p>...</p>"
    }
  ],
  "calendar": [
    {
      "id": "evt-miting-de-avance",
      "title": "SSLG Miting de Avance",
      "date": "2026-11-28",
      "time": "13:00",
      "location": "Covered Court",
      "type": "event",
      "grades": ["all"]
    }
  ],
  "guidebook": {
    "title": "TagSci Student Guidebook & Charter",
    "updatedAt": "2026-11-20",
    "sections": [
      { "id": "academic-integrity", "title": "Academic Integrity", "bodyHtml": "<p>...</p>" }
    ]
  },
  "committees": [
    {
      "id": "acad-comm",
      "name": "Academic & Student Welfare Committee",
      "description": "Peer tutoring, reviewer curation, and academic support.",
      "feedbackUrl": "https://forms.gle/example-placeholder"
    }
  ]
}
```

## 3. `data/grades/g{7..12}.json`
Lazy-loaded per grade level.

```json
{
  "schemaVersion": 1,
  "grade": "G11",
  "subjects": [
    { "id": "finite-math", "name": "Finite Mathematics", "reviewerCount": 1, "formulaCount": 2, "deckCount": 0 }
  ],
  "reviewers": [
    {
      "id": "finite-math-bayes",
      "grade": "G11",
      "subject": "finite-math",
      "subjectName": "Finite Mathematics",
      "title": "Conditional Probability & Bayes' Theorem",
      "quarter": "Q2",
      "author": "SSLG Academic Committee",
      "tags": ["probability", "bayes", "stem"],
      "formulas": [
        { "label": "Conditional Probability", "expr": "P(A|B) = P(A ∩ B) / P(B)" }
      ],
      "bodyHtml": "<h2>...</h2><p>...</p>",
      "excerpt": "Complete notes, worked examples, and formula sheet..."
    }
  ],
  "flashcardDecks": [
    {
      "id": "chem-imf-deck",
      "grade": "G11",
      "subject": "general-chemistry",
      "subjectName": "General Chemistry",
      "title": "Intermolecular Forces & Properties",
      "cards": [
        { "id": "imf-1", "front": "Strongest IMF among neutral molecules?", "back": "Hydrogen bonding (N, O, F)." }
      ]
    }
  ]
}
```

## 4. `data/search-index.json`
Compact array for instant client-side `Ctrl+K` search:
`[{ "id", "type": "reviewer|deck|announcement|event|guidebook", "grade": "G11|all", "subject", "title", "tags": [], "excerpt", "route": "#/library/G11/finite-math-bayes" }]`

## 5. Client Storage Keys
- **IndexedDB (`tagsci_student_hub`, store `shards`):** keys `manifest`, `sslg`, `searchIndex`, `grade:G7`..`grade:G12`.
- **`localStorage`:**
  - `tsh_grade` (e.g. `"G11"`)
  - `tsh_theme` (`"light"` | `"dark"`)
  - `tsh_bookmarks` (JSON array of item IDs)
  - `tsh_completed_events` (JSON array of calendar IDs)
  - `tsh_srs_progress` (JSON map `{ [cardId]: { reps, interval, ease, dueAt } }`)
