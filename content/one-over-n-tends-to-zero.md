---
lean: inv_nat_converges
title: The sequence 1/(n+1) converges to 0
area: Sequences
approved: false
---
## Statement
The sequence with terms
$$
a_n = \frac{1}{n + 1}, \qquad n = 0, 1, 2, \dots,
$$
[converges to](page:ConvergesTo) $0$.

The terms are $1, \tfrac12, \tfrac13, \dots$. We write $n + 1$ in the denominator because our sequences start at $n = 0$, where $\tfrac{1}{n}$ would not be defined.

## Why it matters
The result gives a concrete sequence of positive numbers that eventually stays below any given $\varepsilon > 0$. Its proof shows in a simple case how to argue from the definition of a limit: $\varepsilon$ is given, and we have to produce $N$. It also shows where the Archimedean property enters. Without natural numbers larger than $\tfrac{1}{\varepsilon}$, the terms could not become smaller than $\varepsilon$.

## Proof
Let $\varepsilon > 0$. By [the definition of a limit](page:ConvergesTo), we have to find an $N$ such that $|a_n - 0| < \varepsilon$ for every $n \ge N$.

**Step 1: the choice of $N$.** We want $\tfrac{1}{n + 1} < \varepsilon$, which will follow once $n + 1$ is larger than $\tfrac{1}{\varepsilon}$. By [the Archimedean property](page:archimedean), applied to the real number $\tfrac{1}{\varepsilon}$, there is a natural number $N$ with $\tfrac{1}{\varepsilon} < N$.

**Step 2: this $N$ works.** Let $n \ge N$. Then
$$
\frac{1}{\varepsilon} < N \le n < n + 1.
$$
Multiplying $\tfrac{1}{\varepsilon} < n + 1$ by the positive number $\varepsilon$ gives $1 < \varepsilon (n + 1)$. Dividing this by $n + 1$, which is positive because $n \ge 0$, gives
$$
\frac{1}{n + 1} < \varepsilon.
$$

**Step 3: the absolute value.** Since $n + 1 > 0$, the number $\tfrac{1}{n + 1}$ is positive, so it equals its own absolute value. With Step 2,
$$
|a_n - 0| = \left| \frac{1}{n + 1} \right| = \frac{1}{n + 1} < \varepsilon.
$$

This holds for every $n \ge N$, and $\varepsilon > 0$ was arbitrary, so $(a_n)$ converges to $0$. $\blacksquare$
