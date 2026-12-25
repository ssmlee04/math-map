---
lean: heine_borel
title: The Heine–Borel theorem
area: Topology of the real line
approved: false
goal: true
---
## Statement
Let $K$ be a set of real numbers. Then $K$ is [compact](page:IsCompactSet) if and only if $K$ is [closed](page:IsClosedSet) and [bounded](page:IsBoundedSet).

Neither of the two conditions is enough alone:

- The interval $\{x : 0 < x < 1\}$ is bounded but not closed, so it is not compact.
- The set $\mathbb{R}$ is closed but not bounded, so it is not compact.

For an example of a compact set, take $K = \{x : 0 \le x \le 1 \text{ or } 2 \le x \le 3\}$. It is bounded, with $M = 3$. It is closed: a point $x \notin K$ satisfies $x < 0$, or $1 < x < 2$, or $x > 3$, and in each case the distance from $x$ to the nearest of the numbers $0, 1, 2, 3$ is positive, and no point of $K$ is closer to $x$ than that. So $K$ is compact.

## Why it matters
The definition of a compact set speaks about all open covers of the set, and it is hard to check directly. The theorem replaces it by two conditions that involve no covers. To be bounded, a set needs one number that bounds the absolute value of all its points; to be closed, it must contain every number that its points come arbitrarily close to. Both can often be read off from the description of the set.

The equivalence can be used in both directions. A set that we recognise as closed and bounded has a finite subcover for every open cover. A set that is known to be compact for some other reason is closed and bounded.

## Proof
We prove the two directions separately.

### A compact set is closed and bounded
Let $K$ be [compact](page:IsCompactSet). Then $K$ is [closed](page:IsClosedSet), because [compact sets are closed](page:compact_closed), and it is [bounded](page:IsBoundedSet), because [compact sets are bounded](page:compact_bounded).

### A closed and bounded set is compact
Let $K$ be [closed](page:IsClosedSet) and [bounded](page:IsBoundedSet). The idea is to put $K$ inside a closed bounded interval, which is compact.

**The interval.** Since $K$ is bounded, there is a real number $M$ such that $|x| \le M$ for every $x \in K$. Let $B = \max(M, 0)$. Then $B \ge 0$, so $-B \le B$. We take the maximum with $0$ because, if $K$ is empty, the number $M$ could be negative.

**It contains $K$.** Let $x \in K$. Then $|x| \le M \le B$. Since $x \le |x|$ and $-|x| \le x$, we get
$$
-B \le -|x| \le x \le |x| \le B.
$$
So $K \subseteq \{x : -B \le x \text{ and } x \le B\}$.

**Conclusion.** Since $-B \le B$, the interval $\{x : -B \le x \text{ and } x \le B\}$ is compact, because [closed bounded intervals are compact](page:closed_interval_compact). The set $K$ is a closed subset of it, and [a closed subset of a compact set is compact](page:compact_of_closed_subset). So $K$ is [compact](page:IsCompactSet). $\blacksquare$
