---
lean: BoundedBelowSeq
title: Sequence bounded below
area: Sequences
approved: false
---
## Statement
Let $(a_n)$ be a sequence of real numbers. We say that $(a_n)$ is **bounded below** if there is a real number $m$ such that
$$
m \le a_n \quad \text{for every } n.
$$

The same $m$ has to work for all terms at once. It does not have to be the best possible: if $m$ works, so does every smaller number.

The condition restricts the terms only from below. The sequence $a_n = n$ is bounded below, with $m = 0$, although its terms become arbitrarily large. The sequence $a_n = -n$ is not bounded below: for every real number $m$ there is a natural number $n$ larger than $-m$, and then $-n < m$.

## Why it matters
The condition says that the terms cannot go arbitrarily far down. Any bound will do, so a rough estimate of the terms is enough to check it. For instance, a sequence whose terms are all positive is bounded below by $0$, whatever its terms are.
