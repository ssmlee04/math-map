---
lean: Decreasing
title: Decreasing sequence
area: Sequences
approved: false
---
## Statement
Let $(a_n)$ be a sequence of real numbers. We say that $(a_n)$ is **decreasing** if
$$
a_{n+1} \le a_n \quad \text{for every } n.
$$

The inequality is not strict, so consecutive terms may be equal. In particular, a constant sequence is decreasing in this sense. Some books call such sequences *nonincreasing* and keep the word *decreasing* for the strict inequality $a_{n+1} < a_n$.

For example, the sequence $a_n = \tfrac{1}{n + 1}$, whose terms are $1, \tfrac12, \tfrac13, \dots$, is decreasing, because passing from $n$ to $n + 1$ makes the denominator larger. The sequence $a_n = (-1)^n$ is not decreasing, because $a_1 = -1$ and $a_2 = 1$.

## Why it matters
The definition compares each term only with the next one, which makes it easy to check. It still restricts the sequence as a whole: the terms never go back up, so once a term is smaller than some number, the terms after it are too. In particular, no term is larger than the first one, $a_0$.
