---
lean: IsSup
title: Supremum
area: Real numbers
approved: false
---
## Statement
Let $S$ be a set of real numbers and let $s$ be a real number. We say that $s$ is a **supremum** of $S$, or a **least upper bound** of $S$, if both of the following hold:

1. $s$ is an [upper bound](page:IsUpperBound) of $S$;
2. $s \le b$ for every [upper bound](page:IsUpperBound) $b$ of $S$.

The first condition says that $s$ is large enough to bound $S$. The second says that no smaller number would do.

A supremum of $S$ need not belong to $S$. Take $S = \{x : 0 \le x < 1\}$. The number $1$ is an upper bound of $S$. No $b < 1$ is an upper bound: if $b < 0$, then $0 \in S$ is larger than $b$, and if $0 \le b < 1$, then the midpoint $\tfrac{b + 1}{2}$ lies in $S$ and is larger than $b$. So every upper bound is at least $1$, and $1$ is a supremum of $S$, although $1 \notin S$.

## Why it matters
A set can lack a largest element, as the example shows, and the supremum is the number that takes its place. The monotone convergence theorem uses it to produce a limit: an increasing sequence that is bounded above converges to the supremum of the set of its terms.
