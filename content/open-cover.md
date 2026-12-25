---
lean: IsOpenCover
title: Open cover
area: Topology of the real line
approved: false
---
## Statement
To cover a set $K$ is to give a collection of sets that together contain every point of $K$. In an open cover, each set of the collection is open.

To make this precise, let $K$ be a set of real numbers and let $(U_i)_{i \in I}$ be a family of sets of real numbers: for each index $i$ in some set $I$ we are given a set $U_i$. The index set $I$ may be finite or infinite. We say that the family $(U_i)_{i \in I}$ is an **open cover** of $K$ if both of the following hold:

1. $U_i$ is an [open set](page:IsOpenSet) for every $i \in I$;
2. for every $x \in K$ there is an $i \in I$ with $x \in U_i$.

The second condition asks for at least one $U_i$ around each point of $K$. The sets may overlap, and they may contain points outside $K$.

For example, take $K = (0, 1) = \{x : 0 < x < 1\}$, and for each natural number $n$ let
$$
U_n = \left(\tfrac{1}{n + 2},\, 1\right) = \left\{x : \tfrac{1}{n + 2} < x < 1\right\}.
$$
This family is an open cover of $K$. Each $U_n$ is open because [open intervals are open](page:open_interval_open). For the second condition, let $x \in K$. By [the Archimedean property](page:archimedean) there is a natural number $n$ with $\tfrac{1}{x} < n$. Then $\tfrac{1}{x} < n + 2$, and since $x > 0$ this gives $\tfrac{1}{n + 2} < x$. Also $x < 1$, so $x \in U_n$.

Each of the two conditions can fail:

- The same family is not an open cover of $\{x : 0 \le x < 1\}$. This set contains $0$, but every element of every $U_n$ is larger than $\tfrac{1}{n + 2}$, hence positive. So $0$ lies in none of the sets, and the second condition fails.
- The family whose only member is $\{x : 0 \le x < 1\}$ satisfies the second condition for $K = \{x : 0 \le x < 1\}$, but it is not an open cover, because its member is not open: every $\varepsilon > 0$ leaves room for the negative number $-\tfrac{\varepsilon}{2}$, which is at distance less than $\varepsilon$ from the point $0$ and is not in the set.

## Why it matters
An open cover describes a set piece by piece. Often a property is known only near each point: every point $x$ of $K$ has some open set around it on which the property holds, and that open set depends on $x$. These open sets, one for each point of $K$, form an open cover of $K$. So a statement about what happens near every single point becomes a statement about one family of sets.
