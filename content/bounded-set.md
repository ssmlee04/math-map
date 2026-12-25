---
lean: IsBoundedSet
title: Bounded set
area: Topology of the real line
approved: false
---
## Statement
Let $S$ be a set of real numbers. We say that $S$ is **bounded** if there is a real number $M$ such that
$$
|x| \le M \quad \text{for every } x \in S.
$$

The same $M$ has to work for all points of $S$ at once. Since $|x| \le M$ means $-M \le x \le M$, a bounded set is one that lies inside a single interval $[-M, M]$.

For example, the set $\{x : 0 \le x < 1\}$ is bounded, with $M = 1$. The empty set is bounded too: it has no points, so every $M$ works.

The set of natural numbers is not bounded. By [the Archimedean property](page:archimedean), for every real number $M$ there is a natural number $n$ with $n > M$, and then $|n| = n > M$.

A bound on one side is not enough. The set $S = \{x : x \le 0\}$ has the [upper bound](page:IsUpperBound) $0$, but it is not bounded. Given any real number $M$, take $x = -(|M| + 1)$. Then $x \le 0$, so $x \in S$, and $|x| = |M| + 1 > M$.

## Why it matters
Boundedness gives one number that controls the size of every point of the set, so an estimate can use the same constant throughout. It concerns only the size of the points, and says nothing about how many there are or how they are arranged: a bounded set can be finite or infinite, and it can have gaps.
