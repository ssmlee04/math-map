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
| 10 | `ConvergesTo` | 4 | 261 | 0 | Nothing. |
| 11 | `Converges` | 3 | 203 | 0 | Nothing. |
| 12 | `limit_unique` | 26 | 437 | 0 | Small steps the prose could easily skip: that `L ≠ M` makes the distance positive, and that `a_n - L` and `L - a_n` have the same size. The second goes through page 8 in both prose and Lean. |
| 13 | `inv_nat_converges` | 15 | 309 | 0 | Nothing difficult. Lean needs the passage from natural numbers to real numbers spelled out, which the prose does not mention. |
| 14 | `SeqBounded` | 3 | 149 | 0 | Nothing. |
| 15 | `convergent_bounded` | 27 | 396 | 0 | Bounding the finitely many early terms. The prose would normally say "take the largest"; both versions prove it by a short induction instead. |
| 16 | `Increasing` | 3 | 174 | 0 | Nothing. |
| 17 | `increasing_le` | 13 | 222 | 0 | Nothing. The induction runs on the gap between the indices, in both prose and Lean. |
| 18 | `BoundedAboveSeq` | 3 | 169 | 0 | Nothing. |
| 19 | `monotone_convergence` | 26 | 508 | 0 | Nothing difficult, because the earlier pages carry the work: the proof cites four of them. The one translation step is passing between a sequence and the set of its terms. |

Notes:

- Pages 1–5 compiled together on the first `lake build`. These are the easiest pages of the batch (only `sup_unique` has a full proof of its own), so they say little about what later proofs will cost.
- That first build succeeded but repeated one warning many times: Lake suggests converting files that import mathlib to Lean's `module` system. Setting `allowNonModules = true` in `lean/lakefile.toml` turns it off. One-time cost.
- The first build took 44 seconds, with mathlib already downloaded in compiled form.
- Pages 6–9 also compiled together on the first `lake build`, which took 30 seconds. They are still short, elementary arguments; the first proofs about limits (pages 12 and 13) will say more about the cost.
- `linarith`, the tactic that does routine inequality steps, adds 27 to 43 internal lemma names to the "Mathlib facts used" list of pages 6, 8 and 9. The list is accurate but hides the few facts a reader would recognise.
- Pages 10–15 also compiled together on the first `lake build`, which took 28 seconds. The proofs of pages 12 and 15 are the longest so far (26 and 27 lines). The length comes from following the prose step by step, not from difficulty with Lean.
- The "Mathlib facts used" lists of pages 12, 13 and 15 have 68, 66 and 42 entries, again mostly internal lemmas of `linarith` and `ring`. None concerns limits, filters or metric spaces.
- Pages 16–19 also compiled together on the first `lake build`, which took 32 seconds.
- The "Mathlib facts used" list of page 19 has 37 entries, mostly internal lemmas of `linarith`. None concerns monotone sequences, suprema or convergence.
