---
lean: IsSubseq
title: Subsequence
area: Sequences
approved: false
---
## Statement
A subsequence of a sequence is what we get by keeping infinitely many of its terms, in their original order, and dropping the others. It is allowed to drop none.

To make this precise, we record the positions of the terms we keep. Let $(a_n)$ and $(b_n)$ be sequences of real numbers. We say that $(b_n)$ is a **subsequence** of $(a_n)$ if there is a [strictly increasing](page:StrictIndex) function $f$ from the natural numbers to the natural numbers such that
$$
b_n = a_{f(n)} \quad \text{for every } n.
$$

Here $f(n)$ is the position in $(a_n)$ of the term that becomes $b_n$. The function $f$ is required to be strictly increasing for two reasons:

- The kept terms stay in their original order, because a later term of $(b_n)$ comes from a later position in $(a_n)$.
- No position is used twice, so $(b_n)$ uses infinitely many positions of $(a_n)$. Without this requirement we could take $f(n) = 0$ for every $n$, and the constant sequence $a_0, a_0, a_0, \dots$ would count as a subsequence although it uses a single term.

The requirement concerns the positions, not the values: two kept terms may be equal if they stand at different positions.

For example, let $a_n = (-1)^n$. The function $f(n) = 2n$ gives $b_n = (-1)^{2n} = 1$, so the constant sequence $1, 1, 1, \dots$ is a subsequence of $1, -1, 1, -1, \dots$.

For a non-example, let $a_n = n$. The sequence $1, 0, 2, 3, 4, \dots$, which exchanges the first two terms and leaves the others in place, is not a subsequence of $(a_n)$. Each number occurs in $(a_n)$ only once, at the position equal to its value, so we would need $f(0) = 1$ and $f(1) = 0$, and this $f$ is not strictly increasing.

## Why it matters
A sequence may behave irregularly as a whole and still contain a regular part. In the example above, the sequence $1, -1, 1, -1, \dots$ does not converge, but the subsequence of its terms at even positions is constant. The notion of a subsequence lets us state and prove facts about such a part, which is again a sequence, so every definition and theorem about sequences applies to it.
