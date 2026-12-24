# Phase 1 cost log

One row per page.

- **Lean lines**: lines of the declaration as exported, including its doc comment.
- **Prose words**: whitespace-separated words in the prose file after the header, headings and formulas included.
- **Failed builds**: `lake build` runs that ended in an error before the page compiled. Pages written together share a build.

| # | Page | Lean lines | Prose words | Failed builds | What was hard |
|---|---|---|---|---|---|
| 1 | `real_ordered_field` | 4 | 424 | 0 | Choosing the statement: mathlib has no single proposition for "linearly ordered field", so the Lean statement covers only the compatibility of arithmetic and order; the prose has to say so. |
| 2 | `IsUpperBound` | 3 | 192 | 0 | Nothing. |
| 3 | `IsSup` | 3 | 219 | 0 | Nothing. |
| 4 | `lub_property` | 6 | 292 | 0 | Translating between our definitions and mathlib's; short, because they unfold to the same thing. |
| 5 | `sup_unique` | 8 | 235 | 0 | Nothing. |

Notes:

- Pages 1–5 compiled together on the first `lake build`. These are the easiest pages of the batch (only `sup_unique` has a full proof of its own), so they say little about what later proofs will cost.
- That first build succeeded but repeated one warning many times: Lake suggests converting files that import mathlib to Lean's `module` system. Setting `allowNonModules = true` in `lean/lakefile.toml` turns it off. One-time cost.
- The first build took 44 seconds, with mathlib already downloaded in compiled form.
