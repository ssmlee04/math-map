---
lean: bounded_above_below
title: A bounded sequence is bounded above and below
area: Sequences
approved: false
---
## Statement
Let $(a_n)$ be a [bounded](page:SeqBounded) sequence of real numbers. Then $(a_n)$ is [bounded above](page:BoundedAboveSeq) and [bounded below](page:BoundedBelowSeq).

One of the two bounds alone does not make a sequence bounded: the sequence $a_n = n$ is bounded below by $0$, but it is not bounded.

## Why it matters
A bound on the absolute values $|a_n|$ is a single inequality that controls the terms on both sides. This lemma separates it into two statements, one for each side, so that a bounded sequence satisfies any hypothesis that asks for a bound on one side only.

## Proof
Since $(a_n)$ is [bounded](page:SeqBounded), there is a real number $M$ such that $|a_n| \le M$ for every $n$. We show that $M$ is a bound above and $-M$ is a bound below. Both parts use the fact that every real number $x$ satisfies $-|x| \le x \le |x|$.

**Bounded above.** Let $n$ be any natural number. Then
$$
a_n \le |a_n| \le M.
$$
The number $M$ does not depend on $n$, so $(a_n)$ is [bounded above](page:BoundedAboveSeq).

**Bounded below.** Let $n$ be any natural number. Multiplying $|a_n| \le M$ by $-1$ reverses the inequality and gives $-M \le -|a_n|$. Hence
$$
-M \le -|a_n| \le a_n.
$$
The number $-M$ does not depend on $n$, so $(a_n)$ is [bounded below](page:BoundedBelowSeq). $\blacksquare$
