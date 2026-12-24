---
lean: sup_unique
title: The supremum is unique
area: Real numbers
approved: false
---
## Statement
Let $S$ be a set of real numbers. If $s$ and $t$ are both [suprema](page:IsSup) of $S$, then $s = t$.

## Why it matters
The definition speaks of *a* supremum. This lemma lets us say *the* supremum of $S$ and write $\sup S$ for it, whenever one exists. It also gives a way to prove that two numbers are equal: show that each of them is a supremum of the same set.

## Proof
By [the definition of supremum](page:IsSup), each of $s$ and $t$ has two properties: it is an [upper bound](page:IsUpperBound) of $S$, and it is less than or equal to every upper bound of $S$. We use the second property of one number together with the first property of the other.

**Step 1: $s \le t$.** Since $t$ is a supremum of $S$, it is an upper bound of $S$. Since $s$ is a supremum of $S$, it is less than or equal to every upper bound of $S$, and in particular $s \le t$.

**Step 2: $t \le s$.** Since $s$ is a supremum of $S$, it is an upper bound of $S$. Since $t$ is a supremum of $S$, it is less than or equal to every upper bound of $S$, and in particular $t \le s$.

**Conclusion.** We have $s \le t$ and $t \le s$. By antisymmetry of $\le$, it follows that $s = t$. $\blacksquare$
