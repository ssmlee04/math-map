---
lean: Converges
title: Convergent sequence
area: Sequences
approved: false
---
## Statement
Let $(a_n)$ be a sequence of real numbers. We say that $(a_n)$ is **convergent**, or that it **converges**, if there is a real number $L$ such that $(a_n)$ [converges to](page:ConvergesTo) $L$.

Not every sequence is convergent. Take $a_n = (-1)^n$, whose terms are $1, -1, 1, -1, \dots$, and suppose it converged to some $L$. Use $\varepsilon = 1$ in the definition of a limit. From some index on, every term is at distance less than $1$ from $L$. Both values $1$ and $-1$ occur after that index, so $|1 - L| < 1$ and $|-1 - L| < 1$. The first inequality gives $1 - L < 1$, that is, $L > 0$. The second gives $1 + L < 1$, that is, $L < 0$. No number $L$ satisfies both.

## Why it matters
This definition lets us say that a sequence has a limit without naming the limit. That is the form of the conclusion of the monotone convergence theorem, which proves that certain sequences converge without giving a formula for the limit. It is also the hypothesis of the theorem that convergent sequences are bounded, where the value of the limit plays no role in the conclusion.
