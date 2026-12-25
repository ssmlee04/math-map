---
lean: converges_neg
title: The limit of the negative
area: Sequences
approved: false
---
## Statement
Let $(a_n)$ be a sequence of real numbers that [converges to](page:ConvergesTo) the real number $L$. Then the sequence $(-a_n)$ converges to $-L$.

For example, the sequence $a_n = \tfrac{n}{n + 1}$ converges to $1$, so the sequence $-\tfrac{n}{n + 1}$ converges to $-1$.

## Why it matters
Changing the sign of every term changes the sign of the limit and nothing else. Changing signs also reverses inequalities: an upper bound becomes a lower bound, and terms that go up become terms that go down. So a statement about limits that involves inequalities in one direction can often be carried over to the other direction by applying it to the sequence of negatives, without repeating its proof.

## Proof
Let $\varepsilon > 0$. We have to find an $N$ such that $|-a_n - (-L)| < \varepsilon$ for every $n \ge N$.

Since $(a_n)$ [converges to](page:ConvergesTo) $L$, there is an $N$ such that $|a_n - L| < \varepsilon$ for every $n \ge N$. We show that the same $N$ works for $(-a_n)$.

Let $n \ge N$. By [the lemma on bounding an absolute value](page:abs_lt_iff), the inequality $|a_n - L| < \varepsilon$ gives
$$
-\varepsilon < a_n - L \quad \text{and} \quad a_n - L < \varepsilon.
$$
Multiplying both inequalities by $-1$ reverses them. Since $-(a_n - L) = -a_n - (-L)$, we get
$$
-a_n - (-L) < \varepsilon \quad \text{and} \quad -\varepsilon < -a_n - (-L).
$$
By [the same lemma](page:abs_lt_iff), used in the other direction, $|-a_n - (-L)| < \varepsilon$.

This holds for every $n \ge N$, and $\varepsilon > 0$ was arbitrary, so $(-a_n)$ [converges to](page:ConvergesTo) $-L$. $\blacksquare$
