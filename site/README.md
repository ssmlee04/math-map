# Math Map site

The Next.js site that shows the pages of Math Map. It is static: it joins the Lean export in `../data/graph.json` with the prose in `../content/`, and has no backend.

Needs Node 22 or later and pnpm. Run `pnpm install` once, then:

- `pnpm preview`: a local server that also shows drafts, marked as drafts.
- `pnpm test`: the tests.
- `pnpm build`: the production build.

Drafts (`approved: false`) appear only in the preview. A production build leaves them out, and fails if it is asked to include them.

The build also fails if

- `data/graph.json` is stale, that is, the Lean sources or the Lean or mathlib version changed after the export. Run `node scripts/export.mjs` from the repository root.
- a prose file is malformed: bad front matter, a missing or unknown section, or a `lean` name that no Lean page has.
- a published page depends on an unapproved one, links to a page that is not published, or has LaTeX that cannot be rendered.
