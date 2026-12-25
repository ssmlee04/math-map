---
lean: monotone_convergence_decreasing
title: Monotone convergence for decreasing sequences
area: Sequences
approved: false
---
## Statement
Let $(a_n)$ be a sequence of real numbers. If $(a_n)$ is [decreasing](page:Decreasing) and [bounded below](page:BoundedBelowSeq), then it is [convergent](page:Converges).

Both hypotheses are needed. The sequence $a_n = -n$ is decreasing but not bounded below, and it does not converge. The sequence $a_n = (-1)^n$ is bounded below but not decreasing, and it does not converge either.

## Why it matters
The theorem proves that a limit exists from two properties of the terms, without our having to know the limit in advance. For instance, a decreasing sequence of positive numbers always converges, because $0$ is a lower bound. The theorem does not say what the limit is: a lower bound need not be the limit, and the limit of a decreasing sequence of positive numbers may be larger than $0$.

## Proof
Let $(a_n)$ be decreasing and bounded below. The idea is to change the sign of every term. This turns $(a_n)$ into an increasing sequence that is bounded above, to which [the monotone convergence theorem](page:monotone_convergence) applies. Let $b_n = -a_n$ for every $n$.

**Step 1: $(b_n)$ is increasing.** Let $n$ be any natural number. Since $(a_n)$ is [decreasing](page:Decreasing), $a_{n+1} \le a_n$. Multiplying by $-1$ reverses the inequality and gives $-a_n \le -a_{n+1}$, that is, $b_n \le b_{n+1}$. So $(b_n)$ is [increasing](page:Increasing).

**Step 2: $(b_n)$ is bounded above.** Since $(a_n)$ is [bounded below](page:BoundedBelowSeq), there is a real number $m$ such that $m \le a_n$ for every $n$. Multiplying by $-1$ gives $b_n = -a_n \le -m$ for every $n$. So $(b_n)$ is [bounded above](page:BoundedAboveSeq), with the bound $-m$.

**Step 3: back to $(a_n)$.** By Steps 1 and 2 and [the monotone convergence theorem](page:monotone_convergence), $(b_n)$ is [convergent](page:Converges), so there is a real number $L$ such that $(b_n)$ [converges to](page:ConvergesTo) $L$. By [the lemma on the limit of the negative](page:converges_neg), the sequence $(-b_n)$ converges to $-L$. Since $-b_n = -(-a_n) = a_n$ for every $n$, this sequence is $(a_n)$ itself. So $(a_n)$ converges to $-L$, and by [the definition of convergence](page:Converges) it is convergent. $\blacksquare$
