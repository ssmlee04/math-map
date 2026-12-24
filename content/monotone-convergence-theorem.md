---
lean: monotone_convergence
title: The monotone convergence theorem
area: Sequences
approved: false
---
## Statement
Let $(a_n)$ be a sequence of real numbers. If $(a_n)$ is [increasing](page:Increasing) and [bounded above](page:BoundedAboveSeq), then it is [convergent](page:Converges).

Both hypotheses are needed. The sequence $a_n = n$ is increasing but not bounded above, and it does not converge. The sequence $a_n = (-1)^n$ is bounded above but not increasing, and it does not converge either.

## Why it matters
To prove convergence from the definition, we need to know the limit in advance. This theorem removes that need: it gives a limit from two properties of the terms themselves.

It is the first theorem on this site that needs the completeness of the real numbers, that is, the least upper bound property. Over the rational numbers the statement is false. The decimal approximations $1, 1.4, 1.41, 1.414, \dots$ of $\sqrt{2}$ are rational, increasing and bounded above by $2$, but among the real numbers they converge to $\sqrt{2}$, which is not rational. A sequence has at most one limit, so no rational number is their limit.

The theorem is also a step towards the Bolzano–Weierstrass theorem, which says that every bounded sequence of real numbers has a convergent subsequence.

## Proof
Let $(a_n)$ be increasing and bounded above. We first use completeness to find a candidate $s$ for the limit, and then show that $(a_n)$ converges to $s$.

**Step 1: the candidate.** Let
$$
S = \{a_n : n = 0, 1, 2, \dots\}
$$
be the set of terms of the sequence. It is nonempty, because $a_0 \in S$. Since $(a_n)$ is [bounded above](page:BoundedAboveSeq), there is a real number $M$ with $a_n \le M$ for every $n$. Every element of $S$ is one of the $a_n$, so $M$ is an [upper bound](page:IsUpperBound) of $S$. By [the least upper bound property](page:lub_property), $S$ has a [supremum](page:IsSup) $s$. This is the only place where the proof uses completeness.

We claim that $(a_n)$ [converges to](page:ConvergesTo) $s$. Let $\varepsilon > 0$. We have to find an $N$ such that $|a_n - s| < \varepsilon$ for every $n \ge N$.

**Step 2: the choice of $N$.** By [the lemma on approximating the supremum](page:sup_approx), there is an element of $S$ larger than $s - \varepsilon$. That element is a term of the sequence, so it is $a_N$ for some $N$, and
$$
s - \varepsilon < a_N.
$$

**Step 3: this $N$ works.** Let $n \ge N$. Since $(a_n)$ is increasing, [the lemma on the order of its terms](page:increasing_le) gives $a_N \le a_n$. Since $a_n \in S$ and $s$ is an [upper bound](page:IsUpperBound) of $S$, we have $a_n \le s$. Together with Step 2,
$$
s - \varepsilon < a_N \le a_n \le s < s + \varepsilon,
$$
where the last inequality holds because $\varepsilon > 0$. Subtracting $s$ gives $-\varepsilon < a_n - s$ and $a_n - s < \varepsilon$. By [the lemma on bounding an absolute value](page:abs_lt_iff), $|a_n - s| < \varepsilon$.

This holds for every $n \ge N$, and $\varepsilon > 0$ was arbitrary, so $(a_n)$ converges to $s$. By [the definition of convergence](page:Converges), $(a_n)$ is convergent. $\blacksquare$
