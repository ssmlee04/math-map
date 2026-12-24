# Math Map

A free website where anyone can learn mathematics by following dependencies. Every definition, lemma and theorem is a page. Each page shows what it depends on, so a learner starting from a goal can keep clicking down until they reach things they already know, or the bottom. The dependency map is extracted from proofs checked by [Lean](https://lean-lang.org), a program that verifies mathematical proofs; it is never typed by hand.

**Status:** phase 1 is a draft of 19 pages, from the starting points for the real numbers to the monotone convergence theorem. None is approved, so nothing is published yet.

## Layout

- `lean/`: the formal definitions and proofs, and the exporter that reads the dependencies out of them.
- `content/`: the readable text, one Markdown file per page.
- `data/`: `graph.json`, the committed export that the site reads.
- `site/`: the Next.js site.
- `scripts/`: the export script.
- `docs/`: the design, the plan and the phase 1 cost log.

## Add a page

You need [elan](https://github.com/leanprover/elan) (which installs Lean), Node 22 or later, and pnpm. The first time, run `lake exe cache get` in `lean/` to download mathlib already compiled, and `pnpm install` in `site/`.

1. Write the declaration in the namespace `MathMap`, in a module under `lean/MathMap/`, and tag it `@[page definition]`, `@[page lemma]`, `@[page theorem]` or `@[page start]` (a starting point that is assumed). Import a new module in `lean/MathMap.lean`.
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

   A starting point has `## Why we assume this` instead of `## Proof`; a definition has neither. Formulas are LaTeX between `$` signs. Link to another page with `[text](page:LeanName)`.
3. Run `node scripts/export.mjs` from the repository root. It fails if a proof is incomplete or rests on an unproved axiom.
4. Run `pnpm preview` in `site/` and read the page.

A page is published only when its file says `approved: true`, which is the owner's decision.

## Licence

Licence: to be decided.
