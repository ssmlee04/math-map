---
lean: open_interval_open
title: Open intervals are open
area: Topology of the real line
approved: false
---
## Statement
Let $a$ and $b$ be real numbers. Then the interval
$$
(a, b) = \{x : a < x \text{ and } x < b\}
$$
is an [open set](page:IsOpenSet).

We do not assume $a < b$. If $a \ge b$, no number $x$ satisfies $a < x < b$, so the interval is empty, and the empty set is open. The proof below covers this case without treating it separately.

## Why it matters
The word "open" is used both for an interval without its endpoints and for a set that contains all numbers near each of its points. The lemma says that the two uses agree. The proof also says how much room a point has: a point $x$ of the interval can be moved by any amount smaller than its distance to the nearer endpoint without leaving the interval.

## Proof
Let $x$ be a point of the interval, so $a < x$ and $x < b$. By the definition of an [open set](page:IsOpenSet), we have to find an $\varepsilon > 0$ such that every $y$ with $|y - x| < \varepsilon$ lies in the interval.

**Choice of $\varepsilon$.** Let $\varepsilon$ be the smaller of the distances from $x$ to the two endpoints:
$$
\varepsilon = \min(x - a,\; b - x).
$$
Both $x - a$ and $b - x$ are positive, so $\varepsilon > 0$. Also $\varepsilon \le x - a$ and $\varepsilon \le b - x$.

**It works.** Let $y$ be a real number with $|y - x| < \varepsilon$. By [the lemma on bounding an absolute value](page:abs_lt_iff),
$$
-\varepsilon < y - x \quad \text{and} \quad y - x < \varepsilon.
$$

- From the first inequality and $\varepsilon \le x - a$ we get $y > x - \varepsilon \ge x - (x - a) = a$.
- From the second inequality and $\varepsilon \le b - x$ we get $y < x + \varepsilon \le x + (b - x) = b$.

So $a < y$ and $y < b$, which says that $y$ lies in the interval. $\blacksquare$
