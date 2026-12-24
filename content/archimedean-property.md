---
lean: archimedean
title: The Archimedean property
area: Real numbers
approved: false
---
## Statement
For every real number $x$ there is a natural number $n$ with $x < n$.

The natural numbers here are $0, 1, 2, \dots$, regarded as real numbers. The statement says that no real number is an upper bound of all of them.

## Why it matters
The property is what makes $\tfrac{1}{n + 1}$ small when $n$ is large. Given $\varepsilon > 0$, apply it to $x = \tfrac{1}{\varepsilon}$ to get a natural number $n > \tfrac{1}{\varepsilon}$; then $\tfrac{1}{n + 1} < \varepsilon$. This is how we will prove that the sequence $\tfrac{1}{n + 1}$ converges to $0$.

## Why we assume this
We do not have to assume this. It can be derived from an earlier starting point, the least upper bound property, as follows. Suppose some real number $x$ satisfies $n \le x$ for every natural number $n$. Then the set of natural numbers is nonempty and bounded above, so it has a supremum $s$. Since $s - 1 < s$, the number $s - 1$ is not an upper bound, so some natural number $n$ satisfies $s - 1 < n$. Then $n + 1$ is a natural number larger than $s$, which contradicts that $s$ is an upper bound.

We take the property as a starting point for now, to keep this first group of pages short. The argument above is a sketch of a proof that could replace the assumption later, and it is not what the formal version checks. The formal proof on this page quotes the result from mathlib, the standard library of mathematics for Lean, where it is proved.
