---
lean: IsClosedSet
title: Closed set
area: Topology of the real line
approved: false
---
## Statement
Let $F$ be a set of real numbers. Its **complement** $F^c$ is the set of all real numbers that do not belong to $F$. We say that $F$ is **closed** if its complement $F^c$ is [open](page:IsOpenSet).

Written out, this says that for every $x \notin F$ there is an $\varepsilon > 0$ such that no point of $F$ is at distance less than $\varepsilon$ from $x$.

For example, a set $\{c\}$ with a single element is closed. If $x \notin \{c\}$, then $x \ne c$, so $\varepsilon = |c - x|$ is positive. The only point of the set, $c$, is at distance exactly $\varepsilon$ from $x$, and so not at distance less than $\varepsilon$.

For a non-example, let $S = \{x : 0 \le x < 1\}$. The number $1$ does not belong to $S$, but there are points of $S$ as close to it as we like. Indeed, let $\varepsilon > 0$, let $\delta$ be the smaller of $\varepsilon$ and $1$, and take $y = 1 - \tfrac{\delta}{2}$. Since $0 < \delta \le 1$, we have $\tfrac{1}{2} \le y < 1$, so $y \in S$. Its distance from $1$ is $\tfrac{\delta}{2}$, which is less than $\varepsilon$. So no $\varepsilon$ works for the point $1$, and $S$ is not closed.

"Closed" does not mean "not open":

- A set can be neither. The set $S$ above is not closed, and it is not open either: $0 \in S$, but for every $\varepsilon > 0$ the negative number $-\tfrac{\varepsilon}{2}$ is at distance less than $\varepsilon$ from $0$ and is not in $S$.
- A set can be both. The set $\mathbb{R}$ and the empty set are both open, and each is the complement of the other, so both are also closed.

## Why it matters
A closed set contains every number that its points come arbitrarily close to. To see this, suppose that for every $\varepsilon > 0$ some point of the closed set $F$ is at distance less than $\varepsilon$ from $x$. Then $x$ must belong to $F$, because a number outside $F$ has an $\varepsilon$ for which there is no such point. So approximating a number by points of a closed set does not lead out of the set.
