---
lean: ConvergesTo
title: Limit of a sequence
area: Sequences
approved: false
---
## Statement
A **sequence** of real numbers assigns a real number $a_n$ to every natural number $n = 0, 1, 2, \dots$. Let $(a_n)$ be a sequence and let $L$ be a real number. We say that $(a_n)$ **converges to** $L$, or that $L$ is a **limit** of $(a_n)$, if for every $\varepsilon > 0$ there is a natural number $N$ such that
$$
|a_n - L| < \varepsilon \quad \text{for every } n \ge N.
$$

Read $|a_n - L|$ as the distance between $a_n$ and $L$. The definition says that, whatever positive tolerance $\varepsilon$ is given, all terms from some index $N$ on lie within that tolerance of $L$. The order of the choices matters: $\varepsilon$ is given first, and $N$ may depend on it. A smaller $\varepsilon$ usually needs a larger $N$.

For example, if $a_n = L$ for every $n$, then $(a_n)$ converges to $L$: every distance $|a_n - L|$ is $0$, so $N = 0$ works for every $\varepsilon$.

The first terms of a sequence have no influence on its limits. If two sequences agree from some index on, then one converges to $L$ exactly when the other does, because we can always replace $N$ by a larger number.

## Why it matters
The definition turns the idea that the terms approach $L$ into a condition on inequalities, which can be proved or disproved. To prove that a sequence converges to $L$, we take an arbitrary $\varepsilon > 0$ and find an $N$ that works. To use the fact that a sequence converges to $L$, we choose an $\varepsilon$ that suits us and receive an $N$ in return.
