---
lean: closed_interval_compact
title: Closed bounded intervals are compact
area: Topology of the real line
approved: false
---
## Statement
Let $a$ and $b$ be real numbers with $a \le b$. Then the interval
$$
[a, b] = \{x : a \le x \text{ and } x \le b\}
$$
is [compact](page:IsCompactSet).

Written out: whenever a family of open sets covers $[a, b]$, finitely many of its members already cover $[a, b]$.

The endpoints matter. The interval $\{x : 0 < x < 1\}$, which lacks them, is [not compact](page:IsCompactSet).

## Why it matters
A finite set is compact because we can select one member of the cover for each of its points. For an interval with $a < b$ this selection would be infinite, since the interval has infinitely many points. The theorem says that a finite selection is possible all the same. So if something is known only near each point of $[a, b]$, on an open set that depends on the point, then finitely many of these open sets already contain the whole interval between them.

The theorem depends on the completeness of the real numbers, and its analogue for the rational numbers is false. For each natural number $n$, let $V_n$ be the set of rational numbers $q$ with $|q - \sqrt{2}| > \tfrac{1}{n + 1}$. Each $V_n$ is open among the rational numbers, by the same argument as for real numbers. Since $\sqrt{2}$ is not rational, every rational number $q$ with $0 \le q \le 2$ lies in some $V_n$. But any finitely many of the $V_n$ miss the rational numbers that are close enough to $\sqrt{2}$, so no finite selection covers the rational numbers between $0$ and $2$.

## Proof
Let $(U_i)_{i \in I}$ be an [open cover](page:IsOpenCover) of $[a, b]$. We have to find a finite set of indices whose sets cover $[a, b]$.

The idea is to start at $a$ and to ask how far to the right we can get with finitely many of the sets $U_i$. For $x \ge a$ write $[a, x]$ for the set of all $y$ with $a \le y$ and $y \le x$. Let $C$ be the set of all real numbers $x$ such that

- $a \le x$ and $x \le b$, and
- there is a finite set $J \subseteq I$ such that every $y \in [a, x]$ lies in $U_i$ for some $i \in J$.

In words: a point $x$ of $[a, b]$ belongs to $C$ if the part of the interval from $a$ up to $x$ is covered by finitely many members of the family. The finite set $J$ may depend on $x$. We have to show that $b \in C$.

### Stage 1: the point $a$ belongs to $C$
We have $a \le a$, and $a \le b$ by hypothesis. Since $a \in [a, b]$, there is an index $i$ with $a \in U_i$. Take $J = \{i\}$. If $a \le y$ and $y \le a$, then $y = a$, so $y \in U_i$. So the finite set $J$ has the required property, and $a \in C$.

### Stage 2: $C$ has a supremum $s$, and $a \le s \le b$
By Stage 1, $C$ is not empty. Every element $x$ of $C$ satisfies $x \le b$, so $b$ is an [upper bound](page:IsUpperBound) of $C$. By [the least upper bound property](page:lub_property), $C$ has a [supremum](page:IsSup) $s$.

Since $s$ is an upper bound of $C$ and $a \in C$, we have $a \le s$. Since $s$ is at most every upper bound of $C$, and $b$ is one, we have $s \le b$. So $s$ is a point of $[a, b]$.

### Stage 3: one member of the cover contains an interval around $s$
Since $s \in [a, b]$, there is an index $k$ with $s \in U_k$. The set $U_k$ is [open](page:IsOpenSet), so there is an $\varepsilon > 0$ such that every $y$ with $|y - s| < \varepsilon$ lies in $U_k$.

### Stage 4: finitely many members cover everything from $a$ up to $s + \varepsilon$
By [the lemma on approximating the supremum](page:sup_approx), there is an element $c \in C$ with $s - \varepsilon < c$. Since $c \in C$, there is a finite set $J_c \subseteq I$ such that every $y$ with $a \le y \le c$ lies in $U_i$ for some $i \in J_c$. Add the index $k$ from Stage 3 to it:
$$
J = J_c \cup \{k\}.
$$
This is again a finite set.

**Claim.** If $a \le y$ and $y < s + \varepsilon$, then $y \in U_i$ for some $i \in J$.

To prove the claim, let $a \le y$ and $y < s + \varepsilon$. There are two cases.

- If $y \le c$, then $a \le y \le c$, so $y \in U_i$ for some $i \in J_c$, and this $i$ belongs to $J$.
- If $y > c$, then $y > c > s - \varepsilon$. So $-\varepsilon < y - s$ and $y - s < \varepsilon$, which means $|y - s| < \varepsilon$ by [the lemma on bounding an absolute value](page:abs_lt_iff). By Stage 3, $y \in U_k$, and $k \in J$.

### Stage 5: the point $s$ belongs to $C$
By Stage 2, $a \le s$ and $s \le b$. If $a \le y$ and $y \le s$, then $y < s + \varepsilon$, so by Stage 4 the point $y$ lies in $U_i$ for some $i \in J$. So the finite set $J$ covers $[a, s]$, and $s \in C$.

### Stage 6: $s = b$
We know that $s \le b$. Suppose that $s < b$. We show that $C$ then contains a point beyond $s$. Let
$$
t = \min\left(s + \tfrac{\varepsilon}{2},\; b\right).
$$
Both $s + \tfrac{\varepsilon}{2}$ and $b$ are larger than $s$, so $s < t$. Also $t \le b$, and $t \le s + \tfrac{\varepsilon}{2} < s + \varepsilon$.

The point $t$ belongs to $C$. Indeed $a \le s < t$ and $t \le b$. If $a \le y$ and $y \le t$, then $y < s + \varepsilon$, so by Stage 4 the point $y$ lies in $U_i$ for some $i \in J$.

But $s$ is an [upper bound](page:IsUpperBound) of $C$, so $t \le s$. This contradicts $s < t$. So $s < b$ is false, and $s = b$.

### Conclusion
By Stages 5 and 6, $b = s \in C$. By the definition of $C$, there is a finite set of indices $J \subseteq I$ such that every $y$ with $a \le y$ and $y \le b$ lies in $U_i$ for some $i \in J$. So finitely many members of the family cover $[a, b]$. The open cover was arbitrary, so $[a, b]$ is [compact](page:IsCompactSet). $\blacksquare$
