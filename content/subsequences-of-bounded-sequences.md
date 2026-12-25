---
lean: subseq_bounded
title: A subsequence of a bounded sequence is bounded
area: Sequences
approved: false
---
## Statement
Let $(a_n)$ be a [bounded](page:SeqBounded) sequence of real numbers. Then every [subsequence](page:IsSubseq) of $(a_n)$ is bounded.

The converse is false: a sequence with a bounded subsequence need not be bounded. The sequence $0, 1, 0, 2, 0, 3, \dots$ is not bounded, but its terms at even positions form the constant sequence $0, 0, 0, \dots$.

## Why it matters
Boundedness is not lost when we pass to a subsequence, so it does not have to be checked again. The proof shows more: a number that bounds the absolute values of all terms of the sequence does the same for every subsequence, so one bound serves them all.

## Proof
Let $(b_n)$ be a subsequence of $(a_n)$. Since $(a_n)$ is [bounded](page:SeqBounded), there is a real number $M$ such that $|a_k| \le M$ for every $k$. By [the definition of a subsequence](page:IsSubseq), there is a function $f$ from the natural numbers to the natural numbers such that $b_n = a_{f(n)}$ for every $n$. The definition also says that $f$ is [strictly increasing](page:StrictIndex), but we do not need this here.

Let $n$ be any natural number. The bound on $|a_k|$ holds for every $k$, in particular for $k = f(n)$, so
$$
|b_n| = |a_{f(n)}| \le M.
$$

The number $M$ does not depend on $n$, so $(b_n)$ is [bounded](page:SeqBounded). $\blacksquare$
