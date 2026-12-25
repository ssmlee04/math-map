---
lean: compact_bounded
title: Compact sets are bounded
area: Topology of the real line
approved: false
---
## Statement
Let $K$ be a [compact](page:IsCompactSet) set of real numbers. Then $K$ is [bounded](page:IsBoundedSet): there is a real number $M$ such that $|x| \le M$ for every $x \in K$.

The converse is false. The interval $\{x : 0 < x < 1\}$ is bounded, but it is [not compact](page:IsCompactSet).

## Why it matters
The definition of a compact set speaks only about open covers and does not mention the size of the points. The lemma draws a conclusion about size from it. Read the other way round, it is a quick test: a set that has points of arbitrarily large absolute value is not compact. For example, neither the set of natural numbers nor $\mathbb{R}$ itself is compact.

## Proof
The idea is to cover $K$ with larger and larger intervals around $0$. Finitely many of them suffice, and the largest of these gives the bound.

**Step 1: an open cover of $K$.** For each natural number $n$ let
$$
U_n = \{x : -(n + 1) < x \text{ and } x < n + 1\}.
$$
The family $(U_n)$ is an [open cover](page:IsOpenCover) of $K$:

- Each $U_n$ is an [open set](page:IsOpenSet), because [open intervals are open](page:open_interval_open).
- Every $x \in K$ lies in some $U_n$. By [the Archimedean property](page:archimedean), applied to $|x|$, there is a natural number $n$ with $|x| < n$. Then $|x| < n + 1$, and by [the lemma on bounding an absolute value](page:abs_lt_iff) this gives $-(n + 1) < x$ and $x < n + 1$. So $x \in U_n$.

**Step 2: a finite subcover.** Since $K$ is [compact](page:IsCompactSet), there is a finite set $J$ of natural numbers such that every $x \in K$ lies in $U_n$ for some $n \in J$.

**Step 3: the bound.** Let $N$ be the largest element of $J$, or $N = 0$ if $J$ is empty. In both cases $n \le N$ for every $n \in J$. We claim that $M = N + 1$ is a bound for $K$.

Let $x \in K$. By Step 2 there is an $n \in J$ with $x \in U_n$, that is, $-(n + 1) < x$ and $x < n + 1$. By [the same lemma on the absolute value](page:abs_lt_iff), $|x| < n + 1$. Since $n \le N$,
$$
|x| < n + 1 \le N + 1 = M.
$$
So $|x| \le M$ for every $x \in K$, and $K$ is [bounded](page:IsBoundedSet). $\blacksquare$
