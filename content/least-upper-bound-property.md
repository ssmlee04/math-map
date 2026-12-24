---
lean: lub_property
title: The least upper bound property
area: Real numbers
approved: false
---
## Statement
Let $S$ be a set of real numbers. If $S$ is nonempty and has an [upper bound](page:IsUpperBound), then $S$ has a [supremum](page:IsSup): there is a real number $s$ that is a supremum of $S$.

Both hypotheses are needed. If $S$ has no upper bound, it has no supremum, because a supremum is itself an upper bound. If $S$ is empty, every real number is an upper bound of $S$, and there is no smallest real number.

## Why it matters
This property lets us prove that a number exists without having a formula for it. The monotone convergence theorem depends on it: given an increasing sequence that is bounded above, we apply the property to the set of its terms, and the supremum we get is the limit.

## Why we assume this
The property cannot be deduced from the rules of arithmetic and order alone. The rational numbers obey all of those rules, yet the property fails for them: the set of rational $q$ with $q^2 < 2$ is nonempty and has upper bounds, such as $2$, but among the rational numbers it has no least upper bound. The number that should fill that role is $\sqrt{2}$, which is not rational. So the property has to come from what the real numbers are, and it is often taken as an axiom about them.

We take it as a starting point for the same reason we take the arithmetic of $\mathbb{R}$ as one: proving it means first constructing the real numbers from the rational numbers. Mathlib, the standard library of mathematics for Lean, does this and proves the property. The formal proof on this page quotes mathlib's result and restates it using our own definitions of upper bound and supremum.
