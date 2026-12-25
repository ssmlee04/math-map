---
lean: SeqBounded
title: Bounded sequence
area: Sequences
approved: false
---
## Statement
Let $(a_n)$ be a sequence of real numbers. We say that $(a_n)$ is **bounded** if there is a real number $M$ such that
$$
|a_n| \le M \quad \text{for every } n.
$$

The same $M$ has to work for all terms at once. Since $|a_n| \le M$ means $-M \le a_n \le M$, a bounded sequence is one whose terms all lie in a single interval $[-M, M]$. In particular, its terms can be neither arbitrarily large nor arbitrarily far below $0$.

For example, the sequence $a_n = (-1)^n$ is bounded, with $M = 1$. The sequence $a_n = n$ is not: for every real number $M$ there is a natural number larger than $M$.

## Why it matters
Boundedness gives one number that controls the size of every term, so an estimate can use the same constant for all $n$. It does not say that the terms approach any particular number: $(-1)^n$ is bounded but does not converge.
