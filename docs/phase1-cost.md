# Phase 1 cost log

One row per page.

- **Lean lines**: lines of the declaration as exported, including its doc comment.
- **Prose words**: whitespace-separated words in the prose file after the header, headings and formulas included.
- **Failed builds**: `lake build` runs that ended in an error before the page compiled. Pages written together share a build.

| # | Page | Lean lines | Prose words | Failed builds | What was hard |
|---|---|---|---|---|---|
| 1 | `real_ordered_field` | 12 | 504 | 0 | Choosing the statement: mathlib has no single proposition for "linearly ordered field". The first version stated only the compatibility of arithmetic and order; review caught that this was weaker than the prose, and it became a list of seven claims. |
| 2 | `IsUpperBound` | 3 | 212 | 0 | Nothing. |
| 3 | `IsSup` | 3 | 219 | 0 | Nothing. |
| 4 | `lub_property` | 6 | 288 | 0 | Translating between our definitions and mathlib's; short, because they unfold to the same thing. |
| 5 | `sup_unique` | 8 | 235 | 0 | Nothing. |
| 6 | `sup_approx` | 10 | 293 | 0 | Nothing. |
| 7 | `archimedean` | 3 | 270 | 0 | Nothing in Lean, which quotes mathlib. The prose has to say that this could be proved from page 4 and is assumed only for now. |
| 8 | `abs_lt_iff` | 22 | 379 | 0 | Nothing difficult, but the longest Lean proof so far: two cases with two directions each. |
| 9 | `abs_triangle` | 9 | 352 | 0 | Nothing. The Lean proof takes the comparison of a number with its absolute value from mathlib; the prose proves it. |

Notes:

- Pages 1–5 compiled together on the first `lake build`. These are the easiest pages of the batch (only `sup_unique` has a full proof of its own), so they say little about what later proofs will cost.
- That first build succeeded but repeated one warning many times: Lake suggests converting files that import mathlib to Lean's `module` system. Setting `allowNonModules = true` in `lean/lakefile.toml` turns it off. One-time cost.
- The first build took 44 seconds, with mathlib already downloaded in compiled form.
- Pages 6–9 also compiled together on the first `lake build`, which took 30 seconds. They are still short, elementary arguments; the first proofs about limits (pages 12 and 13) will say more about the cost.
- `linarith`, the tactic that does routine inequality steps, adds 27 to 43 internal lemma names to the "Mathlib facts used" list of pages 6, 8 and 9. The list is accurate but hides the few facts a reader would recognise.
