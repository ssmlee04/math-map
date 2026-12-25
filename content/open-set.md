---
lean: IsOpenSet
title: Open set
area: Topology of the real line
approved: false
---
## Statement
Let $U$ be a set of real numbers. We say that $U$ is **open** if for every $x \in U$ there is an $\varepsilon > 0$ such that, for every real number $y$,
$$
|y - x| < \varepsilon \quad \text{implies} \quad y \in U.
$$

In words: around each of its points, the set contains all real numbers up to some positive distance. The number $\varepsilon$ may depend on $x$, and it may have to be very small for some points.

For example, the set $U = \{x : x > 0\}$ is open. Given $x \in U$, take $\varepsilon = x$, which is positive. If $|y - x| < x$, then $-x < y - x$ by [the lemma on bounding an absolute value](page:abs_lt_iff), so $y > 0$ and $y \in U$. The closer $x$ is to $0$, the smaller the $\varepsilon$ that this choice gives.

For a non-example, let $S = \{x : 0 \le x < 1\}$. The point $0$ belongs to $S$, but no $\varepsilon > 0$ works for it: the number $y = -\tfrac{\varepsilon}{2}$ satisfies $|y - 0| = \tfrac{\varepsilon}{2} < \varepsilon$, and it is negative, so $y \notin S$. Hence $S$ is not open. One point without a suitable $\varepsilon$ is enough to spoil the condition.

Two extreme cases are open. The set $\mathbb{R}$ is open, because every $y$ belongs to it and so any $\varepsilon$ works. The empty set is open, because it has no point $x$ at which the condition could fail.

## Why it matters
Belonging to an open set is not affected by small errors. If $x$ lies in an open set $U$, then so does every number close enough to $x$, so an approximation of $x$ that is good enough also lies in $U$. The definition says this without fixing in advance how close is close enough.
