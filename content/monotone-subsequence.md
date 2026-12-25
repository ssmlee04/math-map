---
lean: exists_monotone_subseq
title: Every sequence has a monotone subsequence
area: Sequences
approved: false
---
## Statement
Let $(a_n)$ be any sequence of real numbers. Then $(a_n)$ has a [subsequence](page:IsSubseq) that is [increasing](page:Increasing) or [decreasing](page:Decreasing).

A sequence that is increasing or decreasing is called **monotone**, so the statement says that every sequence of real numbers has a monotone subsequence. As in the definitions of increasing and decreasing, neighbouring terms of the subsequence may be equal.

Nothing is assumed about $(a_n)$; in particular, it need not be bounded. The theorem does not say which of the two kinds occurs, and both may. For example, let $a_n = (-1)^n n$, whose terms are $0, -1, 2, -3, 4, -5, \dots$. The terms at even positions, $0, 2, 4, \dots$, form an increasing subsequence, and the terms at odd positions, $-1, -3, -5, \dots$, form a decreasing one.

## Why it matters
The terms of a sequence can go up and down without any pattern. The theorem says that such a sequence still contains a subsequence whose terms move in one direction only. Whatever is known about increasing and decreasing sequences then applies to that subsequence, even if the sequence itself is neither.

The proof only compares terms with each other. It does no arithmetic with them and does not use the completeness of the real numbers, so the same argument works for sequences of rational numbers.

## Proof
We call a natural number $n$ a **peak** of the sequence $(a_n)$ if
$$
a_m \le a_n \quad \text{for every } m \ge n.
$$
So $n$ is a peak if no term after $a_n$ is larger than $a_n$. A peak is an index, not a term. In a decreasing sequence every index is a peak; the sequence $a_n = n$ has no peaks.

One of the following two cases holds, because the second is the negation of the first:

- For every natural number $M$ there is a peak $n \ge M$.
- There is a natural number $N$ such that no $n \ge N$ is a peak.

In the first case we find a decreasing subsequence, and in the second an increasing one.

### Case 1: there are peaks beyond every index
The idea is to list peaks, each one further out than the one before.

**The choice.** By the assumption of this case, for every natural number $M$ there is at least one peak $n \ge M$. We choose one and call it $g(M)$. So $g(M)$ is a peak and $g(M) \ge M$.

**The indices.** We define $f(0), f(1), f(2), \dots$ one after the other. We start with the peak $f(0) = g(0)$. Once $f(k)$ is known, we set
$$
f(k + 1) = g(f(k) + 1),
$$
which is a peak at position $f(k) + 1$ or later. Each value is determined by the one before it, so this defines $f(k)$ for every natural number $k$.

**The subsequence.** For every $k$,
$$
f(k + 1) = g(f(k) + 1) \ge f(k) + 1 > f(k),
$$
so $f$ is [strictly increasing](page:StrictIndex). Let $b_k = a_{f(k)}$ for every $k$. By [the definition of a subsequence](page:IsSubseq), $(b_k)$ is a subsequence of $(a_n)$.

**It is decreasing.** Let $k$ be any natural number. Every value of $f$ is a value of $g$, so $f(k)$ is a peak. Since $f(k + 1) \ge f(k)$, the definition of a peak, with $n = f(k)$ and $m = f(k + 1)$, gives
$$
b_{k+1} = a_{f(k+1)} \le a_{f(k)} = b_k.
$$
So $(b_k)$ is [decreasing](page:Decreasing).

### Case 2: there are no peaks from some index on
Let $N$ be a natural number such that no $n \ge N$ is a peak. The idea is to start at $N$ and to move again and again to a later term that is larger.

**The choice.** We claim that for every $n \ge N$ there is an index $m > n$ with $a_m > a_n$. Since $n$ is not a peak, the inequality $a_m \le a_n$ fails for some $m \ge n$. For this $m$ we have $a_m > a_n$. In particular $m \ne n$, because $a_n > a_n$ is false. So $m > n$, which proves the claim. For every $n \ge N$ we choose one such $m$ and call it $h(n)$. So $h(n) > n$ and $a_{h(n)} > a_n$.

**The indices.** We start with $f(0) = N$. Once $f(k)$ is known, we set
$$
f(k + 1) = h(f(k)).
$$
The index $h(n)$ was chosen only for $n \ge N$, so we have to check that $f(k) \ge N$ at every stage. We do this by induction on $k$. At the start, $f(0) = N$. If $f(k) \ge N$, then $h(f(k))$ is available, and $f(k + 1) = h(f(k)) > f(k) \ge N$. So the construction never stops, and it defines $f(k) \ge N$ for every natural number $k$.

**The subsequence.** For every $k$ we have $f(k + 1) = h(f(k)) > f(k)$, so $f$ is [strictly increasing](page:StrictIndex). Let $b_k = a_{f(k)}$ for every $k$. By [the definition of a subsequence](page:IsSubseq), $(b_k)$ is a subsequence of $(a_n)$.

**It is increasing.** Let $k$ be any natural number. The choice of $h$, with $n = f(k)$, gives
$$
b_k = a_{f(k)} < a_{h(f(k))} = a_{f(k+1)} = b_{k+1}.
$$
In particular $b_k \le b_{k+1}$, so $(b_k)$ is [increasing](page:Increasing).

In both cases $(a_n)$ has a subsequence that is increasing or decreasing. $\blacksquare$
