---
lean: compact_of_closed_subset
title: A closed subset of a compact set is compact
area: Topology of the real line
approved: false
---
## Statement
Let $K$ be a [compact](page:IsCompactSet) set of real numbers, and let $F$ be a [closed](page:IsClosedSet) set with $F \subseteq K$. Then $F$ is compact.

The hypothesis that $F$ is closed cannot be dropped. The interval $\{x : 0 \le x \le 1\}$ [is compact](page:closed_interval_compact), but its subset $\{x : 0 < x < 1\}$ is [not compact](page:IsCompactSet).

## Why it matters
To prove directly that a set is compact, we have to deal with every open cover of it. The lemma gives a shorter way: find a compact set that contains the given set, and check that the given set is closed. For example, if $K$ is compact and $G$ is any closed set, then the points of $K$ that lie in $G$ form a compact set, as soon as we know that they form a closed set.

## Proof
Let $(U_i)_{i \in I}$ be an [open cover](page:IsOpenCover) of $F$. We have to find a finite set of indices in $I$ whose sets already cover $F$. The compactness of $K$ says something only about open covers of $K$, and the sets $U_i$ need not cover all of $K$. So we first add one set that takes care of the points of $K$ outside $F$.

**Step 1: an open cover of $K$.** The set we add is the complement $F^c$. We give it a new index $*$ that is not in $I$. So we consider the family $(V_j)$ with index set $I \cup \{*\}$, where
$$
V_* = F^c \quad \text{and} \quad V_i = U_i \text{ for } i \in I.
$$
This family is an [open cover](page:IsOpenCover) of $K$:

- Every member is an [open set](page:IsOpenSet). For $V_* = F^c$ this is what it means that $F$ is [closed](page:IsClosedSet). For $V_i = U_i$ it holds because the $U_i$ form an open cover of $F$.
- Every $x \in K$ lies in some member. If $x \in F$, then $x \in U_i = V_i$ for some $i \in I$, because the $U_i$ cover $F$. If $x \notin F$, then $x \in F^c = V_*$.

**Step 2: a finite subcover.** Since $K$ is [compact](page:IsCompactSet), there is a finite set $J \subseteq I \cup \{*\}$ such that every $x \in K$ lies in $V_j$ for some $j \in J$.

**Step 3: removing the added set.** Let $J'$ be the set of those $i \in I$ that belong to $J$. In other words, $J'$ is $J$ without the index $*$, if $*$ was in it. It is a finite set of indices in $I$. We claim that the sets $U_i$ with $i \in J'$ cover $F$.

Let $x \in F$. Since $F \subseteq K$, we have $x \in K$, so $x \in V_j$ for some $j \in J$. This $j$ is not $*$, because $V_* = F^c$ does not contain the point $x$ of $F$. So $j$ is an index $i \in I$. Then $i \in J'$, and $x \in V_i = U_i$.

So finitely many of the sets $U_i$ cover $F$. The open cover $(U_i)_{i \in I}$ of $F$ was arbitrary, so $F$ is [compact](page:IsCompactSet). $\blacksquare$
