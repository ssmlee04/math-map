---
lean: compact_closed
title: Compact sets are closed
area: Topology of the real line
approved: false
---
## Statement
Let $K$ be a [compact](page:IsCompactSet) set of real numbers. Then $K$ is [closed](page:IsClosedSet).

The converse is false. The set $\mathbb{R}$ is closed, but it is not compact: the intervals $\{x : -(n + 1) < x < n + 1\}$, one for each natural number $n$, form an open cover of $\mathbb{R}$, and no finite selection of them contains all real numbers: if $N$ is the largest index selected, the number $N + 1$ lies in none of the selected intervals.

## Why it matters
A point outside a compact set $K$ is not only different from every point of $K$; it keeps some positive distance from all of them at once. Read the other way round: if there are points of $K$ as close as we like to a number $x$, then $x$ itself belongs to $K$. So a set that omits a number which its points come arbitrarily close to is not compact.

## Proof
By the definition of a [closed set](page:IsClosedSet), we have to show that the complement $K^c$ is [open](page:IsOpenSet). So let $x \in K^c$, that is, $x \notin K$. We have to find an $r > 0$ such that every $y$ with $|y - x| < r$ lies in $K^c$.

The idea is to cover $K$ with sets that each stay away from $x$ by some distance. Finitely many of them suffice, and the smallest of their distances is the $r$ we need.

**Step 1: the sets.** For each natural number $n$ let
$$
U_n = \left\{y : \tfrac{1}{n + 1} < |y - x|\right\},
$$
the set of all numbers whose distance from $x$ is larger than $\tfrac{1}{n + 1}$. The larger $n$ is, the closer to $x$ the points of $U_n$ may be.

**Step 2: each $U_n$ is open.** Let $y \in U_n$ and put $\varepsilon = |y - x| - \tfrac{1}{n + 1}$, which is positive. Let $z$ be a real number with $|z - y| < \varepsilon$. Since $y - x = (y - z) + (z - x)$, [the triangle inequality](page:abs_triangle) gives
$$
|y - x| \le |y - z| + |z - x|.
$$
Here $|y - z| = |z - y|$, because a number and its negative have the same absolute value, and $|z - y| < \varepsilon$, so
$$
|z - x| \ge |y - x| - |y - z| > |y - x| - \varepsilon = \tfrac{1}{n + 1}.
$$
So $z \in U_n$. This shows that $U_n$ is an [open set](page:IsOpenSet).

**Step 3: the sets cover $K$.** Let $y \in K$. Since $x \notin K$, we have $y \ne x$, and so $|y - x| > 0$. By [the Archimedean property](page:archimedean), applied to $\tfrac{1}{|y - x|}$, there is a natural number $n$ with $\tfrac{1}{|y - x|} < n$. Then $\tfrac{1}{|y - x|} < n + 1$, and taking reciprocals of these positive numbers gives $\tfrac{1}{n + 1} < |y - x|$. So $y \in U_n$. Together with Step 2, this shows that the family $(U_n)$ is an [open cover](page:IsOpenCover) of $K$.

**Step 4: a finite subcover and the radius.** Since $K$ is [compact](page:IsCompactSet), there is a finite set $J$ of natural numbers such that every $y \in K$ lies in $U_n$ for some $n \in J$. Let $N$ be the largest element of $J$, or $N = 0$ if $J$ is empty. In both cases $n \le N$ for every $n \in J$. Let
$$
r = \tfrac{1}{N + 1},
$$
which is positive.

**Step 5: no point of $K$ is at distance less than $r$ from $x$.** Let $|y - x| < r$, and suppose that $y \in K$. By Step 4 there is an $n \in J$ with $y \in U_n$, so $\tfrac{1}{n + 1} < |y - x|$. Since $n \le N$, we also have $\tfrac{1}{N + 1} \le \tfrac{1}{n + 1}$. Together,
$$
r = \tfrac{1}{N + 1} \le \tfrac{1}{n + 1} < |y - x| < r,
$$
which is impossible. So $y \notin K$, that is, $y \in K^c$.

So $K^c$ is [open](page:IsOpenSet), and $K$ is [closed](page:IsClosedSet). $\blacksquare$
