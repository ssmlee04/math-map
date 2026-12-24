---
lean: IsUpperBound
title: Upper bound
area: Real numbers
approved: false
---
## Statement
Let $S$ be a set of real numbers and let $b$ be a real number. We say that $b$ is an **upper bound** of $S$ if
$$
x \le b \quad \text{for every } x \in S.
$$

The number $b$ may belong to $S$, but it does not have to. For example, $1$ is an upper bound of $\{x : 0 \le x \le 1\}$, which contains $1$, and also of $\{x : 0 \le x < 1\}$, which does not.

A set with one upper bound has many: if $b$ is an upper bound of $S$ and $b \le c$, then $c$ is also an upper bound of $S$. Other sets have none. For example, no real number $b$ is an upper bound of $\mathbb{R}$ itself, because $b + 1$ is a real number larger than $b$.

If $S$ is empty, the condition asks nothing, so every real number is an upper bound of the empty set.

## Why it matters
The supremum of a set is defined as its smallest upper bound, so this definition comes first. Upper bounds are also the hypothesis of the least upper bound property: a nonempty set of real numbers needs only one upper bound, however crude, to be guaranteed a supremum.
