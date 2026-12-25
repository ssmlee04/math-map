---
lean: IsCompactSet
title: Compact set
area: Topology of the real line
approved: false
---
## Statement
An [open cover](page:IsOpenCover) of a set $K$ is a family of open sets that together contain every point of $K$. The family may be infinite. Sometimes we do not need all of it: finitely many of its members may already contain every point of $K$ between them. Such a finite selection is called a **finite subcover**. Its sets must be members of the given family; we may not shrink them, enlarge them or bring in new ones.

A set $K$ of real numbers is **compact** if every open cover of $K$ has a finite subcover. In symbols: for every open cover $(U_i)_{i \in I}$ of $K$ there is a finite set $s \subseteq I$ of indices such that
$$
\text{for every } x \in K \text{ there is an } i \in s \text{ with } x \in U_i.
$$

### Why every open cover
The definition does not ask whether $K$ has some open cover with finitely many members. Every set has one: the family whose only member is $\mathbb{R}$ is an open cover of any $K$, and it is already finite. A condition satisfied by all sets would tell us nothing about $K$. The definition asks instead that a finite selection be possible whichever open cover we are given, however small its sets are. So to prove that $K$ is compact we must start from an arbitrary open cover, while a single open cover without a finite subcover proves that $K$ is not compact.

### An example
Every finite set $K = \{c_1, \dots, c_k\}$ is compact. Let $(U_i)_{i \in I}$ be an open cover of $K$. For each of the points $c_1, \dots, c_k$ choose one index $i$ with $c_j \in U_i$, and call it $i_j$. The finite set $s = \{i_1, \dots, i_k\}$ has the required property, because every point of $K$ is some $c_j$ and lies in $U_{i_j}$. If $K$ is empty, we take $s$ to be empty.

### A non-example
The interval $(0, 1) = \{x : 0 < x < 1\}$ is not compact. To show this, we give an open cover without a finite subcover. For each natural number $n$ let
$$
U_n = \left(\tfrac{1}{n + 2},\, 1\right) = \left\{x : \tfrac{1}{n + 2} < x < 1\right\}.
$$

**These sets form an open cover of $(0, 1)$.** Each $U_n$ is open because [open intervals are open](page:open_interval_open). Let $0 < x < 1$. By [the Archimedean property](page:archimedean) there is a natural number $n$ with $\tfrac{1}{x} < n$. Then $\tfrac{1}{x} < n + 2$, so $\tfrac{1}{n + 2} < x$, and $x \in U_n$.

**No finite selection covers $(0, 1)$.** Let $s$ be a finite set of natural numbers. If $s$ is empty, nothing is selected, and the point $\tfrac{1}{2}$ of $(0, 1)$ is missed. Otherwise let $N$ be the largest element of $s$, and consider the point $p = \tfrac{1}{N + 2}$. It lies in $(0, 1)$, because $N + 2 \ge 2$. For every $n \in s$ we have $n \le N$, so $\tfrac{1}{n + 2} \ge \tfrac{1}{N + 2} = p$. Every element of $U_n$ is larger than $\tfrac{1}{n + 2}$, so $p \notin U_n$. The point $p$ is missed by every selected set.

The interval $(0, 1)$ also has open covers with a finite subcover, for instance the family whose only member is $(0, 1)$ itself. This does not make it compact, since the one cover above is enough to violate the definition.

## Why it matters
Compactness lets us pass from infinitely many pieces of local information to finitely many. Suppose that around each point of $K$ there is an open set on which some quantity is at most a constant, where the constant depends on the point. Among infinitely many constants there may be no largest one. If $K$ is compact, finitely many of these open sets already contain $K$, and the largest of their finitely many constants is a bound that holds on all of $K$.
