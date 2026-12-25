# Phase 2 cost log

- **Lean lines**: lines of the declaration as exported, including its doc comment.
- **Prose words**: whitespace-separated words in the prose file after the header, headings and formulas included.
- **Failed builds**: `lake build` runs that ended in an error before the page compiled. Pages written together share a build.

| # | Page | Lean lines | Prose words | Failed builds | What was hard |
|---|---|---|---|---|---|
| 20 | `StrictIndex` | 4 | 240 | 0 | Nothing. |
| 21 | `IsSubseq` | 4 | 375 | 0 | Nothing in Lean. The prose has to explain why the index function must be strictly increasing. |
| 22 | `subseq_bounded` | 8 | 221 | 0 | Nothing. The page depends on `StrictIndex` only because the proof takes the definition of a subsequence apart; the prose says that this part is not needed. |
| 23 | `Decreasing` | 3 | 172 | 0 | Nothing. |
| 24 | `BoundedBelowSeq` | 3 | 167 | 0 | Nothing. |
| 25 | `bounded_above_below` | 11 | 219 | 0 | Nothing. |
| 26 | `converges_neg` | 10 | 263 | 0 | Nothing. The step from `a_n - L` to its negative goes through page 8, as on page 12. |
| 27 | `monotone_convergence_decreasing` | 13 | 335 | 0 | Nothing, because pages 19 and 26 carry the work. Lean needs the step from `-(-a_n)` back to `a_n` spelled out; the prose states it too. |

Notes:

- Pages 20–27 compiled together on the first `lake build`, which took 59 seconds, without warnings.
