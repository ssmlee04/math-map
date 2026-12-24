# Phase 1 cost log

## Summary

19 pages, from the starting points for ℝ to the monotone convergence theorem.

| Kind | Pages | Lean lines: total (average) | Prose words: total (average) | Failed builds |
|---|---|---|---|---|
| Starting point | 3 | 21 (7) | 1,062 (354) | 0 |
| Definition | 7 | 22 (3) | 1,387 (198) | 0 |
| Lemma | 5 | 68 (14) | 1,438 (288) | 0 |
| Theorem | 4 | 88 (22) | 1,693 (423) | 0 |
| **All** | **19** | **199 (10)** | **5,580 (294)** | **0** |

### Agent effort

From the controller's records, not from files in this repository.

| Pages | Writing time | Writer tokens | Review |
|---|---|---|---|
| 1–5 | 246 s, plus 133 s for one fix | about 118k | 1 review, 1 re-review |
| 6–9 | 169 s | about 108k | 1 review, no findings |
| 10–15 | 200 s | about 106k | 1 review, no findings |
| 16–19 | 172 s | about 107k | 1 review, no findings |

- Each review took roughly 90–100k tokens and 40–80 s. In total: about 15 minutes of writing, 440k writer tokens and 450–500k review tokens.
- Separately, the one-time infrastructure (Lean project, exporter, site) was four tasks, about 37 minutes of agent writing time, with four fix rounds. Installing Lean and mathlib took about 11 GB of disk.
- Your own reading and approval time has not been measured.

### Hardest pages

- **Page 1, real numbers:** choosing what to state. Lean accepted a first version that proved less than the prose claimed; review found it (the one Important finding).
- **Page 15, convergent sequences are bounded** (27 Lean lines, the longest): bounding the finitely many early terms needed an induction where prose would say "take the largest".
- **Page 12, limits are unique** (26 lines): small steps that prose could easily skip had to be written out.
- Pages 8 (22 lines) and 19 (26 lines) are long but were not difficult: page 8 has two cases with two directions each, page 19 rests on earlier pages.

### Use of mathlib outside the allowed facts

- **None found** on the 16 pages that are not starting points.
- The 3 starting points quote mathlib by design. The least upper bound property (page 4) and the Archimedean property (page 7) are assumed, not proved. Page 7 could be proved from page 4.
- This was checked by reviewers reading the proofs. The exported "Mathlib facts used" lists cannot confirm it in their current form: they are dominated by the internals of automation (tens of names from one routine inequality step; 68 names on page 12).

### What was and was not checked

- Reviews confirmed for every page that prose and Lean take the same steps, and that the prose links equal the exported dependencies.
- No agent has looked at the rendered pages in a browser; they were checked through fetched HTML.
- Lean does not check side examples in the prose. Some use an earlier result without a link, because links are kept equal to Lean dependencies.
- The "real numbers" page has no dependents on the map, because arithmetic sits below the bottom.

### The next ~20 pages (to Bolzano–Weierstrass and Heine–Borel)

**Extrapolation**, assuming each page costs what the average page above cost, batches stay at about 5 pages, and each batch passes one review: about 16 minutes of writing, 210 Lean lines, 5,900 prose words, and 0.8–0.9 million tokens (writing and review).

**What is not known:** these 19 pages are the easy end of the subject. The next ones (subsequences, Bolzano–Weierstrass, nested intervals, open and closed sets, open covers, Heine–Borel) involve subsequence indexing, finite subcovers and set-theoretic arguments, none of which has been tried in Lean here. The assumption above may not hold for them, and there is no measurement of how far off it could be. The "proved in mathlib" fallback has not been built.

## Per page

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
| 19 | `monotone_convergence` | 26 | 508 | 0 | Nothing difficult, because the earlier pages carry the work: the proof cites four earlier results. The one translation step is passing between a sequence and the set of its terms. |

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
