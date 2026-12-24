---
lean: sup_approx
title: Approximating the supremum
area: Real numbers
approved: false
---
## Statement
Let $S$ be a set of real numbers and let $s$ be a [supremum](page:IsSup) of $S$. Then for every $\varepsilon > 0$ there is an element $x \in S$ with
$$
s - \varepsilon < x.
$$

Since $s$ is an upper bound of $S$, this $x$ also satisfies $x \le s$. So $S$ has elements as close to $s$ as we like, even when $s$ itself is not in $S$. The element $x$ may depend on $\varepsilon$.

## Why it matters
The definition of supremum speaks about upper bounds; this lemma turns it into a statement about elements of $S$. The monotone convergence theorem uses it: when $s$ is the supremum of the terms of an increasing sequence, the lemma provides a term larger than $s - \varepsilon$, and every later term is then larger than $s - \varepsilon$ too.

## Proof
Let $\varepsilon > 0$. We argue by contradiction: suppose that no $x \in S$ satisfies $s - \varepsilon < x$.

**Step 1: $s - \varepsilon$ is an upper bound of $S$.** Let $x \in S$. By our supposition, $s - \varepsilon < x$ is false, so $x \le s - \varepsilon$. This holds for every $x \in S$, which is what it means for $s - \varepsilon$ to be an [upper bound](page:IsUpperBound) of $S$.

**Step 2: a contradiction.** By [the definition of supremum](page:IsSup), $s$ is less than or equal to every upper bound of $S$. Applied to the upper bound from Step 1, this gives $s \le s - \varepsilon$. Subtracting $s$ from both sides gives $0 \le -\varepsilon$, that is, $\varepsilon \le 0$. This contradicts $\varepsilon > 0$.

So the supposition is false, and there is an $x \in S$ with $s - \varepsilon < x$. $\blacksquare$
