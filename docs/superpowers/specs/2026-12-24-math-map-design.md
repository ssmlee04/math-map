# Math Map: design

Date: 2026-12-24. Working name "Math Map" (my call; rename freely).

## Intent

A free website where anyone can learn mathematics by following dependencies.
Every definition, lemma and theorem is a page. Each page shows what it depends
on, and a learner starting from a goal can keep clicking down until they reach
things they already know, or the bottom.

The owner wants it first for themself (background: advanced calculus), with the
long-term goal of understanding everything needed for the Riemann Hypothesis,
and then to share it with others for free.

Working arrangement, decided by the owner: Claude drafts pages, the owner
reviews them. Nothing is published without the owner's approval.

## Goals

- A page per mathematical item, with a readable proof and a machine-checked
  proof of the same statement.
- A dependency map that is extracted from the machine-checked proofs, never
  typed by hand.
- "Goals": named target pages. A goal's curriculum is everything beneath it,
  in an order where nothing is used before it is proved.
- A learner can mark pages "I know this", and each goal's remaining path
  shrinks to what is left for them.
- First goals: the Bolzano–Weierstrass theorem and the Heine–Borel theorem,
  finished end to end, roughly 30–40 pages.

## Non-goals (first version)

- Accounts, sign-up, syncing marks across devices.
- Any backend. Cloudflare Workers, D1, KV and Queues are the owner's chosen
  backend and come in when accounts and synced progress do; nothing in the
  first version needs them.
- Contributions from other people, comments, moderation.
- Exercises, quizzes, search beyond a simple title filter.
- Building the real numbers from set theory. It can be added underneath later.
- The Riemann Hypothesis goal itself. See "Later" below.

## Anti-goals

- A page whose listed dependencies differ from what its proof really uses.
- A map that is correct but unlearnable: a learner clicking "depends on" must
  land on something more elementary, not on abstract machinery (filters,
  general topology) that is harder than the theorem they came from.
- Publishing anything the owner has not approved.
- Presenting a result as proved by us when it is only imported from mathlib.

## Constraints

- Free to use, cheap to run. Hosted on Vercel.
- Lean is not installed on the owner's machine yet (no `elan`, `lake`, `lean`).
  Node 25 and pnpm are available. Mathlib is large (several GB with its
  prebuilt cache); the plan must include installing it.
- Lean does not run on Vercel. The site is built from data Lean exports.
- The repository will be public on GitHub (owner's decision). Unapproved
  drafts live on the main branch with `approved: false`; they are readable in
  the repository but never appear on the site. Neither the GitHub repository
  nor the Vercel project exists yet; creating them is a step the owner
  confirms when the build reaches it.

## Approaches considered

**A. Pages as files with hand-written dependency lists.** Fastest to a first
lesson, simple review. Correctness of proofs and dependency links rests
entirely on human review. Recommended by Claude; not chosen.

**B. Pages in a D1 database behind a Workers API with an admin screen.** Uses
the full backend from day one, closer to what open contributions need. Requires
building an admin tool, login and version history before any lesson exists.
Not chosen.

**C. Built on the Lean proof checker.** Chosen by the owner. Lean rejects wrong
proofs, so correctness no longer depends on review; the owner reviews for
clarity. Two variants:

- **C1. Our own Lean proofs, in learner order.** Chosen. We take the real
  numbers from mathlib as the bottom and prove everything above ourselves, the
  elementary textbook way. The map matches how a person learns. Cost: every
  page needs a Lean proof that compiles, roughly 2–3 times the work of prose
  alone, and much more for advanced material.
- **C2. Mirror mathlib's own dependency graph.** Rejected: mathlib proves
  things in maximum generality, so the map would not be a learnable path.

**Fallback rule, chosen by the owner with C1:** when a result is far off the
learner's main path and too expensive to re-derive, a page may rest on
mathlib's proof instead of ours. It still gets a readable proof, and is
labelled clearly (see "Page status").

## What the learner sees

**Home.** The list of goals, each with a count like "37 pages, 12 left for
you", and a way to browse all pages by area (Real numbers, Sequences,
Topology of ℝ, ...). Areas are the "chapters"; they are a second way to browse
the same pages, not separate content.

**A page.**

```
Heine–Borel theorem                              [theorem]  ✓ checked by Lean
A subset of ℝ is compact iff it is closed and bounded.

[ I know this ]

Why it matters     two or three plain sentences
Proof              full, every step justified; each use of an earlier
                   result is a link at the point of use
Formal proof       the Lean source, collapsed by default
To read the statement you need    Compact set · Closed set · Bounded set
The proof uses     Bolzano–Weierstrass · Open cover · Completeness of ℝ
Used by            Extreme value theorem · ...
On the way to      Heine–Borel · Bolzano–Weierstrass
```

Dependencies are split in two because Lean gives us both: what the statement
mentions, and what the proof uses beyond that. (My call; it tells a learner
what they need just to understand the claim.)

**A goal.** The goal's map as a diagram, plus the same content as an ordered
reading list. Pages the learner has marked known are greyed out; a page whose
dependencies are all known or absent is highlighted as "ready to learn". A
"next page" button walks the reading list, skipping known pages.

**Marking known.** Stored in the browser's local storage, no sign-up. Marking a
page known does not automatically mark what is beneath it; instead the goal
view offers "also mark everything this depends on" (my call: people often know
a theorem's statement without its foundations, so don't assume).

## How it is put together

One repository with three parts.

**1. The Lean library** (`lean/`). A Lake project depending on mathlib, with our
declarations under one namespace (`MathMap`). One Lean declaration per page.
Proofs are written to follow the readable proof step by step and to cite our
own earlier declarations by name, so the extracted dependencies are
meaningful.

Rules for what counts as a dependency:

- A dependency is another `MathMap` declaration that appears in this
  declaration's statement (its type) or proof (its value), directly. Helper
  declarations that are not pages are looked through transitively.
- Everything from mathlib below the bottom is invisible: the field and order
  properties of ℝ, arithmetic, and whatever routine automation (`simp`,
  `linarith`, `ring`, ...) pulls in. The bottom is stated on a few "starting
  point" pages (ℝ is a complete ordered field; the least upper bound property;
  the Archimedean property), which are `MathMap` declarations wrapping the
  mathlib facts and are labelled as assumed.
- Proofs must not shortcut to the mathlib version of the thing being proved or
  to advanced mathlib results. This cannot be fully automated; the exporter
  reports every non-`MathMap` constant each proof uses outside an allowlist of
  basic namespaces, and the report is reviewed. How strict the allowlist is, is
  left to the builder to tune.

**2. The exporter.** A Lean program in the same project that walks the compiled
environment and writes one JSON file: for each page declaration, its name,
kind (definition / lemma / theorem / starting point), the pretty-printed
statement, the Lean source text and location, statement dependencies, proof
dependencies, and whether it is a mathlib fallback. Run locally and in
automated checks; the JSON is committed so Vercel never needs Lean.

**3. The site** (`site/`). Next.js, every page generated ahead of time, deployed
to Vercel. It reads the exported JSON and the prose files.

**Prose files** (`content/`). One Markdown file per page with LaTeX math
(rendered with KaTeX), and a small header: the Lean declaration it belongs to,
title, area, `approved: true/false`, and optionally the goals it is itself a
target of. Links to other pages in the prose are written against Lean names
and checked at build time: a prose proof that links to a page Lean does not
list as a dependency, or fails to mention one Lean does list, is a build
warning shown in the review preview.

**Build checks** that fail the build: a Lean declaration marked as a page with
no prose file or vice versa; a published page depending on an unpublished one;
Lean not compiling; any `sorry`.

## Page status

- **Checked**: our own Lean proof. Default.
- **Starting point**: assumed, at the bottom.
- **Proved in mathlib**: the fallback. The page shows the readable proof and a
  link to the mathlib declaration, and says our own step-by-step formal proof
  is not written yet. Its dependencies are then declared by hand in the prose
  header, since there is no proof of ours to extract them from. The site lists
  all such pages in one place so the debt is visible.

Calls on the fallback (Claude's, not yet confirmed by the owner):

- **Not built in the first version.** No page under the first two goals needs
  it. The exported data carries a status field from the start so adding the
  fallback later does not change its shape; the hand-declared dependencies,
  extra checks and debt list wait until a page needs them.
- **Its Lean form**, when built: a `MathMap` theorem stated in our own
  elementary definitions and closed by citing mathlib, through lemmas showing
  our definitions agree with mathlib's. So statement dependencies are still
  extracted; only proof dependencies are hand-declared.
- **Who decides**: Claude proposes a fallback page by page with the reason,
  and the owner approves each one.

## Review flow

1. Claude drafts a batch: Lean declarations and prose files, `approved: false`.
2. Lean compiles and the exporter runs. Correctness is settled here.
3. The owner runs the local preview, which shows unapproved pages with a
   "draft" banner and the dependency report, and reads for clarity.
4. The owner approves by flipping `approved: true` (or asks Claude to), and
   publishing happens by deploying. Unapproved pages are left out of the
   production build entirely.

Batches follow the map bottom-up so a goal becomes publishable as soon as its
last page is approved.

## First content

Roughly, bottom to top: starting points for ℝ; absolute value and the triangle
inequality; bounded sets, supremum and infimum; sequences, convergence,
uniqueness of limits, bounded and monotone sequences, the monotone convergence
theorem; subsequences, every sequence has a monotone subsequence;
**Bolzano–Weierstrass**; nested intervals; open and closed sets, limit points;
open covers and compactness; **Heine–Borel**. The exact page list is the
builder's to draw up and the owner's to review.

Definitions are our own elementary ones (for example, convergence by ε and N),
not mathlib's general ones. Where it helps trust, a page may include a short
lemma showing our definition agrees with mathlib's; optional.

## Later, not designed here

- **The Riemann Hypothesis goal.** It is an open problem, so the goal ends at
  the precise statement, why it matters, and what is proved, not at a proof.
  Reaching it means real analysis, complex analysis, analytic continuation,
  the gamma and zeta functions: several hundred pages, where the mathlib
  fallback will be used heavily. To be designed once the first goals are live
  and the cost per page is known.
- Accounts and synced progress on Workers + D1.
- Outside contributions.

## Left to the builder

- Lean and mathlib versions, Lake layout, how the exporter is written.
- JSON shape, Next.js structure, styling, the diagram library for the map.
- How automated checks are run (local script first; hosted checks optional).
- The exact page list for the first goals.

## Risks

- **Lean cost per page is the main unknown.** So the work is two phases with a
  hard stop between them (Claude's call):
  1. A thin slice all the way through: about five pages at the bottom (the
     starting points through one real lemma), with Lean, a minimal exporter,
     and a bare site showing those pages and their links. Then the rest of the
     first batch up to monotone convergence, timed.
  2. The owner looks at what it cost and what the pages feel like, and decides:
     continue as designed, lean on the fallback more, or drop back to
     approach A (hand-declared dependencies, no Lean). There is no numeric
     threshold; it is the owner's judgement.
  The link check, map diagram and polish come after the stop.
- Elementary-style proofs in Lean fight mathlib's habits; some proofs will be
  longer than their prose.
- Readable proof and Lean proof can drift apart. The link check narrows this;
  the owner's review is the remaining guard.
