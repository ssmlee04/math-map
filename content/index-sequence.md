---
lean: StrictIndex
title: Strictly increasing indices
area: Sequences
approved: false
---
## Statement
Let $f$ be a function that assigns a natural number $f(n)$ to every natural number $n = 0, 1, 2, \dots$. We say that $f$ is **strictly increasing** if
$$
f(n) < f(n + 1) \quad \text{for every } n.
$$

Think of the values $f(0), f(1), f(2), \dots$ as a list of indices, that is, of positions in a sequence. The condition says that each index in the list is larger than the one before it. So the list never goes back and never repeats an index. It may skip indices.

For example, $f(n) = 2n$ is strictly increasing, since $2n < 2n + 2 = 2(n + 1)$. It lists the even numbers $0, 2, 4, \dots$ and skips the odd ones. The list $0, 0, 1, 1, 2, 2, \dots$, in which every natural number occurs twice, does not come from a strictly increasing function: its first two values are $f(0) = 0$ and $f(1) = 0$, and $0 < 0$ is false.

## Why it matters
A strictly increasing $f$ selects infinitely many positions and lists them in their natural order. The definition compares only neighbouring values, which makes it easy to check.

The values of $f$ are natural numbers, so each one exceeds the one before it by at least $1$. Since $f(0) \ge 0$, it follows that $f(n) \ge n$ for every $n$. So the selected positions go beyond every given position.
