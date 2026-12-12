---
applyTo: "outputs/**,web/scripts/sync-notes.mjs,web/src/components/mdx/**"
---

# Bhakti Shastri Notes — Generation & Formatting Rules

This file is the canonical reference for producing and editing lecture notes under `outputs/`.
It captures conventions established while building the Day 29–31 (BG 3.1–3.13) notes and the
Fumadocs site in `web/`. Read this before generating, restructuring, or reformatting any note.

## Do not use Gemini to write notes

**Notes are written by hand. The Gemini note-generation pass is retired and must not be used.**

- Do not run `uv run bs-notes <url>` for note generation, and do not call `app/gemini_notes.py`
  (or any other model-generated drafting step) to produce commentary. Only the transcript
  extraction half of the pipeline (`app/transcript.py`) is still used, to pull captions and lay
  out the lecture folder.
- Every lecture folder's `metadata.json` must record
  `"notes_generator": "manual-transcript-grounded-notes-plus-vedabase-verse-verification-no-gemini"`
  and a `grounding_rule` stating that commentary was written manually from the extracted
  captions without Gemini.
- The grounding contract itself is unchanged and still binding: never reconstruct, complete, or
  "correct" a Sanskrit verse from memory, and never introduce claims the transcript does not
  support. Writing the notes by hand tightens that contract; it does not relax it.

## Two separate passes — do not conflate them

1. **Transcript-grounded draft** (manual). Read the extracted transcript
   (`transcripts/<slug>-notes-source.md`, which carries the two-minute timestamp headers) end to
   end and write the commentary yourself, using only what the transcript actually says. Anything
   the captions garble goes to the repository-only `Transcript Verification Flags` section rather
   than being repaired from memory.
2. **Verse-verification & restructuring pass** (this document). A deliberate, separate step —
   performed only with live access to vedabase.io — that (a) adds a verified scripture reference
   for each shloka and (b) restructures the draft into the template below. Never invent verse
   text here either — always fetch it.

## Required note structure ("Day 31" template)

Every `outputs/**/notes/*.md` file should follow this section order:

````
# Day N | BG X.X – X.X | Karma-yoga | Bhakti Shastri Course

> **Source note:** <one consolidated disclaimer — see below>

---

## Class Snapshot & One-Line Argument Map

---

## Continuity & Recap from Preceding Class [...]

---

## Shloka-Wise Notes & Analytical Commentary

### Bhagavad-gita X.X [start – end]

<!-- verse:X.X -->

**Context.** ...

**Key Terms Explained by the Teacher**
- ...

#### <Reasoning sub-topic> [timestamps]
<one short paragraph>

<Callout type="idea" title="Takeaway">
... [timestamps]
</Callout>

---
(repeat per verse)

## Cross-Shloka Conceptual Progression (BG X.X – X.X)
```ascii arrow chain — auto-converted to a Mermaid flowchart by sync-notes.mjs```

### Comparative Summary Table
| Verse | Primary Theme | Core Sanskrit Terms Explained | Central Mechanism / Principle | Practical Imperative |

## Audience Q&A & Clarifications

## Last-Page Revision Sheet
### High-Yield Facts & Terminological Anchors
### Core Analogies & Metaphors

## Transcript Verification Flags
````

Notes on this template:

- Title uses an en dash (`–`) and `Karma-yoga` (one hyphenated word), matching
  `metadata.json`'s `title` field (which is what the sidebar/page title actually renders —
  see `extractDayNumber` / `loadMetadata` in `web/scripts/sync-notes.mjs`).
- The `> **Source note:**` blockquote is the **only** disclaimer in the file. State once that
  commentary is transcript-only and that verse text is separately verified against vedabase.io —
  do not repeat a disclaimer per verse.
- Each verse gets exactly one `<Callout type="idea" title="Takeaway">`. Do not box every
  paragraph in a callout.
- `Transcript Verification Flags` is repository-only editorial material. Keep the section in
  `outputs/**/notes/*.md`, but exclude it from generated website notes, navigation, and search
  content in `sync-notes.mjs`. Do not publish it as a callout or a collapsible section.
- Summarize the speaker's teachings, examples, and anecdotes respectfully and faithfully.
  Do not independently fact-check the speaker's statements unless explicitly requested, or add
  audience-facing caveats such as "unsourced claim", "not independently verified", or
  "not authenticated historical details". Ordinary attribution ("the teacher explains") is
  sufficient; do not frame the notes as an evaluation of the speaker's credibility.
- Keep transcription and editorial concerns in the repository-only flags section, not in
  audience-facing commentary. Do not invent missing details or silently repair uncertain
  captions. This does not relax the separate strict verification of exact scripture below.
- Use `####` sub-headings for each reasoning sub-topic instead of bold lead-ins buried inside one
  long bullet (e.g. prefer `#### Four levels of practitioners` + a bullet list over a single
  paragraph starting "Level 1 — ... Level 2 — ...").

## Layered lecture template (current standard)

The "Day 31" template above is **legacy**. New notes, and every note being restructured, use the
layered template: a bird's-eye "At a Glance" box, numbered time-ranged sections that fold by
reading mode (Quick / Study / Full), content cards, and a revision block. The reference
implementation is `outputs/bhagavad-gita/chapter-03/day-29-bg-3.1-3.4/notes/` (English and
Hindi); compare with `git show HEAD:<path>` (until the conversion is committed) to see the legacy version it was restructured from.
`sync-notes.mjs` switches a note to the layered page whenever it contains
`<!-- lecture-timeline -->`, so notes can be converted one lecture at a time.

````
# Day N | BG X.X – X.X | Karma-yoga | Bhakti Shastri Course

> **Source note:** <unchanged disclaimer>

## At a Glance                      (Hindi: ## एक नज़र में)

**Five things to remember from this class**

1. **Bold one-line teaching.** One or two sentences `mm:ss – mm:ss`.
   (4–6 items; each is a takeaway of the whole class, not a section title)

<!-- lecture-timeline -->

**One-Line Argument Map:** step one (3.1) -> step two (3.2) -> … -> conclusion

---

## 1. Short descriptive title [mm:ss – mm:ss]

<!-- verse:X.Y -->                  (verse sections only: marker directly under the heading)

<InShort>

One or two sentences: what this section says.

</InShort>

<Takeaway>

The single thing to remember from this section (one per section).

</Takeaway>

**Key terms explained by the teacher** `mm:ss – mm:ss`

- **_Term_** — meaning `mm:ss`.

- **Bold keyword** — point `mm:ss`.

<Analogy title="Short title" meaning="What it teaches, one line" time="mm:ss">

Body.

</Analogy>

<Story title="…" time="mm:ss">…</Story>   <Practice title="…" time="mm:ss">…</Practice>
<Quote by="Who / where" time="mm:ss">…</Quote>
<Deep label="What is inside">…</Deep>     (supporting detail, shown only in Full mode)

---

## N. Questions and practical advice [mm:ss – mm:ss]   (Q&A is a numbered section too)

<InShort>…</InShort>  <Takeaway>…</Takeaway>

<QA q="The question?" time="mm:ss">

Answer (prose or bullets).

</QA>

---

## Revision                         (Hindi: ## पुनरावृत्ति)

### Test yourself                   (Hindi: ### स्वयं को जाँचें)

<Recall q="Question?">

Answer.

</Recall>

### Verse by verse                  (Hindi: ### श्लोक-दर-श्लोक; verse lectures only)

| Verse | Primary theme | Terms explained | Principle | Practical imperative |

### Analogy cards                   (Hindi: ### दृष्टांत कार्ड)

<!-- analogy-deck -->

---

## Transcript Verification Flags
````

Rules for the layered template:

- **Restructure, never re-source.** When converting an existing note, every teaching, example,
  term, quote and Q&A point must survive — moved into a section, a card, a `<Deep>` block or the
  revision block — and nothing may be added that the existing note does not say. The ASCII
  "Cross-Shloka Conceptual Progression" and the "High-Yield Facts" list are dropped because the
  argument steps, timeline and `<Recall>` cards replace them; turn each high-yield fact into a
  `<Recall>` card.
- **Sections** are numbered from 1 with a `[mm:ss – mm:ss]` range, in time order (start times
  never decrease); they become the timeline. The recap, each verse (or verse group), any long
  discussion, and the Q&A are each one section. Sections usually number 5–9.
- **Every section** has exactly one `<InShort>` then one `<Takeaway>`, before anything else
  (only the verse marker may precede them). Everything after `</Takeaway>` folds in Quick mode.
- **Timestamps** are inline code: `` `mm:ss` `` or `` `mm:ss – mm:ss` `` (en dash) — they become
  clickable video links. Use only timestamps already in the note; do not invent finer ones.
  Card `time="mm:ss"` props must also come from the note.
- **Lists over paragraphs.** Bullets start with a bold keyword (`- **Keyword** — point`). Prefer
  `**Bold label**` lines to `####` headings inside sections.
- **Cards.** Each analogy/example the teacher uses is an `<Analogy>` with a `meaning` (it feeds
  the revision deck); narratives are `<Story>`; concrete advice is `<Practice>`; memorable lines
  are `<Quote>`. Long secondary detail goes in `<Deep label="…">`.
- **MDX safety.** Component tags sit alone on their own line at column 0, with a blank line after
  the opening tag and before the closing tag. Attribute values use double quotes and must not
  contain `"` — use ‘’ or rephrase. No `<Callout>` in layered notes.
- **Sanskrit** in italics (`_jñāna-yoga_`, `_ज्ञान-योग_`), never inline code; English notes use IAST
  with diacritics.
- **Hindi parity.** The Hindi note mirrors the English one: same numbered sections with
  byte-identical headings' time ranges, same verse markers, same cards in the same order, with
  Hindi titles, labels and `<Deep>`/`<Recall>`/`<QA>` text. Its content comes from the existing
  Hindi note (which may carry details the English one lacks — keep them). Marker strings stay
  English: `> **Source note:**`, `**One-Line Argument Map:**`, `<!-- lecture-timeline -->`,
  `<!-- analogy-deck -->`, `## Transcript Verification Flags`.
- **`metadata.json`** gains `short_title` / `short_title_hi` (`BG X.X – X.Y · Hook question or
  theme`, used as the page title) and `gist` / `gist_hi` (one sentence, used as the page
  description). Leave all other fields untouched.
- **Check** every converted lecture with
  `uv run python scripts/check_layered_note.py outputs/<…>/<lecture-dir>` until it reports `ok`.

## Verse sourcing protocol (strict)

- Every shloka reference **must be fetched and verified directly from**
  `https://vedabase.io/en/library/bg/<chapter>/<verse>/` at the time of writing. Never
  reconstruct Sanskrit, transliteration, word-for-word meanings, or the translation from memory,
  and never trust a previously-generated note's verse block as authoritative without
  re-checking it — verify verse-by-verse.
- Store each verified verse **once**, in `outputs/shared/verses/bg-<chapter>-<verse two-digit>.md`
  (e.g. `bg-3-07.md`), as a single self-closing component:

  ```mdx
  <Shloka
    number="3.7"
    href="https://vedabase.io/en/library/bg/3/7/"
    sanskrit={["...", "..."]}
    transliteration={["...", "..."]}
    synonyms={[["term", "meaning"], ...]}
    translation="..."
  />
  ```

  Preserve vedabase's exact line breaks, diacritics, word order, and speaker labels (e.g.
  `arjuna uvāca`) in each field. If any field can't be verified, leave the verse flagged as
  pending rather than filling it in.

- Reference the shared file from the lecture note with a placeholder comment —
  `<!-- verse:3.7 -->` — never inline the Sanskrit/translation text directly in a lecture note.
  `web/scripts/sync-notes.mjs` (`injectVerses` / `loadVerseBlock`) substitutes the shared block at
  sync time, so scripture text is stored exactly once even when a verse spans two lectures
  (e.g. BG 3.8 is covered at the end of Day 30 and the start of Day 31 — both notes reference
  the same `bg-3-08.md`, never a duplicate copy).

## Formatting rules

- **Lists over paragraphs:** whenever a passage names two or more parallel items (levels,
  senses, steps, examples, equivalences — "Level 1 — ...", "Eyes — ...", "the sacrificial fire is
  ..."), write it as a bullet or numbered list. Never flatten enumerable items into one prose
  paragraph.
- **Sanskrit/Hindi vocabulary in commentary** should be italic (`_term_`), not inline code
  (`` `term` ``) — inline code renders as a colored "chip" in the web UI
  (`web/src/app/globals.css`, `.prose :not(pre) > code`), which is meant for real code, not
  scripture vocabulary.
- **Timestamps** are unobtrusive anchors — `` `mm:ss` `` or `[mm:ss – mm:ss]` — placed near the
  claim or heading they support. Never invent a narrower timestamp than the transcript/prior
  note actually supports.
- Preserve `[exact Sanskrit omitted: auto-captions uncertain]`-style concerns from the transcript
  in the repository-only `Transcript Verification Flags` section, with their timestamps.
  In public commentary, retain the grounded explanation in plain language without these markers;
  never fill missing Sanskrit from memory or leave broken sentences or empty table cells.

## File & directory conventions

```
outputs/
├── <book>/                       # bhagavad-gita (one folder per course book)
│   └── chapter-NN/               # chapter-03 (zero-padded chapter number)
│       └── day-N-bg-X.X-X.X/     # day-31-bg-3.8-3.13 — one folder per class
│           ├── metadata.json     # video_url, video_id, title ("Day N | BG X.X - X.X | Karma - yoga | ..."),
│           │                     # duration, caption_language, line_count, notes_generator,
│           │                     # grounding_rule, plus transcript/notes paths relative to this folder;
│           │                     # title_hi / notes_path_hi / hindi_notes_rule when a Hindi note exists
│           ├── transcripts/      # <lecture-slug>-clean-transcript.txt, <lecture-slug>-notes-source.md
│           ├── notes/            # <lecture-slug>-notes.md  <- the file this document governs
│           │                     # <lecture-slug>-notes.hi.md  <- optional Hindi edition
│           └── work/             # raw caption files (<lecture-slug>.<lang>.vtt)
└── shared/
    └── verses/                   # bg-<chapter>-<verse>.md, one canonical `<Shloka>` per verse
```

Every file inside a lecture folder is named after that folder's slug — never the YouTube video
id (the id lives in `metadata.json`). The slug also becomes the published page URL
(`day-31-bg-3.8-3.13-notes.md` → `/docs/day-31-bg-3-8-3-13`), so renaming a lecture folder
changes a live URL. `app/transcript.py` (`lecture_location`) derives the slug and folder from the
video title, so caption extraction writes straight into this layout; titles that don't match the
`Day N | BG X.X - X.X` shape fall back to `outputs/unsorted/<video-id>/`. `metadata.json` and the
`notes/` file are written by hand as part of the manual pass.

`metadata.json`'s `title` (not the note's own `#` heading) is what actually renders as the page
title and drives sidebar day-ordering (`extractDayNumber` in `web/scripts/sync-notes.mjs`) —
keep it in the `Day N | BG X.X - X.X | Karma - yoga | Bhakti Shastri Course` shape.

## Web rendering pipeline — things not to break

- `web/content/docs/` is **generated** by `npm run sync-notes` (also runs via `predev`/`prebuild`)
  from `outputs/**/notes/*.md`. Never hand-edit files under `content/docs/`.
- Lecture pages are written to the **content root** (`content/docs/<slug>.mdx` → `/docs/<slug>`),
  never inside a language or chapter folder. The sidebar reaches them through `[label](url)`
  link entries in the generated `meta.json` (`lectureLink` in `sync-notes.mjs`), which is what
  keeps lecture URLs stable while still listing every day in the sidebar. Only the generated
  _navigation_ pages live under `/docs/en/...` and `/docs/hi/...`.
- Available MDX components (registered in `web/src/components/mdx.tsx`): `Shloka`, `Callout`
  (+ `CalloutTitle`/`CalloutDescription`), `Mermaid`, `Cards`/`Card`, `LectureMeta`,
  `BookGrid`/`BookCard`/`BookCover`, and standard Fumadocs defaults. Don't invent a new
  component name in a note without registering it there first.
- ASCII `│ / ▼` arrow-chain code fences and the Class-Snapshot "Argument Map" line are
  auto-converted to Mermaid flowcharts by `convertAsciiArrowDiagrams` /
  `injectArgumentMapFlowchart` in `sync-notes.mjs` — keep that shape when writing a
  Cross-Shloka Conceptual Progression block. The generator keeps each node's **full wording**
  (verbose — timestamps and markdown are stripped from the box text, but sentences are never
  truncated or cut with an ellipsis), so the diagram alone is a complete reading of the argument.
  Only the Mermaid flowchart is emitted — don't hand-write a "How to read this" caption or a
  numbered restatement of the boxes below it; that text is redundant.
  - **Single-chain diagrams:** author each arrow-chain node as `BG X.X: <one clear sentence>` —
    the leading `BG X.X:` becomes the node/list label, the rest becomes the node body.
  - **Contrasting/multi-line arguments** (One-Line Argument Map with a `|`-separated second
    track) render as side-by-side Mermaid subgraphs, one column per track. Prefix each track with
    `Speaker or viewpoint: clause -> clause` (e.g. `Arjuna's assumption: knowledge -> stop
acting`) — the part before the first `:` becomes the column header, so pick a phrase that
    names _whose_ reasoning or _which_ position the column represents.
  - **Avoid ambiguous phrasing in the Argument Map line itself** — it is copied verbatim into
    both the flowchart nodes and the explanation list, so a vague clause (e.g. "knowledge-informed,
    unattached action") will confuse the reader in both places. Prefer explicit contrastive
    wording (e.g. "knowledge-guided action, without attachment to results") that stands on its own
    without the surrounding paragraph for context.
- **Hand-authored Mermaid diagrams for hierarchy/pull relationships.** Whenever the teacher
  describes a fixed, named hierarchy of levels/faculties together with a directional
  relationship running through it — e.g. "X is above Y is above Z," an intended direction one
  way (an ideal ascent, a chain of command, a cause propagating forward) versus an actual or
  corrupting influence running the other way, and/or a specific boundary or intervention placed
  at one link only — write a hand-authored ` ```mermaid ` fenced block for it directly in the
  relevant `####` sub-topic (in addition to the prose bullets, not instead of them). This is
  distinct from the ASCII arrow-chain auto-conversion above: author the Mermaid syntax yourself,
  since these diagrams have branching/labeled edges the auto-converter can't produce. Reference
  shape (see `day-37-bg-3.41-3.43-notes.md`, "The diagram: why the downward pull happens"):
  - `flowchart TD` with one node per level, in the hierarchy's stated top-to-bottom (or
    first-to-last) order; use `<br/>` inside a node label for a short qualifier on a second line
    (e.g. `"Intelligence<br/>lust has entered — BG 3.40"`).
  - Solid arrows (`-->`) for the primary/intended direction through the hierarchy; label the
    specific link where a boundary or intervention is introduced (e.g.
    `Senses -->|"boundary set here — BG 3.41"| Objects`) rather than adding a separate node for it.
  - Dashed arrows (`-.->`) for a reversal, corruption, or opposing force running counter to the
    primary direction; leave these unlabeled if the solid arrows already carry the relationship's
    name, so the label sits beside the arrow it actually describes instead of floating between
    two arrows.
  - Keep node text short and literal (level names plus a brief qualifier); put the full
    explanation in the surrounding bullets, not in the diagram.
- After editing anything under `outputs/`, run `npm run sync-notes`, then `npm run build` and
  `npm run lint` from `web/` before considering the change done.

## Hindi notes (`*-notes.hi.md`)

The lectures are **delivered in Hindi** — `metadata.json`'s `caption_language` is a
`*.hi-orig.vtt` file — so a Hindi note is written by hand from the same original transcript,
using the English note only as the structural template. It is **not** a translation of the
English note, and it must not introduce any claim the English note does not also make.

- **File & slug.** `notes/<lecture-slug>-notes.hi.md` next to the English note. Its page slug is
  the English slug plus `-hi` (`/docs/day-36-bg-3-36-3-40-hi`). Keep folder and file names ASCII:
  `slugify` strips non-ASCII, so a Devanagari filename would slugify to an empty string.
- **`metadata.json`.** Add `title_hi` (same `Day N | BG X.X - X.X | ... ` shape, in Hindi),
  `notes_path_hi`, and a `hindi_notes_rule` recording that the note is transcript-grounded rather
  than translated. Leave every existing field untouched.
- **Structure parity.** Same section order, same `####` sub-topics, same one
  `<Callout type="idea" title="सार">` per verse, same `<!-- verse:X.X -->` markers in the same
  positions, and **byte-identical timestamps** — they index the same audio.
- **Verses.** vedabase.io has no Hindi Bhagavad-gītā (`/hi/library/bg/` returns 404), so Hindi
  verse markers resolve to the same English-verified `<Shloka>` blocks. Never fabricate a Hindi
  translation, transliteration, or word-for-word gloss; say so in the note's source disclaimer.
- **Vocabulary.** Devanagari in italics (`_कर्म-योग_`), never inline code. Give the English/IAST
  form in parentheses on first use in a section, then the Devanagari alone. The teacher
  code-switches heavily in speech; the written note should not.
- **Three marker strings stay literally English**, even inside a Hindi file, because
  `sync-notes.mjs` matches them verbatim:
  - `## Transcript Verification Flags` — translating it leaks repository-only editorial
    material onto the published page.
  - `> **Source note:**` — otherwise the disclaimer renders as a visible blockquote.
  - `**One-Line Argument Map:**` and the `BG X.X:` node prefixes — translate the clauses (they
    become Mermaid node text), keep the label and prefixes.
- **Navigation.** `content/docs/en/` and `content/docs/hi/` each carry `"root": "language"` in
  `meta.json`, which Fumadocs renders as the sidebar's language tabs. Two non-obvious rules:
  a folder with `root` set does **not** adopt its `index.mdx` automatically, and `pagesIndex`
  hides the index from `children` so the tab switcher disappears on that folder's own landing
  page — so `"index"` must be listed in `pages`.
- **Hindi chapter titles** live in `BG_CHAPTERS_HI` in `sync-notes.mjs` and are deliberately
  partial: a chapter appears in the Hindi tree only once it has a Hindi note, and its title must
  come from that note rather than being invented. Add an entry as each chapter is translated.

## Exam Q&A sets (`outputs/exam-prep/`)

Assessment questions with exam-ready answers are published as an **Exam Preparation** section
in both language tabs (`/docs/en/exam-prep`, `/docs/hi/exam-prep`).

- **Layout.** `outputs/exam-prep/<unit>/metadata.json` (`title`, `title_hi`, source booklet,
  `grounding_rule`) and `outputs/exam-prep/<unit>/qa/<name>-qa.md` (+ optional `.hi.md`). The
  folder is `qa/`, not `notes/`, so these pages are never treated as lectures. Page slug:
  `exam-prep-<unit>-<name>` (`-hi` for Hindi); the file's `#` heading is the page title.
  `syncExamPrep` / `writeExamPrepIndex` in `web/scripts/sync-notes.mjs` generate the pages and
  sidebar.
- **Source order (strict).** Answer from the lecture notes first; only where they do not cover
  the point, use the verse's word-for-word, translation or purport **fetched live from
  vedabase.io** and cite it. Never answer from memory or add claims beyond these sources.
  Record any gap or reconciliation in the repository-only `## Transcript Verification Flags`
  section (stripped on sync).
- **Components.** Wrap a page's questions in `<ExamQuestions>` and each in
  `<ExamQuestion n="1" refs="BG 1.1" question="… _term_ …">` (underscores in `question` render
  as italics; avoid double quotes inside it). End each answer with a `**Source:**` line
  (vedabase.io link + lecture link with timestamp) and an `<ExamVerse label="Show verse — BG X.Y">`
  holding `<!-- verse:X.Y -->` markers. Hindi files pass `expandLabel` / `collapseLabel`, keep
  the question text as printed in the booklet, link the `-hi` lecture pages, and add no claim
  the English answer does not make.
- **Answer style.** "List" questions → numbered list with exactly the number asked; "meaning"
  questions → bold meaning first, then the word-for-word glosses; "why/what" → 2–4 bullets.
  Analogy sets (`outputs/exam-prep/unit-1-analogies/`) use the analogy text as the question and
  answer with **Context** → **Explanation (purport)** → **Application to Arjuna** → **General
  application (class)**. Each unit folder becomes its own heading on the index and a separator
  in the sidebar.

## HG Chaitanya Charan Das section (`outputs/chaitanya-charan-das/`)

A separate, **private**, English-only section holding HG Chaitanya Charan Das's complete Bhakti
Shastri series (YouTube "Bhakti Shastri (001)"–"(162)"): Śrī Īśopaniṣad (001–022), The Nectar of
Instruction (023–041), Bhagavad-gītā (042–149) and The Nectar of Devotion (150–162). It differs
from the main course notes in these ways — everything else in this document still applies:

- **Layout & naming.** `outputs/chaitanya-charan-das/<book>/...`, one folder per lecture named
  `bs-NNN-...` after the series session number:
  - `bhagavad-gita/{introduction|chapter-NN}/bs-NNN-bg-X.X-Y.Y/` (`bs-042-introduction` for the intro);
  - `isopanishad/bs-NNN-iso-{introduction|invocation|mantra-NN[-part-N]}/`;
  - `nectar-of-instruction/bs-NNN-noi-{preface-overview|text-NN[-part-N]}/`;
  - `nectar-of-devotion/bs-NNN-nod-{preface-introduction|introduction-chapter-01|chapter-NN|chapters-NN-NN}/`.

  `metadata.json` `title` is `BS NNN | <unit> | Bhakti Shastri | HG Chaitanya Charan Das`, where
  `<unit>` is `BG X.X - Y.Y`, `BG Introduction`, `Śrī Īśopaniṣad Mantra N (Part N)`,
  `Nectar of Instruction Text N`, `Nectar of Devotion Chapters N & M`, etc.; the original YouTube
  title is kept in `youtube_title`. The folder is skipped by the main course scan, and
  `syncChaitanyaCharanDas` in `web/scripts/sync-notes.mjs` publishes each note at
  `/docs/chaitanya-charan-das-<slug>` with navigation under `/docs/en/chaitanya-charan-das/<book>/`
  (the Gītā further split into Introduction + one folder per chapter).
- **Private.** `web/src/lib/private.ts` and the private-link CSS in `globals.css` cover the
  `chaitanya-charan-das` prefix, so pages need the admin passphrase and are excluded from search.
- **No scripture text.** Do not fetch or store Sanskrit, transliteration, word-for-word meanings,
  translations or purports, and do not create `outputs/shared/verses/` files for this section. Mark
  each verse/text/chapter with a vedabase marker; sync replaces it with `<VedabaseVerse>`, which
  embeds only the live vedabase.io page. Never use `<!-- verse:X.Y -->` here.
  - Gītā verse: `<!-- vedabase:2.13 -->`
  - Īśopaniṣad: `<!-- vedabase:iso/invocation -->`, `<!-- vedabase:iso/N -->`
  - Nectar of Instruction: `<!-- vedabase:noi/preface -->`, `<!-- vedabase:noi/N -->`
  - Nectar of Devotion: `<!-- vedabase:nod/preface -->`, `<!-- vedabase:nod/introduction -->`, `<!-- vedabase:nod/N -->` (chapter)
- **No Hindi edition.** Write only `*-notes.md`; no `title_hi`/`notes_path_hi`.
- **Captions.** The lectures are in English. Some videos are tagged Hindi by YouTube, so their only
  original track (`*.hi-orig.vtt`) renders the English speech phonetically in Devanagari; read it as
  English, and record its quirks in `Transcript Verification Flags`.
- **Template.** Gītā lectures use the "Day 31" template with `BS NNN` in place of `Day N`.
  Īśopaniṣad, NOI and NOD lectures usually cover one mantra/text (often over several "Part"
  lectures) or one or two chapters, so they use topic-wise `###` sections under
  `## Mantra-Wise` / `## Text-Wise` / `## Chapter-Wise Notes & Analytical Commentary`, with each
  unit's marker placed once under the section where its discussion starts, one Takeaway per `###`
  section, and `## Conceptual Progression (...)` in place of the Cross-Shloka heading. The intro
  lecture `bs-042-introduction-notes.md` is the reference note for the topic-wise shape.

## Checklist for a new lecture

1. Extract the transcript only — no Gemini note generation. Read
   `transcripts/<slug>-notes-source.md` in full before writing anything.
2. Write `metadata.json` by hand: `video_url`, `video_id`, `title` in the
   `Day N | BG X.X - X.X | ...` shape, `speaker`, `duration` (from the last caption cue),
   `caption_language`, `line_count`, the three relative paths, and the no-Gemini
   `notes_generator` / `grounding_rule` values described above.
3. Write the note manually in the template above (Class Snapshot → Continuity →
   Shloka-Wise Notes → Cross-Shloka Progression + table → Q&A → Revision Sheet →
   Verification Flags).
4. For each shloka: fetch and verify it from vedabase.io, add/reuse its
   `outputs/shared/verses/bg-<chapter>-<verse>.md`, and reference it via `<!-- verse:X.X -->`.
   Reuse the shared file for any verse already covered by a prior lecture.
5. Apply the formatting rules above (lists over paragraphs, italics for vocabulary, one
   Takeaway callout per verse).
6. From `web/`: `npm run sync-notes && npm run build && npm run lint`; fix anything that breaks.
