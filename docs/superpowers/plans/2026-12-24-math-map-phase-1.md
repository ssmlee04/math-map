# Math Map Phase 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Take 19 pages, from the starting points for ℝ up to the monotone convergence theorem, through the whole pipeline (Lean proof, export, prose, local preview site), and record what each page cost, so the owner can decide how to continue.

**Architecture:** A Lean 4 library (`lean/`) holds one declaration per page, tagged `@[page <kind>]`. A Lean executable walks the compiled environment and writes `data/graph.json` with each page's statement, source and extracted dependencies. A Next.js site (`site/`) joins that JSON with Markdown prose files (`content/`) and renders every page ahead of time.

**Tech Stack:** Lean 4 + mathlib (via elan/Lake); Node 25, pnpm; Next.js (App Router, static generation), TypeScript, vitest; remark + remark-math + rehype-katex; gray-matter for prose headers.

**Spec:** `docs/superpowers/specs/2026-12-24-math-map-design.md`

**Scope:** Phase 1 of the spec's two phases. Ends at the hard stop. Not in this plan: goal views, marking pages known, the map diagram, the prose/Lean link check, the mathlib fallback, GitHub, Vercel. Those are planned after the owner's decision.

## Global Constraints

- All page declarations live in the Lean namespace `MathMap`, flat (no sub-namespaces), except test fixtures under `MathMap.Fixture`.
- One Lean declaration per page. Kinds: `definition`, `lemma`, `theorem`, `start`.
- No `sorry` anywhere. Export must fail if any page depends on `sorryAx`.
- Definitions are our own elementary ones (ε–N convergence and so on), never mathlib's general ones (`Filter.Tendsto`, `IsLUB`, `Monotone`, `BddAbove`).
- A non-`start` proof may use: field and order arithmetic of ℝ, `|·|` and its unfolding (`abs_of_nonneg`, `abs_of_neg`, `abs_nonneg`, `le_abs_self`, `neg_abs_le`), ℕ arithmetic, basic `Set` membership, routine automation (`simp`, `linarith`, `nlinarith`, `ring`, `positivity`, `omega`, `norm_num`, `field_simp`), and earlier `MathMap` pages cited by name. It must not use the mathlib version of the statement being proved, nor anything about limits, suprema, compactness or topology from mathlib.
- `start` pages are the only ones allowed to cite those mathlib results; they wrap them.
- Lean proofs follow the prose proof step by step; prefer `have`/`obtain` steps mirroring the prose over one-line automation.
- Every prose file is drafted with `approved: false`. Only the owner approves.
- Unapproved pages never appear in a production build.
- Prose: LaTeX math, every step justified, each use of an earlier result written as a link at the point of use. Written for someone with advanced calculus, no Lean knowledge assumed.
- Lean and mathlib versions: pin whatever `lake init … math` selects on the day; record both in `lean/README.md`. Verify Lake and Next.js commands against current docs before running them (Next.js: `node_modules/next/dist/docs/`).
- Commit after each task with the trailer `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`. No pushing; there is no remote.

## Review Focus

1. A prose file names a Lean declaration that does not exist (typo, rename): the site build fails and names the file. → Task 4.
2. Lean sources changed but `data/graph.json` was not re-exported: the site build fails saying the export is stale, instead of silently showing old proofs. → Tasks 2 and 4.
3. An approved page depends on an unapproved one: the production build fails and names both. → Task 4.
4. Prose contains LaTeX that KaTeX cannot parse, or a `page:` link to a page that does not exist: the build fails and names the file, never renders red error text. → Task 5.
5. A proof reaches a page only through a non-page helper lemma: the page still appears as a dependency. → Task 2.

## File Structure

```
lean/
  lakefile.toml, lean-toolchain, README.md
  MathMap.lean              imports every page module
  MathMap/Page.lean         the @[page] attribute and its storage
  MathMap/Deps.lean         dependency extraction (pure, testable in Lean)
  MathMap/Export.lean       JSON assembly
  Main.lean                 `lake exe export <out.json>`
  MathMap/Fixture.lean      tiny fake pages + assertions on Deps
  MathMap/Start.lean        starting points
  MathMap/Bounds.lean       upper bounds, supremum
  MathMap/Abs.lean          absolute value lemmas
  MathMap/Seq.lean          sequences, convergence
  MathMap/Monotone.lean     increasing sequences, monotone convergence
scripts/export.mjs          runs the Lean export, stamps sourceHash
data/graph.json             committed export
content/<slug>.md           one prose file per page
site/
  lib/types.ts, lib/hash.ts, lib/load.ts, lib/build-pages.ts, lib/render.ts
  lib/*.test.ts
  app/page.tsx              home: pages grouped by area
  app/p/[slug]/page.tsx     a page
docs/phase1-cost.md         per-page cost log
```

## The 19 pages

Names are Lean names inside `MathMap`. Slug is the prose filename.

| # | Lean name | Kind | Slug | Statement |
|---|---|---|---|---|
| 1 | `real_ordered_field` | start | `real-numbers` | ℝ is a linearly ordered field (whatever form the pinned mathlib offers as a single statement) |
| 2 | `IsUpperBound (S : Set ℝ) (b : ℝ) : Prop` | definition | `upper-bound` | `∀ x ∈ S, x ≤ b` |
| 3 | `IsSup (S : Set ℝ) (s : ℝ) : Prop` | definition | `supremum` | `IsUpperBound S s ∧ ∀ b, IsUpperBound S b → s ≤ b` |
| 4 | `lub_property` | start | `least-upper-bound-property` | `S.Nonempty → (∃ b, IsUpperBound S b) → ∃ s, IsSup S s` |
| 5 | `sup_unique` | lemma | `supremum-is-unique` | `IsSup S s → IsSup S t → s = t` |
| 6 | `sup_approx` | lemma | `approximating-the-supremum` | `IsSup S s → ∀ ε > 0, ∃ x ∈ S, s - ε < x` |
| 7 | `archimedean` | start | `archimedean-property` | `∀ x : ℝ, ∃ n : ℕ, x < n` |
| 8 | `abs_lt_iff` | lemma | `absolute-value-bound` | `|x| < e ↔ -e < x ∧ x < e` |
| 9 | `abs_triangle` | theorem | `triangle-inequality` | `|a + b| ≤ |a| + |b|` |
| 10 | `ConvergesTo (a : ℕ → ℝ) (L : ℝ) : Prop` | definition | `limit-of-a-sequence` | `∀ ε > 0, ∃ N, ∀ n ≥ N, |a n - L| < ε` |
| 11 | `Converges (a : ℕ → ℝ) : Prop` | definition | `convergent-sequence` | `∃ L, ConvergesTo a L` |
| 12 | `limit_unique` | theorem | `limits-are-unique` | `ConvergesTo a L → ConvergesTo a M → L = M` |
| 13 | `inv_nat_converges` | lemma | `one-over-n-tends-to-zero` | `ConvergesTo (fun n => 1 / ((n : ℝ) + 1)) 0` |
| 14 | `SeqBounded (a : ℕ → ℝ) : Prop` | definition | `bounded-sequence` | `∃ M, ∀ n, |a n| ≤ M` |
| 15 | `convergent_bounded` | theorem | `convergent-sequences-are-bounded` | `Converges a → SeqBounded a` |
| 16 | `Increasing (a : ℕ → ℝ) : Prop` | definition | `increasing-sequence` | `∀ n, a n ≤ a (n + 1)` |
| 17 | `increasing_le` | lemma | `increasing-sequences-preserve-order` | `Increasing a → m ≤ n → a m ≤ a n` |
| 18 | `BoundedAboveSeq (a : ℕ → ℝ) : Prop` | definition | `sequence-bounded-above` | `∃ M, ∀ n, a n ≤ M` |
| 19 | `monotone_convergence` | theorem | `monotone-convergence-theorem` | `Increasing a → BoundedAboveSeq a → Converges a` |

Expected dependencies (used as test assertions): 5 → `IsSup`, `IsUpperBound`; 6 → `IsSup`, `IsUpperBound`; 12 → `ConvergesTo`, `abs_triangle`, `abs_lt_iff` (either abs lemma may turn out unused; adjust the assertion to what the prose proof actually uses, and keep prose and Lean the same); 13 → `ConvergesTo`, `archimedean`; 19 → `Increasing`, `BoundedAboveSeq`, `Converges`, `ConvergesTo`, `lub_property`, `sup_approx`, `increasing_le`.

Areas: pages 1–7 "Real numbers", 8–9 "Absolute value", 10–19 "Sequences".

---

### Task 1: Lean project and the `@[page]` attribute

**Files:**
- Create: `lean/` (Lake project), `lean/MathMap/Page.lean`, `lean/MathMap/Fixture.lean`, `lean/MathMap.lean`, `lean/README.md`, `.gitignore`

**Interfaces:**
- Produces: attribute syntax `@[page definition]`, `@[page lemma]`, `@[page theorem]`, `@[page start]`; `inductive MathMap.PageKind | definition | lemma | theorem | start`; `MathMap.getPages (env : Lean.Environment) : Array (Lean.Name × MathMap.PageKind)` returning every tagged declaration from all imported modules and the current one.

- [ ] **Step 1: Install Lean.** This installs software on the owner's machine: confirm with the owner first. `brew install elan-init`, then `elan default stable`. Verify: `lake --version` prints a version.
- [ ] **Step 2: Create the project.** In `lean/`, run `lake init MathMap math`, then `lake exe cache get`, then `lake build`. Expected: build succeeds without compiling mathlib from source. Add `.lake/` to `.gitignore`.
- [ ] **Step 3: Write the failing test** in `lean/MathMap/Fixture.lean`, inside `namespace MathMap.Fixture`:

```lean
@[page definition] def A : Prop := True
@[page lemma] theorem b : A := trivial
run_cmd do
  let pages := MathMap.getPages (← Lean.getEnv)
  unless pages.contains (`MathMap.Fixture.A, .definition) do throwError "A not registered"
  unless pages.contains (`MathMap.Fixture.b, .lemma) do throwError "b not registered"
```

- [ ] **Step 4: Run `lake build`.** Expected: fails, unknown attribute `page`.
- [ ] **Step 5: Implement `Page.lean`**: a persistent environment extension holding `(Name × PageKind)` entries, the `page` attribute that adds to it, and `getPages`. `PageKind` needs `BEq`, `Repr`, and `toString` giving exactly `definition`/`lemma`/`theorem`/`start`.
- [ ] **Step 6: Run `lake build`.** Expected: passes.
- [ ] **Step 7:** Record Lean and mathlib versions in `lean/README.md`. Commit.

### Task 2: Dependency extraction and export

**Files:**
- Create: `lean/MathMap/Deps.lean`, `lean/MathMap/Export.lean`, `lean/Main.lean`, `scripts/export.mjs`, `data/graph.json`
- Modify: `lean/lakefile.toml` (add `export` executable), `lean/MathMap/Fixture.lean`

**Interfaces:**
- Consumes: `MathMap.getPages`.
- Produces in Lean: `MathMap.pageDeps (env) (n : Name) : (statementDeps : Array Name) × (proofDeps : Array Name)`.
- Produces on disk, `data/graph.json`:

```json
{ "sourceHash": "<sha256 hex>",
  "pages": [ { "name": "sup_unique", "kind": "lemma",
    "statement": "<pretty-printed type>", "source": "<declaration text>",
    "file": "MathMap/Bounds.lean", "line": 12,
    "statementDeps": ["IsSup"], "proofDeps": ["IsUpperBound"],
    "mathlibUses": ["le_antisymm"] } ] }
```

- Command: `node scripts/export.mjs` (from repo root).

Rules, all of which the builder must implement exactly:
- `name` drops the `MathMap.` prefix. Pages under `MathMap.Fixture` are never exported.
- Statement constants: for theorems and `start` pages, constants in the type. For definitions, constants in the type and the value (the body is the statement), and `proofDeps` is empty.
- Proof constants: constants in the value.
- A constant that is a page is a dependency. A constant in a `MathMap` module that is not a page (helpers, and auto-generated auxiliaries such as `match_`/`proof_` pieces and equation lemmas) is looked through: its own type and value constants are examined, transitively. Constants from outside `MathMap` modules are not looked through.
- `proofDeps` excludes anything already in `statementDeps` and the page itself. Both lists sorted, no duplicates.
- `mathlibUses`: theorem constants (not definitions, not instances) from outside `MathMap` modules found directly in the proof value, sorted. Raw; no allowlist in this phase.
- `source`: the declaration's text from its declaration range, including its doc comment and attribute line.
- `pages` sorted by `name`.
- The exporter exits non-zero, naming the page, if any page's axioms (as `#print axioms` would report) include `sorryAx`.
- `scripts/export.mjs`: runs `lake build` then `lake exe export ../data/graph.json` in `lean/`; then sets `sourceHash` to the SHA-256 of every `lean/**/*.lean` file outside `.lake/`, taken in sorted path order, hashing `path + "\0" + contents + "\0"` for each. Exits non-zero if Lean fails, leaving the old JSON untouched.

- [ ] **Step 1: Write the failing tests** in `Fixture.lean`, extending Task 1's fixture:

```lean
theorem helper : A := b                       -- not a page
@[page theorem] theorem c : A := helper       -- reaches b only through helper
@[page definition] def D : Prop := A ∧ A
run_cmd do
  let env ← Lean.getEnv
  let ⟨s, p⟩ := MathMap.pageDeps env `MathMap.Fixture.c
  unless s == #[`MathMap.Fixture.A] do throwError "c statement deps: {s}"
  unless p == #[`MathMap.Fixture.b] do throwError "c proof deps: {p}"
  let ⟨s, p⟩ := MathMap.pageDeps env `MathMap.Fixture.D
  unless s == #[`MathMap.Fixture.A] && p.isEmpty do throwError "D deps: {s} {p}"
```

- [ ] **Step 2: Run `lake build`.** Expected: fails, `pageDeps` unknown.
- [ ] **Step 3: Implement `Deps.lean`** per the rules above. Run `lake build`. Expected: passes.
- [ ] **Step 4: Implement `Export.lean`, `Main.lean`, the `export` executable, and `scripts/export.mjs`.**
- [ ] **Step 5: Verify.** Run `node scripts/export.mjs`. Expected: `data/graph.json` exists with `"pages": []` (fixtures excluded) and a 64-character `sourceHash`.
- [ ] **Step 6: Verify the sorry guard.** Temporarily add `@[page lemma] theorem bad : 1 = 2 := sorry` to `MathMap.lean`'s namespace; run the export. Expected: non-zero exit naming `bad`, JSON unchanged. Remove it.
- [ ] **Step 7:** Commit.

### Task 3: Thin slice of mathematics (pages 1–5)

**Files:**
- Create: `lean/MathMap/Start.lean`, `lean/MathMap/Bounds.lean`, `content/real-numbers.md`, `content/upper-bound.md`, `content/supremum.md`, `content/least-upper-bound-property.md`, `content/supremum-is-unique.md`, `docs/phase1-cost.md`
- Modify: `lean/MathMap.lean`

**Interfaces:**
- Produces: Lean declarations 1–5 exactly as in the table. Prose file format:

```markdown
---
lean: sup_unique
title: The supremum is unique
area: Real numbers
approved: false
---
## Statement
If $s$ and $t$ are both suprema of $S$, then $s = t$.

## Why it matters
...

## Proof
... by [the definition of supremum](page:IsSup) ...
```

`## Proof` is omitted for definitions. For `start` pages it is replaced by `## Why we assume this`. Links to other pages are Markdown links with the target `page:<Lean name>`.

Module layout: `IsUpperBound`, `IsSup`, `sup_unique` in `Bounds.lean`; `real_ordered_field`, `lub_property` in `Start.lean` (which imports `Bounds.lean`). `lub_property` is proved from mathlib's completeness of ℝ and is the one place that may touch `sSup`/`IsLUB`.

- [ ] **Step 1: Write the Lean declarations 1–5** with a one-line doc comment each. Run `lake build`. Expected: passes.
- [ ] **Step 2: Export and check dependencies.** Run `node scripts/export.mjs`. Expected in `data/graph.json`: 5 pages; `sup_unique.statementDeps == ["IsSup"]`, `sup_unique.proofDeps == ["IsUpperBound"]`; `lub_property.kind == "start"`; `IsSup.statementDeps == ["IsUpperBound"]`; `sup_unique.mathlibUses` contains nothing about suprema.
- [ ] **Step 3: Write the five prose files.**
- [ ] **Step 4: Start `docs/phase1-cost.md`**: a table with one row per page: Lean lines, prose words, number of failed `lake build` attempts before it compiled, and a one-line note on what was hard. Fill rows 1–5.
- [ ] **Step 5:** Commit.

### Task 4: Site data layer

**Files:**
- Create: `site/` (via `pnpm create next-app` with TypeScript, App Router, no Tailwind; add vitest, gray-matter), `site/lib/types.ts`, `site/lib/hash.ts`, `site/lib/load.ts`, `site/lib/build-pages.ts`, `site/lib/build-pages.test.ts`, `site/lib/hash.test.ts`

**Interfaces:**
- Consumes: `data/graph.json` shape (Task 2), prose format (Task 3).
- Produces (`site/lib/types.ts`):

```ts
export type Kind = 'definition' | 'lemma' | 'theorem' | 'start'
export interface ExportedPage { name: string; kind: Kind; statement: string; source: string; file: string; line: number; statementDeps: string[]; proofDeps: string[]; mathlibUses: string[] }
export interface Graph { sourceHash: string; pages: ExportedPage[] }
export interface Prose { lean: string; slug: string; file: string; title: string; area: string; approved: boolean; statement: string; why: string; proof?: string }
export interface Page extends ExportedPage, Omit<Prose, 'lean' | 'file'> { usedBy: string[] }
export interface Problem { file?: string; message: string }
```

- `hashLeanSources(leanDir: string): string` — same algorithm as `scripts/export.mjs`; `scripts/export.mjs` must import this one function rather than repeat it (move it to a plain `.mjs` both can import if TypeScript import is awkward).
- `loadGraph(path: string): Graph`, `loadProse(dir: string): Prose[]` — `proof` holds the `## Proof` or `## Why we assume this` section.
- `buildPages(graph: Graph, prose: Prose[], opts: { includeDrafts: boolean; currentHash: string }): { pages: Page[]; problems: Problem[] }`
- `getSite(): { pages: Page[] }` — loads real files, `includeDrafts = process.env.MATHMAP_DRAFTS === '1'`, throws an Error listing every problem if `problems` is non-empty.

`buildPages` rules: `usedBy` is the reverse of `statementDeps ∪ proofDeps`, restricted to pages being returned. With `includeDrafts: false`, unapproved pages are dropped from `pages`.

- [ ] **Step 1: Write failing tests** in `build-pages.test.ts`, using small in-memory graphs, one test per rule:
  - `joins graph and prose by lean name` — returns one Page with fields from both.
  - `reports prose with unknown lean name` — problem with that prose `file` and message containing the name.
  - `reports page with no prose` — problem message containing the Lean name.
  - `reports two prose files for one page` and `reports duplicate slugs`.
  - `reports stale export` — `currentHash !== graph.sourceHash` gives a problem whose message contains `node scripts/export.mjs`.
  - `drops unapproved pages when includeDrafts is false`.
  - `reports approved page depending on unapproved page` — only when `includeDrafts` is false; message names both.
  - `computes usedBy`.
  - `reports missing Statement or Why section`, and `reports missing Proof section on a non-definition`.
  - In `hash.test.ts`: `hash changes when a file's content changes`, `hash changes when a file is renamed`, `ignores .lake`.
- [ ] **Step 2: Run `pnpm vitest run`.** Expected: all fail, functions missing.
- [ ] **Step 3: Implement** `hash`, `load`, `build-pages`, `getSite`.
- [ ] **Step 4: Run `pnpm vitest run`.** Expected: all pass.
- [ ] **Step 5: Verify against real data.** Add a test `real content has no problems` that calls `getSite()` with `MATHMAP_DRAFTS=1` and expects 5 pages. Expected: passes.
- [ ] **Step 6:** Commit.

### Task 5: Site pages and local preview

**Files:**
- Create: `site/lib/render.ts`, `site/lib/render.test.ts`, `site/app/p/[slug]/page.tsx`
- Modify: `site/app/page.tsx`, `site/app/layout.tsx` (KaTeX stylesheet), `site/package.json` (scripts)

**Interfaces:**
- Consumes: `getSite()`, `Page`.
- Produces: `renderMarkdown(md: string, ctx: { file: string; slugByName: Map<string, string> }): string` — HTML. `page:<name>` links become `/p/<slug>`. Throws an Error naming `ctx.file` if a `page:` target is not in `slugByName` or if KaTeX fails to parse any math (`throwOnError: true`).
- Scripts in `site/package.json`: `preview` = `MATHMAP_DRAFTS=1 next dev`; `build` = `next build`; `test` = `vitest run`.

What the pages show, per the spec's sketch, plain and readable; no design polish in this phase:
- **Home (`/`)**: pages grouped by `area`, each a link showing title and kind. With zero pages, the text "No pages are published yet."
- **Page (`/p/<slug>`)**: title, kind, and "Checked by Lean" (or "Starting point: assumed" for `start`); a "Draft: not approved" banner when `approved` is false; Statement; Why it matters; Proof; "Formal proof" as a collapsed `<details>` with `source`; "To read the statement you need" (`statementDeps` as links by title); "The proof uses" (`proofDeps`); "Used by" (`usedBy`); and, only when drafts are shown, "Mathlib facts used" listing `mathlibUses` for review. Empty lists are omitted. Generated with `generateStaticParams`; unknown slugs 404.

- [ ] **Step 1: Write failing tests** in `render.test.ts`: `renders inline and display math` (output contains `class="katex"`); `rewrites page links` (`[x](page:IsSup)` with `IsSup → supremum` gives `href="/p/supremum"`); `throws on unknown page link, naming the file`; `throws on invalid LaTeX, naming the file` (input `$\frac{1$`); `leaves ordinary links alone`.
- [ ] **Step 2: Run `pnpm test`.** Expected: new tests fail.
- [ ] **Step 3: Implement `renderMarkdown`.** Run `pnpm test`. Expected: pass.
- [ ] **Step 4: Build the two routes.**
- [ ] **Step 5: Verify the preview in a browser.** Run `pnpm preview`; open `/` and `/p/supremum-is-unique`. Expected: math renders; draft banner shows; "To read the statement you need" links to Supremum; "The proof uses" links to Upper bound; the Supremum page lists "Used by: The supremum is unique". No console errors.
- [ ] **Step 6: Verify the production build hides drafts.** Run `pnpm build`. Expected: succeeds; only `/` is generated and it says "No pages are published yet."
- [ ] **Step 7: Verify stale-export protection.** Add a blank line to `lean/MathMap/Bounds.lean` without re-exporting; run `pnpm build`. Expected: fails with the stale-export message. Revert.
- [ ] **Step 8:** Commit. The thin slice is done: tell the owner the preview is ready to look at, then continue.

### Task 6: Pages 6–9 (supremum approximation, Archimedean, absolute value)

**Files:**
- Create: `lean/MathMap/Abs.lean`, four prose files (slugs from the table)
- Modify: `lean/MathMap/Bounds.lean` (`sup_approx`), `lean/MathMap/Start.lean` (`archimedean`), `lean/MathMap.lean`, `docs/phase1-cost.md`, `site/lib/build-pages.test.ts` (page count)

**Interfaces:**
- Produces: declarations 6–9 as in the table.

`abs_lt_iff` and `abs_triangle` are proved by cases on signs, not by mathlib's `abs_lt` or `abs_add`.

- [ ] **Step 1:** Write the prose proof for each page first; then the Lean proof following it. `lake build` passes.
- [ ] **Step 2:** `node scripts/export.mjs`. Expected: 9 pages; `sup_approx` deps are `IsSup` and `IsUpperBound`; `abs_triangle.mathlibUses` does not contain `abs_add`; `abs_lt_iff.mathlibUses` does not contain `abs_lt`.
- [ ] **Step 3:** Update the real-content test to 9 pages; `pnpm test` passes; open each new page in the preview and read it rendered.
- [ ] **Step 4:** Fill cost rows 6–9. Commit.

### Task 7: Pages 10–15 (sequences and limits)

**Files:**
- Create: `lean/MathMap/Seq.lean`, six prose files
- Modify: `lean/MathMap.lean`, `docs/phase1-cost.md`, `site/lib/build-pages.test.ts`

**Interfaces:**
- Produces: declarations 10–15 as in the table.

- [ ] **Step 1:** Prose first, then Lean, for each page. `lake build` passes.
- [ ] **Step 2:** Export. Expected: 15 pages; `inv_nat_converges` depends on `ConvergesTo` and `archimedean`; `limit_unique` and `convergent_bounded` list `abs_triangle` among their proof deps if and only if their prose proofs use it; no `mathlibUses` entry mentions `Tendsto`, `Filter`, or `Metric`.
- [ ] **Step 3:** Update the page-count test to 15; `pnpm test` passes; read each new page in the preview.
- [ ] **Step 4:** Fill cost rows 10–15. Commit.

### Task 8: Pages 16–19 (monotone convergence)

**Files:**
- Create: `lean/MathMap/Monotone.lean`, four prose files
- Modify: `lean/MathMap.lean`, `docs/phase1-cost.md`, `site/lib/build-pages.test.ts`

**Interfaces:**
- Produces: declarations 16–19 as in the table.

The proof of `monotone_convergence`: the set of values `{a n}` is non-empty and bounded above, so by `lub_property` it has a supremum `s`; by `sup_approx` some `a N > s - ε`; by `increasing_le` every later term is at least `a N` and at most `s`; so `|a n - s| < ε`.

- [ ] **Step 1:** Prose first, then Lean. `lake build` passes.
- [ ] **Step 2:** Export. Expected: 19 pages; `monotone_convergence` statement deps `BoundedAboveSeq`, `Converges`, `Increasing`; proof deps `ConvergesTo`, `increasing_le`, `lub_property`, `sup_approx` (plus `IsSup`/`IsUpperBound` if unfolded in the proof); no `mathlibUses` entry mentions `Monotone`, `tendsto`, `ciSup` or `sSup`.
- [ ] **Step 3:** Update the page-count test to 19; `pnpm test` and `pnpm build` pass; read each new page in the preview.
- [ ] **Step 4:** Fill cost rows 16–19. Commit.

### Task 9: Cost report and stop

**Files:**
- Modify: `docs/phase1-cost.md`

- [ ] **Step 1:** Add a summary above the table: totals and averages for Lean lines, prose words and failed builds, split by kind; which pages were hardest and why; every place a proof had to reach outside the allowed mathlib facts; and what that suggests the remaining ~20 pages to Bolzano–Weierstrass and Heine–Borel would cost. State facts; leave the decision to the owner.
- [ ] **Step 2:** Run the whole check once more from clean: `node scripts/export.mjs`, `pnpm test`, `pnpm build`. Expected: all succeed; `git status` shows no change to `data/graph.json`.
- [ ] **Step 3:** Commit. Stop. Hand the owner the preview command and the cost report, and ask which way to continue: as designed, with more fallback, or without Lean.
