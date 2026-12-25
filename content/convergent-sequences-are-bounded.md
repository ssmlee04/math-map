---
lean: convergent_bounded
title: Convergent sequences are bounded
area: Sequences
approved: false
---
## Statement
Every [convergent](page:Converges) sequence of real numbers is [bounded](page:SeqBounded).

The converse is false: the sequence $1, -1, 1, -1, \dots$ is bounded but does not converge.

## Why it matters
The theorem gives a quick way to show that a sequence does not converge: show that it is not bounded. For instance, the sequence $a_n = n$ is not bounded, so it has no limit. When a sequence is known to converge, the theorem gives one number that bounds the size of all its terms, including the early ones, about which the definition of a limit says nothing.

## Proof
Let $(a_n)$ be a convergent sequence. By [the definition of convergence](page:Converges), there is a real number $L$ such that $(a_n)$ [converges to](page:ConvergesTo) $L$. We bound the terms from some index $N$ on by using the limit, bound the finitely many terms before $N$ separately, and then combine the two bounds.

**Step 1: the terms from $N$ on.** Use $\varepsilon = 1$ in [the definition of a limit](page:ConvergesTo); any fixed positive number would do. There is an $N$ such that $|a_n - L| < 1$ for every $n \ge N$. Let $n \ge N$. Since $a_n = (a_n - L) + L$, [the triangle inequality](page:abs_triangle) gives
$$
|a_n| \le |a_n - L| + |L| < 1 + |L|.
$$

**Step 2: the terms before $N$.** We claim that for every natural number $m$ there is a real number $K$ with $|a_n| \le K$ for every $n < m$. We prove this by induction on $m$.

- For $m = 0$ there is no $n < m$, so any number will do, for example $K = 0$.
- Suppose $K$ works for $m$. Let $K'$ be the larger of $K$ and $|a_m|$. If $n < m + 1$, then either $n < m$, and $|a_n| \le K \le K'$, or $n = m$, and $|a_n| = |a_m| \le K'$. So $K'$ works for $m + 1$.

Applying the claim with $m = N$ gives a $K$ with $|a_n| \le K$ for every $n < N$.

**Step 3: one bound for all terms.** Let $M$ be the larger of $K$ and $1 + |L|$. Let $n$ be any natural number. If $n < N$, then $|a_n| \le K \le M$ by Step 2. If $n \ge N$, then $|a_n| < 1 + |L| \le M$ by Step 1. In both cases $|a_n| \le M$, so $(a_n)$ is [bounded](page:SeqBounded). $\blacksquare$
