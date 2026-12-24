---
lean: Increasing
title: Increasing sequence
area: Sequences
approved: false
---
## Statement
Let $(a_n)$ be a sequence of real numbers. We say that $(a_n)$ is **increasing** if
$$
a_n \le a_{n+1} \quad \text{for every } n.
$$

The inequality is not strict, so consecutive terms may be equal. In particular, a constant sequence is increasing in this sense. Some books call such sequences *nondecreasing* and keep the word *increasing* for the strict inequality $a_n < a_{n+1}$.

For example, the sequence $a_n = \tfrac{n}{n + 1}$, whose terms are $0, \tfrac12, \tfrac23, \dots$, is increasing: since $a_n = 1 - \tfrac{1}{n + 1}$, passing from $n$ to $n + 1$ makes the subtracted fraction smaller. The sequence $a_n = (-1)^n$ is not increasing, because $a_0 = 1$ and $a_1 = -1$.

## Why it matters
The definition compares each term only with the next one, which makes it easy to check. It is one of the two hypotheses of the monotone convergence theorem. An increasing sequence cannot go back down, so the only way it can fail to converge is by growing beyond every bound.
