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
| 28 | `exists_monotone_subseq` | 43 | 885 | 0 | The longest proof so far in both languages, but nothing had to be tried twice. The recursion itself is one line in each case. The care goes into Case 2: the next index can be chosen only from `N` on, so an induction has to show that the construction never leaves that range, and Lean needs the step from `m ≥ n` to `m > n` spelled out. |
| 29 | `bolzano_weierstrass` | 11 | 371 | 0 | Nothing, because pages 19, 22, 25, 27 and 28 carry the work. |
| 30 | `IsOpenSet` | 4 | 303 | 0 | Nothing. |
| 31 | `IsClosedSet` | 3 | 373 | 0 | Nothing in Lean. The prose has to show that "closed" is not the opposite of "open". |
| 32 | `open_interval_open` | 12 | 350 | 0 | Nothing. |
| 33 | `IsBoundedSet` | 3 | 253 | 0 | Nothing. |
| 34 | `IsOpenCover` | 4 | 459 | 0 | Nothing in Lean. The examples in the prose are longer than the definition. |
| 35 | `IsCompactSet` | 4 | 662 | 0 | Nothing in Lean. The prose carries the work: what a finite subcover is, why every open cover is asked for, and a full argument that `(0, 1)` is not compact. |
| 36 | `closed_interval_compact` | 56 | 1073 | 0 | The longest proof on the site in both languages, but it compiled on the first attempt. The care goes into the plan. Stages 5 and 6 both need finitely many sets that reach beyond `s`, so one claim (everything from `a` up to `s + ε` is covered) is proved once, in Stage 4, and used twice. The point beyond `s` has to stay inside `[a, b]`, hence the minimum of `s + ε/2` and `b`. |
| 37 | `compact_of_closed_subset` | 26 | 515 | 0 (1 failed check of the single file) | Removing the added set from the finite subcover. The failed check was here: a wrong argument to the library lemma `Finset.mem_filterMap`, which is about picking the original indices out of the enlarged index set. |
| 38 | `compact_bounded` | 21 | 409 | 0 | Nothing. The finite set of indices may be empty, so the largest index needs a value for that case; prose and Lean take `0`. |
| 39 | `compact_closed` | 48 | 648 | 0 | Nothing had to be tried twice, but it is long: that the sets `{y : 1/(n+1) < \|y - x\|}` are open is proved inside the page. |
| 40 | `heine_borel` | 22 | 491 | 0 | Nothing, because pages 36–39 carry the work. The bound `M` can be negative when the set is empty, so the interval uses `max(M, 0)`. |

Notes:

- Pages 20–27 compiled together on the first `lake build`, which took 59 seconds, without warnings.
- Pages 28 and 29 compiled together on the first attempt, without warnings: a check of the single file (47 seconds), then `lake build`. The first version of page 28 defined its recursion in a separate helper outside the page. It was then rewritten with the recursion inside the proof, so that the Lean text shown on the page is complete; that version also compiled on the first attempt.
- Pages 30–35 compiled together on the first `lake build` (36 seconds), without warnings.
- Pages 36–40 were checked together as a single file. The first check (27 seconds) failed with one error, on page 37; the second passed. The `lake build` after that passed on the first attempt (31 seconds), without warnings. No page needed a helper outside its own proof.
