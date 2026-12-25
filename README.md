# Math Map

A free website where anyone can learn mathematics by following dependencies. Every definition, lemma and theorem is a page. Each page shows what it depends on, so a learner starting from a goal can keep clicking down until they reach things they already know, or the bottom. The dependency map is extracted from proofs checked by [Lean](https://lean-lang.org), a program that verifies mathematical proofs; it is never typed by hand.

**Status:** 40 pages, from the starting points for the real numbers to two goals, the Bolzano–Weierstrass theorem and the Heine–Borel theorem. All 40 are approved and published.

## Goals and known pages

- A page with `goal: true` in its header is a goal. It has a goal page, `/goal/<slug>`, with a map (a diagram of the goal's dependencies, each page above the pages it depends on) and a reading list: the goal and every page beneath it, each listed after the pages it depends on. The home page lists the goals, and each page lists the goals it is on the way to.
- A reader can mark a page as known. The marks are kept in the browser's storage; there is no account. Goal pages then show how many pages are left, which page comes next, and which are ready to learn (everything they directly depend on is marked), and the map marks known and ready pages.
- The map leaves out a line when the dependency is already implied by a longer path, so not every dependency is drawn as its own line. The lists on each page show all of them.

## Layout

- `lean/`: the formal definitions and proofs, and the exporter that reads the dependencies out of them.
- `content/`: the readable text, one Markdown file per page.
- `data/`: `graph.json`, the committed export that the site reads.
- `site/`: the Next.js site.
- `scripts/`: the export script.
- `docs/`: the design, the plans and the cost logs.

## Add a page

You need [elan](https://github.com/leanprover/elan) (which installs Lean), Node 22 or later, and pnpm. The first time, run `lake exe cache get` in `lean/` to download mathlib already compiled, and `pnpm install` in `site/`.

1. Write the declaration in the namespace `MathMap`, in a module directly in `lean/MathMap/` (not in a subfolder, where the import check does not look), and tag it `@[page definition]`, `@[page lemma]`, `@[page theorem]` or `@[page start]` (a starting point that is assumed). Import a new module in `lean/MathMap.lean`.
2. Write `content/<slug>.md`; the file name becomes the page's address:

   ```markdown
   ---
   lean: IsSup
   title: Supremum
   area: Real numbers
   approved: false
   ---
   ## Statement
   ## Why it matters
   ## Proof
   ```

   A starting point has `## Why we assume this` instead of `## Proof`; a definition has neither. Formulas are LaTeX between `$` signs. Add `goal: true` to the header to make the page a goal.

   Link to another page with `[text](page:LeanName)`. The build fails if a page's prose never links to one of its dependencies, or if `## Proof` links to a page that the Lean declaration does not use.
3. Run `node scripts/export.mjs` from the repository root. It fails if a proof is incomplete or rests on an unproved axiom, or if a module with pages is not imported in `lean/MathMap.lean`. It also fails if a page other than a starting point uses a forbidden library notion, such as mathlib's own limits, topology, suprema or monotone functions; the list is in `lean/MathMap/Guard.lean` and is not exhaustive. That file also fixes the list of starting points, so adding one means changing it.
4. Run `pnpm preview` in `site/` and read the page.

A page is published only when its file says `approved: true`, which is the owner's decision.

## Reviewing a contribution

Publication is controlled by `approved: true` in a prose header, and only a merge to `main` reaches the live site (other branches and pull requests may get preview builds, which never include unapproved pages). Before merging any pull request, read its diff for:

- `approved:` lines;
- changes to `data/graph.json`;
- anything under `site/`, which runs at build time and in visitors' browsers;
- anything under `lean/`. Lean files can run code when compiled, so read a contributed Lean diff before running `lake build` or the export on it.

For any pull request touching `lean/` or `data/`, run `node scripts/export.mjs` and then `git diff --exit-code data/graph.json` on the merged result. The hosted build cannot run Lean and trusts that file.

## Deploy

The site deploys on Vercel (project `math-map`, root directory `site`, with files outside the root directory included) from pushes to `main`. It needs no environment variables. The build fails, and nothing is deployed, if the export is stale or a page breaks the content rules.

## Licence

The mathematical prose in `content/`, and the pages rendered from it, are licensed under CC BY 4.0; see [`LICENSE-CONTENT.md`](LICENSE-CONTENT.md). The Lean sources, the scripts and the site code are under the MIT licence; see [`LICENSE`](LICENSE).
