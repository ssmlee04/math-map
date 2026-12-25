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
The property says that the natural numbers are not bounded above. Equivalently, reciprocals of natural numbers become arbitrarily small: given $\varepsilon > 0$, apply it to $x = \tfrac{1}{\varepsilon}$ to get a natural number $n > \tfrac{1}{\varepsilon}$; then $\tfrac{1}{n} < \varepsilon$.

## Why we assume this
We do not have to assume this. It can be derived from [the least upper bound property](page:lub_property), as follows. Suppose some real number $x$ satisfies $n \le x$ for every natural number $n$. Then the set of natural numbers is nonempty and bounded above, so it has a supremum $s$. Since $s - 1 < s$, the number $s - 1$ is not an upper bound, so some natural number $n$ satisfies $s - 1 < n$. Then $n + 1$ is a natural number larger than $s$, which contradicts that $s$ is an upper bound.

We take the property as an assumption here because the argument above is only a sketch: it has not been formalised from the least upper bound property. The formal proof on this page quotes the result from mathlib, the standard library of mathematics for Lean, where it is proved.
