---
lean: increasing_le
title: Increasing sequences preserve order
area: Sequences
approved: false
---
## Statement
Let $(a_n)$ be an [increasing](page:Increasing) sequence of real numbers, and let $m$ and $n$ be natural numbers with $m \le n$. Then
$$
a_m \le a_n.
$$

## Why it matters
The definition of an increasing sequence compares neighbouring terms only. This lemma compares any two terms. The monotone convergence theorem uses it in this form: once one term is larger than some number, all later terms are larger than that number too.

## Proof
The idea is to go from $a_m$ to $a_n$ one step at a time. We use induction on the number of steps, that is, on the gap between the two indices.

**Step 1: the claim for every gap.** Fix $m$. We claim that $a_m \le a_{m+k}$ for every natural number $k$, and prove it by induction on $k$.

- For $k = 0$ the claim is $a_m \le a_m$, which is true.
- Suppose $a_m \le a_{m+k}$. By [the definition of an increasing sequence](page:Increasing), applied to the index $m + k$, we have $a_{m+k} \le a_{m+k+1}$. The two inequalities together give $a_m \le a_{m+k+1}$, which is the claim for $k + 1$.

**Step 2: the given indices.** Since $m \le n$, there is a natural number $k$ with $n = m + k$. Step 1 for this $k$ gives $a_m \le a_{m+k} = a_n$. $\blacksquare$
