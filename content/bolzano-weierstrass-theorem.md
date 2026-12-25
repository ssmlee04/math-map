---
lean: bolzano_weierstrass
title: The Bolzano–Weierstrass theorem
area: Sequences
approved: false
goal: true
---
## Statement
Let $(a_n)$ be a [bounded](page:SeqBounded) sequence of real numbers. Then $(a_n)$ has a [subsequence](page:IsSubseq) that is [convergent](page:Converges).

The sequence $(a_n)$ itself need not converge. For example, $a_n = (-1)^n$ is bounded and does not converge, but its terms at even positions form the constant sequence $1, 1, 1, \dots$, which converges to $1$. Its terms at odd positions form a subsequence that converges to $-1$, so different subsequences may have different limits.

The hypothesis that $(a_n)$ is bounded cannot be dropped. In the sequence $a_n = n$, the terms of every subsequence grow beyond every bound, so no subsequence converges.

## Why it matters
Boundedness is often easy to check, but it does not make a sequence converge. The theorem says what boundedness does give: we can keep infinitely many terms, in their original order, so that the kept terms converge to a real number. We do not have to know this number in advance, and the theorem does not say what it is.

The theorem depends on the completeness of the real numbers. Over the rational numbers the statement is false. The decimal truncations $1, 1.4, 1.41, 1.414, \dots$ of $\sqrt{2}$ are rational and form a bounded sequence, but among the real numbers every subsequence of it converges to $\sqrt{2}$, which is not rational. A sequence has at most one limit, so no subsequence converges to a rational number.

## Proof
Let $(a_n)$ be bounded. We first choose a monotone subsequence, and then show that it is bounded and therefore converges.

**Step 1: a monotone subsequence.** By [the theorem on monotone subsequences](page:exists_monotone_subseq), which holds for every sequence of real numbers, $(a_n)$ has a [subsequence](page:IsSubseq) $(b_n)$ that is [increasing](page:Increasing) or [decreasing](page:Decreasing).

**Step 2: it is bounded.** Since $(a_n)$ is bounded, [its subsequence $(b_n)$ is bounded too](page:subseq_bounded). By [the lemma on bounds above and below](page:bounded_above_below), $(b_n)$ is [bounded above](page:BoundedAboveSeq) and [bounded below](page:BoundedBelowSeq).

**Step 3: it converges.** There are two cases.

- If $(b_n)$ is increasing, then, since it is bounded above, it is convergent by [the monotone convergence theorem](page:monotone_convergence).
- If $(b_n)$ is decreasing, then, since it is bounded below, it is convergent by [monotone convergence for decreasing sequences](page:monotone_convergence_decreasing).

In both cases $(b_n)$ is a [convergent](page:Converges) subsequence of $(a_n)$. $\blacksquare$
