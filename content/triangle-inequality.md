---
lean: abs_triangle
title: The triangle inequality
area: Absolute value
approved: false
---
## Statement
For all real numbers $a$ and $b$,
$$
|a + b| \le |a| + |b|.
$$

Here $|x|$ is the absolute value of $x$: it equals $x$ if $x \ge 0$, and $-x$ if $x < 0$. The inequality can be strict: for $a = 1$ and $b = -1$ the left side is $0$ and the right side is $2$.

## Why it matters
Read $|x - y|$ as the distance between $x$ and $y$. Since $x - y = (x - z) + (z - y)$, the theorem gives $|x - y| \le |x - z| + |z - y|$: if $x$ and $y$ are both close to $z$, they are close to each other. We will use this to prove that a sequence has at most one limit, and the inequality is also the tool for showing that a convergent sequence is bounded.

## Proof
We first compare a number with its absolute value, and then split into cases on the sign of $a + b$.

**Step 1: $x \le |x|$ and $-x \le |x|$ for every real number $x$.** If $x \ge 0$, then $|x| = x$. The first inequality is an equality, and the second holds because $-x \le 0 \le x$. If $x < 0$, then $|x| = -x$. The first inequality holds because $x < 0 < -x$, and the second is an equality.

**Step 2: the two cases.** Exactly one of $a + b \ge 0$ and $a + b < 0$ holds.

### Case 1: $a + b \ge 0$
Here $|a + b| = a + b$. By Step 1, $a \le |a|$ and $b \le |b|$. Adding these two inequalities gives
$$
|a + b| = a + b \le |a| + |b|.
$$

### Case 2: $a + b < 0$
Here $|a + b| = -(a + b) = (-a) + (-b)$. By Step 1, $-a \le |a|$ and $-b \le |b|$. Adding these two inequalities gives
$$
|a + b| = (-a) + (-b) \le |a| + |b|.
$$

The inequality holds in both cases. $\blacksquare$
