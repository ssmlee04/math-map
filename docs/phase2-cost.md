# Phase 2 cost log

## Summary

21 new pages (numbers 20–40): subsequences and decreasing sequences, the Bolzano–Weierstrass theorem, open, closed, bounded and compact sets, and the Heine–Borel theorem. With the 19 pages of phase 1 there are 40. All 40 are unapproved drafts; none is published.

Terms used below:

- **Lean**: a program that verifies mathematical proofs written in its language.
- **mathlib**: Lean's standard mathematics library.
- **Dependencies** of a page: the pages its statement or proof uses.
- **Exporter**: the program that reads the dependencies out of the Lean proofs for the site.
- **Lean lines**: lines of the declaration as exported, including its doc comment.
- **"Proved in mathlib" fallback**: a page keeps its readable proof but rests on the library's proof instead of our own step-by-step one.

| Kind | Pages | Lean lines: total (average) | Prose words: total (average) | Failed builds |
|---|---|---|---|---|
| Definition | 9 | 32 (4) | 3,004 (334) | 0 |
| Lemma | 7 | 136 (19) | 2,625 (375) | 0 |
| Theorem | 5 | 145 (29) | 3,155 (631) | 0 |
| **All** | **21** | **313 (15)** | **8,784 (418)** | **0** |

No full `lake build` (the command that compiles the whole Lean project) failed. One check of a single file failed once, on page 37.

### Agent effort

From the controller's records, not from files in this repository.

| Pages | Count | Writing time | Writer tokens | Review |
|---|---|---|---|---|
| 20–27 | 8 | 248 s | about 115k | 1 review: no Critical or Important findings; 2 minor left open |
| 28–29 | 2 | 338 s | about 115k | 1 review by a stronger model: no Critical or Important findings; 2 minor left open |
| 30–35 | 6 | 277 s | about 112k | 1 review: no Critical or Important findings; 3 minor left open |
| 36–40 | 5 | 628 s | about 145k | 1 review by a stronger model: no Critical or Important findings; 2 minor left open |

- In total: about 25 minutes of writing, about 487k writer tokens and 360–420k review tokens. Each review took roughly 90–105k tokens and 35–50 s.
- No page needed a fix round after review.
- The 9 minor points left open are wording matters in the prose; none affects a Lean proof. They are listed for you separately.
- Separately, before the new pages were written, the prose of the 19 phase 1 pages was revised to your rule that pages are generic (one review, one fix round with 2 Important findings, fixed): about 160 s of agent writing time. It is in none of the figures for new pages.

### Hardest pages

- **Page 36, closed bounded intervals are compact** (56 Lean lines, 1,073 prose words): the longest in both languages. The care went into the plan of the proof; it compiled on the first attempt.
- **Page 39, compact sets are closed** (48 lines): long, partly because the openness of the covering sets is proved inside the page.
- **Page 28, every sequence has a monotone subsequence** (43 lines): two cases, each building a subsequence by recursion; in the second an induction shows that the construction can always continue.
- **Page 37, a closed subset of a compact set is compact** (26 lines): the one failed check, a wrong argument to a library lemma while removing the added set from the finite subcover.

### Compared with phase 1

| Per page, average | Phase 1 (19 pages) | Phase 2 (21 pages) |
|---|---|---|
| Lean lines | 10 | 15 |
| Prose words | 294 | 418 |
| Writing time | 48 s | 71 s |
| Writer tokens | about 23k | about 23k |

Phase 1's figures are those of `phase1-cost.md`, measured before the prose revision above.

Phase 1 extrapolated for "the next ~20 pages", assuming average pages, batches of about 5 and no fix rounds, and said it had no measurement of how far off that could be. For these 21 pages:

| | Extrapolated | Actual |
|---|---|---|
| Agent writing time | about 16 minutes | about 25 minutes (1,491 s) |
| Lean lines | 210 | 313 |
| Prose words | 5,900 | 8,784 |
| Tokens, writing and review | 0.8–0.9 million | about 0.85–0.91 million |

The batches were of 8, 2, 6 and 5 pages. As in phase 1, review time is not in the writing time, and the tokens exclude the coordinating session.

### Use of mathlib outside the allowed facts

- **None found.** No page used the "proved in mathlib" fallback, and no proof needed a helper lemma outside its page.
- The exporter now refuses, mechanically, proofs that use the library's own limits, topology, suprema, monotone-function notions and similar. Its list is not exhaustive, so reviewers still read each proof for a library theorem doing the real work. In phase 1 the check was by reading alone.

### Where prose and Lean differ

Reviewers compared prose and Lean step by step on every new page and reported that they carry out the same argument. The per-page table records no exception. It does record that on page 22 the Lean proof takes apart the definition of a subsequence, including a part the prose says is not needed.

### What was and was not checked

- The build now checks that every dependency of a page is linked in its prose, and that every link inside a proof is a dependency. In phase 1 reviewers checked this by script.
- The agents that wrote the pages checked them through fetched HTML. No agent has read the mathematics pages by eye in a browser.
- The goal pages and the marks for known pages were exercised in a browser by the agents that built them.
- Your own reading and approval time has not been measured.

## Per page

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
