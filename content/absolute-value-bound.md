---
lean: abs_lt_iff
title: Bounding an absolute value
area: Absolute value
approved: false
---
## Statement
The **absolute value** of a real number $x$ is $|x| = x$ if $x \ge 0$, and $|x| = -x$ if $x < 0$.

Let $x$ and $e$ be real numbers. Then
$$
|x| < e \quad \text{if and only if} \quad -e < x \text{ and } x < e.
$$

We do not need to assume $e > 0$. If $e \le 0$, both sides are false: the left side because $|x| \ge 0$, and the right side because $-e < x < e$ would give $-e < e$, that is, $e > 0$.

## Why it matters
An inequality of the form $|x - y| < e$ says that $x$ and $y$ are at distance less than $e$. This lemma lets us replace that inequality by two without absolute values, $-e < x - y$ and $x - y < e$, which can be added to other inequalities and rearranged. It also works in the other direction: to prove $|x - y| < e$, we can prove the two inequalities separately.

## Proof
The absolute value is defined by cases on the sign of $x$, so we treat the two cases separately. In each case we prove both directions.

### Case 1: $x \ge 0$
Here $|x| = x$, so the left side says $x < e$.

**Left to right.** Suppose $x < e$. This is the second inequality we want. For the first, $0 \le x$ and $x < e$ give $0 < e$, so $-e < 0$. Together with $0 \le x$ this gives $-e < x$.

**Right to left.** Suppose $-e < x$ and $x < e$. The second inequality is the left side.

### Case 2: $x < 0$
Here $|x| = -x$, so the left side says $-x < e$.

**Left to right.** Suppose $-x < e$. Multiplying by $-1$ reverses the inequality and gives $-e < x$, the first inequality we want. For the second, $x < 0$ gives $0 < -x$. Together with $-x < e$ this gives $0 < e$, and so $x < 0 < e$.

**Right to left.** Suppose $-e < x$ and $x < e$. Multiplying the first inequality by $-1$ gives $-x < e$, which is the left side.

One of the two cases always holds, so the equivalence is proved for every $x$. $\blacksquare$
