---
lean: BoundedAboveSeq
title: Sequence bounded above
area: Sequences
approved: false
---
## Statement
Let $(a_n)$ be a sequence of real numbers. We say that $(a_n)$ is **bounded above** if there is a real number $M$ such that
$$
a_n \le M \quad \text{for every } n.
$$

The same $M$ has to work for all terms at once. It does not have to be the best possible: if $M$ works, so does every larger number.

The condition restricts the terms only from above. The sequence $a_n = -n$ is bounded above, with $M = 0$, although its terms go arbitrarily far below $0$. The sequence $a_n = n$ is not bounded above, because for every real number $M$ there is a natural number larger than $M$.

## Why it matters
This is the second hypothesis of the monotone convergence theorem, next to the hypothesis that the sequence is increasing. It says that the set of terms of the sequence has an upper bound, which is what we need to know before we can speak of the supremum of that set.
