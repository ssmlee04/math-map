---
lean: limit_unique
title: Limits are unique
area: Sequences
approved: false
---
## Statement
Let $(a_n)$ be a sequence of real numbers. If $(a_n)$ [converges to](page:ConvergesTo) $L$ and also [converges to](page:ConvergesTo) $M$, then $L = M$.

## Why it matters
The definition speaks of *a* limit. This theorem lets us say *the* limit of a convergent sequence and write $\lim_{n \to \infty} a_n$ for it. It also gives a way to prove that two numbers are equal: show that the same sequence converges to both.

## Proof
We argue by contradiction: suppose that $L \ne M$. The idea is that a term $a_n$ far enough along is close to both $L$ and $M$, which forces $L$ and $M$ to be closer to each other than they are.

**Step 1: the choice of $\varepsilon$.** Since $L \ne M$, the number $L - M$ is either negative or positive. In the first case $|L - M| = -(L - M) > 0$, and in the second $|L - M| = L - M > 0$. So $|L - M| > 0$, and we may put
$$
\varepsilon = \frac{|L - M|}{2} > 0.
$$
We choose half the distance because two distances smaller than $\varepsilon$ then add up to less than $|L - M|$.

**Step 2: a term close to both.** By [the definition of a limit](page:ConvergesTo), applied to $L$ and this $\varepsilon$, there is an $N_1$ with $|a_n - L| < \varepsilon$ for every $n \ge N_1$. Applied to $M$ and the same $\varepsilon$, it gives an $N_2$ with $|a_n - M| < \varepsilon$ for every $n \ge N_2$. Let $n$ be the larger of $N_1$ and $N_2$. Then $n \ge N_1$ and $n \ge N_2$, so
$$
|a_n - L| < \varepsilon \quad \text{and} \quad |a_n - M| < \varepsilon.
$$

**Step 3: reversing the first difference.** We need the first inequality with $L - a_n$ in place of $a_n - L$. By [the lemma on bounding an absolute value](page:abs_lt_iff), $|a_n - L| < \varepsilon$ gives $-\varepsilon < a_n - L$ and $a_n - L < \varepsilon$. Multiplying both by $-1$ gives $L - a_n < \varepsilon$ and $-\varepsilon < L - a_n$. By the same lemma, read in the other direction, $|L - a_n| < \varepsilon$.

**Step 4: a contradiction.** Since $L - M = (L - a_n) + (a_n - M)$, [the triangle inequality](page:abs_triangle) gives
$$
|L - M| \le |L - a_n| + |a_n - M|.
$$
By Steps 2 and 3, the right side is less than $\varepsilon + \varepsilon = |L - M|$. So $|L - M| < |L - M|$, which is impossible.

So the supposition is false, and $L = M$. $\blacksquare$
