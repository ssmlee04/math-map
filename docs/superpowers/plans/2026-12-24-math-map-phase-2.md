# Math Map Phase 2 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reach the first two goals, the Bolzano–Weierstrass theorem and the Heine–Borel theorem (21 new pages, 40 in all), and build what makes them goals: a goal view with an ordered reading list and map, and marking pages as known.

**Architecture:** Unchanged from phase 1: Lean library (`lean/`) with one `@[page]` declaration per page; a Lean executable exports `data/graph.json`; Markdown prose in `content/`; a statically generated Next.js site (`site/`). New: the exporter refuses proofs that use forbidden library notions and records source order; the site checks prose links against Lean dependencies, and gains goal pages, a dependency map, and browser-stored "known" marks.

**Tech Stack:** Lean 4.37.1 + mathlib v4.37.1 (pinned in phase 1; do not upgrade); Node ≥ 22, pnpm; Next.js (App Router), TypeScript, vitest; remark/rehype/KaTeX; no new runtime dependencies (the map is plain SVG; marks use `localStorage`).

**Spec:** `docs/superpowers/specs/2026-12-24-math-map-design.md`

**Starting point:** branch `math-map-phase-2`, cut from `math-map-phase-1`. Read `README.md` for the layout and how a page is added.

## Global Constraints

- All page declarations live in the Lean namespace `MathMap`, flat, except test fixtures under `MathMap.Fixture`.
- One Lean declaration per page. Kinds: `definition`, `lemma`, `theorem`, `start`.
- No `sorry`; a page's axioms must be within `propext`, `Classical.choice`, `Quot.sound` (already enforced by the exporter).
- Definitions are our own elementary ones, never the library's general ones.
- A non-`start` proof may use: field and order arithmetic of ℝ; `|·|` and its unfolding (`abs_of_nonneg`, `abs_of_neg`, `abs_nonneg`, `le_abs_self`, `neg_abs_le`); ℕ arithmetic, induction and recursion on ℕ; `max`/`min`; basic `Set` membership, subsets, complements and set-builder notation; `Finset` (membership, insert, union, image, finite maxima); `Option` and sum types as index types; routine automation (`simp`, `linarith`, `nlinarith`, `ring`, `positivity`, `omega`, `norm_num`, `field_simp`, `push_neg`, `by_contra`, `rcases`/`obtain`, `choose`); and earlier `MathMap` pages cited by name.
- It must not use the library's version of the statement being proved, nor anything from the library about limits, convergence, filters, topology, open/closed/compact sets, metric spaces, suprema/infima (`sSup`, `IsLUB`, `BddAbove`, …), or monotone functions (`Monotone`, `StrictMono`, `Antitone`). Unions of families are written with set-builder notation (`{x | ∃ i, x ∈ U i}`), not `⋃`.
- Lean proofs follow the prose proof step by step; where the prose cites one of our pages, the Lean cites that same declaration by name at that step, and vice versa.
- Every prose file is drafted with `approved: false`. Only the owner approves. Do not change `approved` on any file.
- Prose format (enforced by the build): header `lean`, `title`, `area`, `approved`, optional `goal: true`; `## ` headings only `Statement`, `Why it matters`, `Proof`, `Why we assume this`; `###` for sub-structure; links only `page:<Lean name>`, http(s), mailto; no raw HTML, no images; math in `$…$` and `$$…$$`.
- Prose style: LaTeX math, every step justified, each use of an earlier page linked at the point of use; for a reader with advanced calculus and no Lean. Plain sentences; no "clearly" or "obviously".
- **Pages are generic (owner's rule).** A page must read as reusable from anywhere. Its prose never names, links or alludes to a specific later page or goal that depends on it ("the monotone convergence theorem uses it", "a step towards the Bolzano–Weierstrass theorem"), and never describes itself by its place in this site ("the first theorem on this site that…", "for now", "later pages"). "Why it matters" says what the result gives in general terms: what question it answers, what it lets one do. Where a page is used is shown by the automatic "Used by" and "On the way to" lists. Referring down to pages it depends on is fine.
- Never print npm/pnpm configuration or credentials; never create `.npmrc` or `.env` files; never pass raw HTML from content to the page.
- Lean is at `$HOME/.elan/bin`. Never let `lake` rebuild Mathlib from source.
- After any Lean change: `node scripts/export.mjs` from the repo root; commit `data/graph.json`.
- Commit after each task. Trailer: the `Co-Authored-By` line the committing agent's own harness names. No pushing; there is no remote.

## Review Focus

1. `localStorage` is unavailable, full, or holds corrupt or stale data (a name of a page that no longer exists): the site works, marks read as empty or ignore unknown names, counts never go negative. → Task 8.
2. JavaScript is disabled: every page, goal reading list and the map are still readable; only marks are missing. → Tasks 7, 9.
3. A proof or definition uses a forbidden library notion, directly or through a helper lemma: the export fails naming the page and the constant. → Task 1.
4. A prose proof omits the link for a dependency, or links a page the Lean proof does not use: the build fails naming the file and the page. → Task 2.
5. Prose has an unmatched `$`: the build fails naming the file, instead of showing a literal dollar sign. → Task 1.

## The 21 new pages

Lean names inside `MathMap`. Slug is the prose filename. Statements are exact.

| # | Lean name | Kind | Slug | Title | Statement |
|---|---|---|---|---|---|
| 20 | `StrictIndex (f : ℕ → ℕ) : Prop` | definition | `index-sequence` | Strictly increasing indices | `∀ n, f n < f (n + 1)` |
| 21 | `IsSubseq (b a : ℕ → ℝ) : Prop` | definition | `subsequence` | Subsequence | `∃ f : ℕ → ℕ, StrictIndex f ∧ ∀ n, b n = a (f n)` |
| 22 | `subseq_bounded` | lemma | `subsequences-of-bounded-sequences` | A subsequence of a bounded sequence is bounded | `SeqBounded a → IsSubseq b a → SeqBounded b` |
| 23 | `Decreasing (a : ℕ → ℝ) : Prop` | definition | `decreasing-sequence` | Decreasing sequence | `∀ n, a (n + 1) ≤ a n` |
| 24 | `BoundedBelowSeq (a : ℕ → ℝ) : Prop` | definition | `sequence-bounded-below` | Sequence bounded below | `∃ m, ∀ n, m ≤ a n` |
| 25 | `bounded_above_below` | lemma | `bounded-means-bounded-above-and-below` | A bounded sequence is bounded above and below | `SeqBounded a → BoundedAboveSeq a ∧ BoundedBelowSeq a` |
| 26 | `converges_neg` | lemma | `limit-of-the-negative` | The limit of the negative | `ConvergesTo a L → ConvergesTo (fun n => -a n) (-L)` |
| 27 | `monotone_convergence_decreasing` | theorem | `monotone-convergence-decreasing` | Monotone convergence for decreasing sequences | `Decreasing a → BoundedBelowSeq a → Converges a` |
| 28 | `exists_monotone_subseq` | theorem | `monotone-subsequence` | Every sequence has a monotone subsequence | `∀ a : ℕ → ℝ, ∃ b, IsSubseq b a ∧ (Increasing b ∨ Decreasing b)` |
| 29 | `bolzano_weierstrass` | theorem | `bolzano-weierstrass-theorem` | The Bolzano–Weierstrass theorem | `SeqBounded a → ∃ b, IsSubseq b a ∧ Converges b` |
| 30 | `IsOpenSet (U : Set ℝ) : Prop` | definition | `open-set` | Open set | `∀ x ∈ U, ∃ ε > 0, ∀ y, \|y - x\| < ε → y ∈ U` |
| 31 | `IsClosedSet (F : Set ℝ) : Prop` | definition | `closed-set` | Closed set | `IsOpenSet Fᶜ` |
| 32 | `open_interval_open` | lemma | `open-intervals-are-open` | Open intervals are open | `∀ a b : ℝ, IsOpenSet {x \| a < x ∧ x < b}` |
| 33 | `IsBoundedSet (S : Set ℝ) : Prop` | definition | `bounded-set` | Bounded set | `∃ M, ∀ x ∈ S, \|x\| ≤ M` |
| 34 | `IsOpenCover {ι : Type} (U : ι → Set ℝ) (K : Set ℝ) : Prop` | definition | `open-cover` | Open cover | `(∀ i, IsOpenSet (U i)) ∧ ∀ x ∈ K, ∃ i, x ∈ U i` |
| 35 | `IsCompactSet (K : Set ℝ) : Prop` | definition | `compact-set` | Compact set | `∀ (ι : Type) (U : ι → Set ℝ), IsOpenCover U K → ∃ s : Finset ι, ∀ x ∈ K, ∃ i ∈ s, x ∈ U i` |
| 36 | `closed_interval_compact` | theorem | `closed-intervals-are-compact` | Closed bounded intervals are compact | `∀ a b : ℝ, a ≤ b → IsCompactSet {x \| a ≤ x ∧ x ≤ b}` |
| 37 | `compact_of_closed_subset` | lemma | `closed-subsets-of-compact-sets` | A closed subset of a compact set is compact | `IsCompactSet K → IsClosedSet F → F ⊆ K → IsCompactSet F` |
| 38 | `compact_bounded` | lemma | `compact-sets-are-bounded` | Compact sets are bounded | `IsCompactSet K → IsBoundedSet K` |
| 39 | `compact_closed` | lemma | `compact-sets-are-closed` | Compact sets are closed | `IsCompactSet K → IsClosedSet K` |
| 40 | `heine_borel` | theorem | `heine-borel-theorem` | The Heine–Borel theorem | `∀ K : Set ℝ, IsCompactSet K ↔ IsClosedSet K ∧ IsBoundedSet K` |

Areas: 20–29 "Sequences"; 30–40 "Topology of the real line". Goals (`goal: true`): 29 and 40.

Lean modules: 20–22 `Subseq.lean`; 23–27 `Decreasing.lean`; 28–29 `BolzanoWeierstrass.lean`; 30–35 `Topology.lean`; 36–40 `HeineBorel.lean`.

Proof routes (binding, so prose and map are what a textbook reader expects):
- **27** by applying page 19 to `fun n => -a n` and page 26.
- **28** by peak points: `n` is a peak if `a m ≤ a n` for all `m ≥ n`. If there are infinitely many peaks, the peaks form a decreasing subsequence. Otherwise beyond some `N` no index is a peak, so each term has a later strictly larger term, and choosing these repeatedly gives an increasing subsequence.
- **29** from 28, 22, 25, then 19 or 27.
- **36** by the least upper bound: given an open cover of `[a, b]`, let `C` be the set of `x ∈ [a, b]` such that `[a, x]` is covered by finitely many members. `a ∈ C`; `C` is bounded above by `b`; by page 4 it has a supremum `s`; a member of the cover containing `s` contains an interval around `s`; page 6 gives a point of `C` in it, so `s ∈ C`; and if `s < b` a point slightly beyond `s` is also in `C`, contradicting that `s` is an upper bound. Hence `s = b ∈ C`.
- **37** by adding the complement of `F` to a cover of `F` (index type `Option ι`).
- **38** by covering `K` with the intervals `(-(n+1), n+1)` (page 32, page 7) and taking the largest index in the finite subcover.
- **39** by fixing `x ∉ K` and covering `K` with the sets `{y | 1/(n+1) < |y - x|}`, each open; a finite subcover gives a radius around `x` that misses `K`.
- **40** forward from 38 and 39; backward from 33 (put `K` inside `[-M, M]`), 36 and 37.

Heine–Borel does not depend on Bolzano–Weierstrass on this route; the two goals share the foundations and overlap on the map.

If, after a genuine attempt, page 28 or 36 cannot be completed within the constraints, the implementer reports BLOCKED with what was tried. The "proved in mathlib" fallback is not available without the owner's approval.

## File Structure

```
lean/MathMap/Guard.lean          forbidden-notion and axiom checks (pure, tested in Lean)
lean/MathMap/Fixture.lean        + fixtures for the guard
lean/MathMap/{Subseq,Decreasing,BolzanoWeierstrass,Topology,HeineBorel}.lean
scripts/export.mjs               + check that every page module is imported
site/lib/types.ts                + order, goal
site/lib/order.ts                tie-break by source order
site/lib/links.ts                links per prose section; the link check
site/lib/goals.ts                closure, goalsFor
site/lib/known.ts                pure functions over a set of known names
site/lib/known-store.ts          localStorage access (client)
site/lib/layout.ts               map layout, transitive reduction
site/app/goal/[slug]/page.tsx    goal view
site/app/_components/*.tsx       client components for marks; the map
docs/phase2-cost.md              per-page cost log, same columns as phase 1
```

---

### Task 1: Exporter guard, source order, and two build checks

**Files:**
- Create: `lean/MathMap/Guard.lean`
- Modify: `lean/MathMap/Export.lean`, `lean/MathMap/Page.lean`, `lean/MathMap/Fixture.lean`, `lean/MathMap.lean`, `scripts/export.mjs`, `site/lib/types.ts`, `site/lib/order.ts`, `site/lib/order.test.ts`, `site/lib/render.ts`, `site/lib/render.test.ts`, `site/lib/build-pages.test.ts`, `data/graph.json`

**Interfaces:**
- Produces in Lean: `MathMap.pageViolations (env : Lean.Environment) (n : Lean.Name) (kind : PageKind) : Array String` — human-readable violations; empty means the page may be exported. `Export.lean` fails listing them.
- Produces in `data/graph.json`: each page gains `"order": <number>`, unique, increasing in the order pages are declared: by position of the page's module in `lean/MathMap.lean`'s import order, then by line.
- Produces in the site: `ExportedPage.order: number`; `readingOrder` breaks ties by `order` (replacing the title-based walk); unchanged otherwise.

Rules:
- **Axioms:** move the existing allowlist check into `pageViolations`.
- **Forbidden notions:** for a non-`start` page, collect every constant in its statement and proof (for definitions, type and value), looking through non-page `MathMap` helpers transitively. A constant from outside `MathMap` is a violation if its defining module is under the library's topology, analysis, filter or measure-theory trees, or if it is one of the order notions the Global Constraints name (least upper bounds, bounded-above/below predicates, `sSup`/`sInf`/`iSup`/`iInf` and their ℝ instances, `Monotone`, `StrictMono`, `Antitone`, and their `On` variants). Find the real module and constant names in `lean/.lake/packages/mathlib/`; do not guess. `start` pages are exempt from this check, not from the axiom check.
- **Tagging:** tagging a declaration that is already a page is an error at the attribute.
- **`scripts/export.mjs`:** before building, fail if any `lean/MathMap/*.lean` file containing `@[page` is not imported in `lean/MathMap.lean`, naming the file. Compute the source hash before `lake build`, and write `data/graph.json` through a temporary file and a rename.
- **Unmatched `$`:** `renderMarkdown` throws, naming `ctx.file`, if after rendering any text outside code and math still contains a `$`.
- **Page-count test:** the real-content test compares the number of pages with `graph.pages.length` instead of a literal.

- [ ] **Step 1: Failing fixtures** in `Fixture.lean` (under `MathMap.Fixture`, never exported), each asserted with `run_cmd` on `pageViolations`:
  - a page whose proof uses a temporary-free bad notion from each family: one using `Monotone`, one `BddAbove` or `IsLUB`, one `Filter.Tendsto`, one `IsOpen`, one `IsCompact`, one `sSup` on a set of reals → each non-empty, message contains the constant's name;
  - a definition page whose body uses `Monotone` → non-empty;
  - a page that reaches `Monotone` only through a non-page helper → non-empty;
  - a `start` page using `IsLUB` → empty;
  - a page using `Finset`, `Set` complement, `abs`, `max`, set-builder and `Option` → empty;
  - a page proved from a fixture `axiom` → non-empty, message contains the axiom's name.
- [ ] **Step 2:** `lake build` fails (`pageViolations` unknown).
- [ ] **Step 3:** Implement `Guard.lean`; wire into `Export.lean`; add `order`; the tagging error. `lake build` passes.
- [ ] **Step 4: Failing site tests:** `order.test.ts` `breaks ties by source order` (two independent pages, lower `order` first, regardless of title and input order); `render.test.ts` `throws on unmatched dollar sign, naming the file` and `allows dollar signs inside code`.
- [ ] **Step 5:** Implement; update `export.mjs`. Run `node scripts/export.mjs`: 19 pages, each with `order`; no violations.
- [ ] **Step 6: Verify the import check:** temporarily remove one page-module import from `MathMap.lean`; the export exits non-zero naming the file and `data/graph.json` is unchanged; restore.
- [ ] **Step 7:** In `site/`: `pnpm test`, `pnpm lint`, `pnpm build` pass. Open the home page HTML in the preview: "The real numbers are an ordered field" is the first page of "Real numbers", and the area "Absolute value" comes before "Sequences".
- [ ] **Step 8:** Commit.

### Task 2: Goal flag and the prose link check

**Files:**
- Create: `site/lib/links.ts`, `site/lib/links.test.ts`
- Modify: `site/lib/load.ts`, `site/lib/load.test.ts`, `site/lib/types.ts`, `site/lib/build-pages.ts`, `site/lib/build-pages.test.ts`, any `content/*.md` the new check fails

**Interfaces:**
- Produces: `Prose.goal: boolean` (default `false`; a non-boolean `goal` is a loader problem); `Page.goal: boolean`.
- Produces: `pageLinks(md: string): string[]` — the Lean names of `page:` links in a Markdown string, in order, with duplicates (parse the Markdown; do not regex over raw text, so links in code are ignored).
- Produces: `linkProblems(page: ExportedPage, prose: Prose): Problem[]`, called from `buildPages` for every page.

Link rules, with `deps = statementDeps ∪ proofDeps`:
1. Every name in `deps` is linked at least once somewhere in the page's prose.
2. Every `page:` link inside `## Proof` targets a name in `deps`.
3. Links in other sections are unrestricted here (they must still be published pages, which rendering already enforces).
Each violation is a problem naming the prose file and the Lean name.

- [ ] **Step 1: Failing tests:** `links.test.ts`: `extracts page links in order`, `ignores links inside code`, `reports a dependency that is never linked`, `reports a proof link that is not a dependency`, `allows extra links outside the proof`, `allows a dependency linked only in the statement`. `load.test.ts`: `reads the goal flag`, `defaults goal to false`, `reports a non-boolean goal`. `build-pages.test.ts`: `reports link problems`.
- [ ] **Step 2:** `pnpm test` fails on the new tests.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** `pnpm test` passes against the 19 real pages. If a real page fails rule 1 or 2, fix the prose by adding or moving a link, never by weakening the rule, and list each such edit in the report.
- [ ] **Step 5:** `pnpm lint`, `pnpm build` pass. Commit.

### Task 3: Pages 20–27 (subsequences, decreasing sequences)

**Files:**
- Create: `lean/MathMap/Subseq.lean`, `lean/MathMap/Decreasing.lean`, eight prose files, `docs/phase2-cost.md`
- Modify: `lean/MathMap.lean`, `data/graph.json`

**Interfaces:**
- Produces: declarations 20–27 as in the table; `docs/phase2-cost.md` with a table of the phase 1 columns (page, kind, Lean lines, prose words, failed `lake build` attempts, note), rows 20–27.

- [ ] **Step 1:** For each page, prose first, then Lean following it. `lake build` passes with zero warnings.
- [ ] **Step 2:** `node scripts/export.mjs`: 27 pages, no violations. Expected dependencies: 22 → `SeqBounded`, `IsSubseq`; 25 → `SeqBounded`, `BoundedAboveSeq`, `BoundedBelowSeq`; 26 → `ConvergesTo`; 27 → `Decreasing`, `BoundedBelowSeq`, `Converges`, `monotone_convergence`, `converges_neg` (plus definitions its proof unfolds).
- [ ] **Step 3:** In `site/`: `pnpm test`, `pnpm build` pass. Fetch each new page from the preview and confirm math rendered and dependency lists match the export.
- [ ] **Step 4:** Fill cost rows. Commit.

### Task 4: Pages 28–29 (monotone subsequence, Bolzano–Weierstrass)

**Files:**
- Create: `lean/MathMap/BolzanoWeierstrass.lean`, two prose files
- Modify: `lean/MathMap.lean`, `data/graph.json`, `docs/phase2-cost.md`

**Interfaces:**
- Produces: declarations 28–29; `content/bolzano-weierstrass-theorem.md` has `goal: true`.

- [ ] **Step 1:** Prose first, then Lean, following the binding proof routes. The construction of the increasing subsequence in page 28 is by recursion on ℕ; the prose must say what is chosen at each stage and why the choice exists. `lake build` passes with zero warnings.
- [ ] **Step 2:** Export: 29 pages, no violations. Expected: 28 → `IsSubseq`, `Increasing`, `Decreasing`, `StrictIndex`; 29 → statement `SeqBounded`, `IsSubseq`, `Converges`; proof `exists_monotone_subseq`, `subseq_bounded`, `bounded_above_below`, `monotone_convergence`, `monotone_convergence_decreasing`.
- [ ] **Step 3:** Site `pnpm test`, `pnpm build` pass; fetch both pages from the preview and check them.
- [ ] **Step 4:** Fill cost rows, recording honestly every failed build and what was hard. Commit.

### Task 5: Pages 30–35 (open, closed, bounded, covers, compactness)

**Files:**
- Create: `lean/MathMap/Topology.lean`, six prose files
- Modify: `lean/MathMap.lean`, `data/graph.json`, `docs/phase2-cost.md`

**Interfaces:**
- Produces: declarations 30–35.

Each definition page gives at least one example and one non-example with the reason (for instance, `[0, 1)` is neither open nor closed; `(0, 1)` is covered by the intervals `(1/(n+2), 1)` with no finite subcover). The compact-set page explains in words what "finite subcover" means before the formula.

- [ ] **Step 1:** Prose first, then Lean. `lake build` passes with zero warnings.
- [ ] **Step 2:** Export: 35 pages, no violations. Expected: 31 → `IsOpenSet`; 32 → `IsOpenSet`, `abs_lt_iff`; 34 → `IsOpenSet`; 35 → `IsOpenCover`.
- [ ] **Step 3:** Site checks and preview fetch as in Task 3.
- [ ] **Step 4:** Fill cost rows. Commit.

### Task 6: Pages 36–40 (Heine–Borel)

**Files:**
- Create: `lean/MathMap/HeineBorel.lean`, five prose files
- Modify: `lean/MathMap.lean`, `data/graph.json`, `docs/phase2-cost.md`

**Interfaces:**
- Produces: declarations 36–40; `content/heine-borel-theorem.md` has `goal: true`.

- [ ] **Step 1:** Prose first, then Lean, following the binding proof routes. `lake build` passes with zero warnings.
- [ ] **Step 2:** Export: 40 pages, no violations. Expected: 36 → `IsCompactSet`, `IsOpenCover`, `IsOpenSet`, `lub_property`, `sup_approx`, `IsSup`, `IsUpperBound`; 37 → `IsCompactSet`, `IsClosedSet`, `IsOpenCover`; 38 → `IsCompactSet`, `IsBoundedSet`, `open_interval_open`, `archimedean`; 39 → `IsCompactSet`, `IsClosedSet`, `IsOpenSet`, `archimedean`; 40 → statement `IsCompactSet`, `IsClosedSet`, `IsBoundedSet`; proof `compact_bounded`, `compact_closed`, `closed_interval_compact`, `compact_of_closed_subset`. `heine_borel` must not depend on `bolzano_weierstrass`.
- [ ] **Step 3:** Site checks and preview fetch as in Task 3.
- [ ] **Step 4:** Fill cost rows, recording honestly every failed build and what was hard. Commit.

### Task 7: Goal pages

**Files:**
- Create: `site/lib/goals.ts`, `site/lib/goals.test.ts`, `site/app/goal/[slug]/page.tsx`
- Modify: `site/app/page.tsx`, `site/app/p/[slug]/page.tsx`

**Interfaces:**
- Consumes: `Page` (with `goal`, `order`), `readingOrder`, `getSite`.
- Produces: `closure(pages: Page[], name: string): Page[]` — the page and everything beneath it through `statementDeps ∪ proofDeps`, restricted to `pages`, in reading order; throws if `name` is not in `pages`. `goalsFor(pages: Page[], name: string): Page[]` — the goal pages whose closure contains `name`, in reading order.

What is shown:
- **Home:** above the areas, a "Goals" section: each goal's title linking to `/goal/<slug>` and "N pages". No section when there are no goals.
- **Goal page `/goal/<slug>`:** title; the goal's prose statement; "N pages"; the reading list as an ordered list in reading order, each entry a link with title and kind, the goal itself last. Generated with `generateStaticParams` from goal pages only; unknown slugs 404.
- **Page view:** an "On the way to" list of the goals from `goalsFor`, linking to the goal pages; omitted when empty. A goal page's own page view links to its goal page.

- [ ] **Step 1: Failing tests** `goals.test.ts`: `closure contains the page and everything beneath it`, `closure is in reading order`, `closure ignores dependencies that are not in the list`, `closure throws on an unknown name`, `goalsFor returns goals above a page`, `goalsFor includes the goal itself`, `goalsFor is empty for a page beneath no goal`.
- [ ] **Step 2:** `pnpm test` fails on them. **Step 3:** Implement and build the views.
- [ ] **Step 4:** In the preview: `/goal/heine-borel-theorem` lists pages ending with the theorem and does not list `bolzano-weierstrass-theorem`; `/goal/bolzano-weierstrass-theorem` does not list `heine-borel-theorem`; "Supremum" shows both goals under "On the way to". `pnpm build` succeeds with no goal pages generated (all drafts).
- [ ] **Step 5:** `pnpm lint`. Commit.

### Task 8: Marking pages as known

**Files:**
- Create: `site/lib/known.ts`, `site/lib/known.test.ts`, `site/lib/known-store.ts`, `site/lib/known-store.test.ts`, `site/app/_components/KnownButton.tsx`, `site/app/_components/GoalProgress.tsx`, `site/app/_components/ReadingList.tsx`
- Modify: `site/app/p/[slug]/page.tsx`, `site/app/goal/[slug]/page.tsx`, `site/app/page.tsx`

**Interfaces:**
- Produces (`known.ts`, pure; `list` is a reading-ordered closure, `known` a set of Lean names; names in `known` that are not in `list` are ignored):
  - `remaining(list: Page[], known: ReadonlySet<string>): Page[]`
  - `isReady(page: Page, list: Page[], known: ReadonlySet<string>): boolean` — not known, and every dependency of it that is in `list` is known
  - `nextPage(list: Page[], known: ReadonlySet<string>): Page | undefined` — the first page of `list` that is not known
  - `unknownDependencies(page: Page, list: Page[], known: ReadonlySet<string>): Page[]` — everything strictly beneath `page` in `list` that is not known
- Produces (`known-store.ts`): `readKnown(storage: Pick<Storage,'getItem'> | undefined): Set<string>`, `writeKnown(storage, known: ReadonlySet<string>): void`, and a `useKnown()` hook returning `{ known, mark(names: string[]), unmark(names: string[]) }` built on `useSyncExternalStore`, so every component on the page and other tabs stay in step. Storage key `mathmap.known.v1`, value a JSON array of Lean names. Any failure to read or parse reads as empty; any failure to write is swallowed. The server snapshot is the empty set.

Rules (from the spec): marking a page known does not mark what is beneath it; the goal view offers that separately.

What is shown:
- **Page view:** a button "I know this"; when known, "Marked as known" with "Undo".
- **Goal page:** "N pages, M left for you"; in the reading list, known pages greyed with a check mark and pages for which `isReady` holds labelled "Ready to learn"; each entry has a control to mark or unmark it; when an entry is marked known and `unknownDependencies` is non-empty, that entry shows a button "Also mark the K pages it depends on"; a "Next: <title>" link to `nextPage`, or "You know every page on this list" when there is none.
- **Home:** each goal shows "N pages, M left for you".
- Without JavaScript the server-rendered content from Task 7 is unchanged and complete.

- [ ] **Step 1: Failing tests.** `known.test.ts`: one test per function for the normal case, plus `ignores known names that are not in the list`, `remaining is never longer than the list`, `nextPage is undefined when everything is known`, `isReady is false for a known page`, `unknownDependencies excludes the page itself`. `known-store.test.ts`: `reads an empty set when storage is undefined`, `reads an empty set when getItem throws`, `reads an empty set for corrupt JSON`, `reads an empty set for JSON that is not an array of strings`, `round-trips a set`, `swallows a write failure`.
- [ ] **Step 2:** `pnpm test` fails on them. **Step 3:** Implement functions, store, components.
- [ ] **Step 4: Verify in a browser** (preview): mark "Upper bound" known on its page; the Heine–Borel goal page's count drops by one and that entry is greyed; reload keeps it; "Undo" restores it; marking "Supremum" on the goal page while "Upper bound" is unknown shows "Also mark the 1 pages it depends on" (singular wording handled: "1 page"); with `localStorage` set to `not json` under the key, the page loads with nothing marked and no console error.
- [ ] **Step 5:** `pnpm lint`, `pnpm build`. Commit.

### Task 9: The map

**Files:**
- Create: `site/lib/layout.ts`, `site/lib/layout.test.ts`, `site/app/_components/GoalMap.tsx`
- Modify: `site/app/goal/[slug]/page.tsx`

**Interfaces:**
- Produces: `reduceEdges(list: Page[]): { from: string; to: string }[]` — dependency edges within `list` (`from` depends on `to`) with every edge implied by a longer path removed. `layoutMap(list: Page[]): { width: number; height: number; nodes: { name: string; slug: string; title: string; kind: Kind; x: number; y: number; w: number; h: number }[]; edges: { from: string; to: string }[] }` — row = length of the longest dependency path beneath the page within `list` (pages with no dependencies in row 0, at the bottom); within a row, reading order; no two nodes overlap; deterministic.

What is shown: on the goal page, above the reading list, the map as inline SVG rendered on the server: one labelled box per page linking to the page, lines for the reduced edges, the goal at the top. Long titles wrap inside the box. It scrolls horizontally inside its container on narrow screens rather than shrinking text. With JavaScript, boxes of known pages are greyed and ready pages outlined, using `useKnown`. The reading list remains the accessible equivalent: the SVG has a title and a short description pointing to it.

- [ ] **Step 1: Failing tests** `layout.test.ts`: `removes an edge implied by a longer path`, `keeps edges that are not implied`, `puts pages with no dependencies in the bottom row`, `puts a page above everything it depends on`, `no two boxes overlap` (on the real 40-page list via `getSite`, for both goals), `is deterministic regardless of input order`, `every edge joins two nodes in the layout`.
- [ ] **Step 2:** `pnpm test` fails on them. **Step 3:** Implement.
- [ ] **Step 4: Verify in a browser** (preview): both goal maps render, the goal at the top, no overlapping boxes or text spilling out of a box, boxes link to pages; at a 375-pixel-wide viewport the map scrolls sideways and the page does not; marking a page known greys its box.
- [ ] **Step 5:** `pnpm lint`, `pnpm build`. Commit.

### Task 10: Cost report and full check

**Files:**
- Modify: `docs/phase2-cost.md`, `README.md`

- [ ] **Step 1:** Above the table in `docs/phase2-cost.md`, a summary in the form of `docs/phase1-cost.md`'s: totals and averages by kind; the hardest pages and why; a comparison with phase 1's averages; where prose and Lean differ; what was and was not checked. Facts only, no recommendation; define terms on first use.
- [ ] **Step 2:** Update `README.md`: goals, marking pages known, the map, the link rules, the forbidden-notion guard; phase status (40 draft pages, none published).
- [ ] **Step 3:** From clean: `node scripts/export.mjs`; in `site/`: `pnpm test`, `pnpm lint`, `pnpm build`. Expected: all pass; `data/graph.json` unchanged; the build publishes no pages.
- [ ] **Step 4:** Commit.

### Task 11: Make the 19 existing pages generic

Run after Task 2 and before Task 3, so the new pages are written against pages that already follow the rule.

**Files:**
- Modify: `content/*.md` (the 19 phase 1 pages), as needed

**Interfaces:**
- Produces: no change to any Lean declaration, statement, proof, link target inside `## Proof`, or header field.

The owner's rule (Global Constraints, "Pages are generic") applies to pages 1–19, which were written before it. Known violations, not exhaustive: `monotone-convergence-theorem.md` ("a step towards the Bolzano–Weierstrass theorem", "the first theorem on this site that needs…"); `supremum.md`, `approximating-the-supremum.md`, `increasing-sequences-preserve-order.md` ("The monotone convergence theorem uses it…"); `limit-of-a-sequence.md` ("Every later page…"); `one-over-n-tends-to-zero.md` ("the first limit on this site…"); `real-numbers.md` ("on this site", "a later proof"); `archimedean-property.md` ("for now", "this first group of pages"); `triangle-inequality.md` and `absolute-value-bound.md` (claims about use in limit proofs).

- [ ] **Step 1:** Read every section of all 19 prose files and list each sentence that names, links or alludes to a later page or goal, or describes the page by its place in the site or in the order of writing.
- [ ] **Step 2:** Rewrite each so it says what the result gives in general terms. Keep the mathematical content of examples and remarks. Do not add links to pages that depend on the page being edited. A `start` page may still say plainly that the property is assumed here and can be derived from another stated property, linking down only.
- [ ] **Step 3:** In `site/`: `pnpm test` and `pnpm build` pass (the link check from Task 2 must still hold: no dependency link was removed from a page that needs it).
- [ ] **Step 4:** `grep -n -i -E "on this site|step toward|uses it|later page|later proof|for now|first (theorem|limit|group)" content/*.md` returns nothing that violates the rule; list any remaining hits in the report with the reason each is acceptable.
- [ ] **Step 5:** Commit.
