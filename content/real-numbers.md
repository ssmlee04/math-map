---
lean: real_ordered_field
title: The real numbers are an ordered field
area: Real numbers
approved: false
---
## Statement
The set $\mathbb{R}$ of real numbers, with its addition, multiplication and order $\le$, is a linearly ordered field. This means three things.

**Arithmetic.** $\mathbb{R}$ is a field:

- addition and multiplication are associative and commutative, and $a(b + c) = ab + ac$;
- there are numbers $0 \ne 1$ with $a + 0 = a$ and $a \cdot 1 = a$ for every $a$;
- every $a$ has a negative $-a$ with $a + (-a) = 0$, and every $a \ne 0$ has an inverse $a^{-1}$ with $a \cdot a^{-1} = 1$.

**Order.** For all real numbers $a$, $b$, $c$:

- $a \le a$;
- if $a \le b$ and $b \le c$, then $a \le c$;
- if $a \le b$ and $b \le a$, then $a = b$ (this rule is called antisymmetry);
- $a \le b$ or $b \le a$.

We write $a < b$ when $a \le b$ and $a \ne b$.

**Arithmetic and order together.** For all real numbers $a$, $b$, $c$:

- if $a \le b$, then $a + c \le b + c$;
- if $a < b$ and $0 < c$, then $ac < bc$;
- $0 < 1$.

## Why it matters
These are the rules behind every calculation with equations and inequalities on this site. When a later proof adds two inequalities, multiplies one by a positive number, or concludes $a = b$ from $a \le b$ and $b \le a$, it is using one of these rules. Such steps are too frequent to link each time, so proofs name the rule or simply do the algebra, and the dependency map does not show them.

## Why we assume this
A chain of proofs has to begin somewhere, and we begin with the real numbers and their familiar arithmetic. It is possible to go lower: one can construct $\mathbb{R}$ from the rational numbers and prove each rule above. That construction is long, and nothing later depends on its details, only on the rules.

The formal version takes $\mathbb{R}$ from mathlib, the standard library of mathematics for Lean, where the construction has been carried out and checked. The formal statement on this page has three parts, like the list above. The four order rules are written out one by one. The rules tying order to arithmetic appear under mathlib's name for them, `IsStrictOrderedRing`. For arithmetic, `IsField` says that $\mathbb{R}$ has at least two elements, that multiplication is commutative, and that every nonzero number has an inverse; the rule for negatives is written out next to it. The remaining arithmetic rules, such as associativity and $a(b + c) = ab + ac$, are not written out, because mathlib supplies them together with the operations on $\mathbb{R}$, and `IsField` can only be stated once they are in place. The formal proof only quotes mathlib.

These rules do not describe $\mathbb{R}$ completely. The rational numbers satisfy all of them too. What separates $\mathbb{R}$ from $\mathbb{Q}$ is a further starting point, the least upper bound property.
