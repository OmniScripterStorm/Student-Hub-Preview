---
id: finite-math-w1-counting-sets
grade: G11
subject: finite-math
subjectName: Finite Mathematics
title: Counting Techniques & Sets
type: module
quarter: Q2
author: JV Rejuso and John Joshua Ramos
tags: module, finite-math, sets, venn-diagram, counting-principles, week-1
formulas:
  - Addition Rule (Overlapping Sets) | n(A \cup B) = n(A) + n(B) - n(A \cap B)
  - Addition Rule (Mutually Exclusive) | n(A \cup B) = n(A) + n(B)
  - Addition Rule (3 Sets) | n(A \cup B \cup C) = n(A) + n(B) + n(C) - n(A \cap B) - n(A \cap C) - n(B \cap C) + n(A \cap B \cap C)
  - Multiplication Rule | \text{Total Ways} = m \cdot n
  - Fundamental Counting Principle | \text{Total Ways} = k_1 \cdot k_2 \cdot \dots \cdot k_m
---

## Learning Objectives
By the end of this module, you should be able to:
- Define sets, subsets, proper subsets, equal sets, empty sets, and universal sets using proper notation.
- Illustrate relationships among sets using Venn diagrams and perform set operations (union, intersection, difference, complement).
- Apply the **Addition Rule** and **Multiplication Rule (Fundamental Counting Principle)** to count the elements of a set or outcomes of a multi-step activity.

## 1. Sets and Set Notation

A **set** is a well-defined collection of distinct objects, called **elements**. Sets are usually denoted by capital letters and enclosed in braces `{ }`.
- **Inclusion ($\in$):** $a \in A$ means "$a$ is an element of $A$." For $A = \{a, e, i, o, u\}$, $a \in A$.
- **Non-inclusion ($\notin$):** $17 \notin B$ means "$17$ is not an element of $B$." For $B = \{4, 6, 8, 10, 12, 14, 16, 18\}$, $17 \notin B$.

### Subsets, Equal Sets, and Special Sets
- **Subset ($A \subseteq B$):** Every element of $A$ is also in $B$. If at least one element of $A$ is not in $B$, write $A \not\subseteq B$.
- **Equal Sets ($A = B$):** Two sets are equal if and only if they contain the exact same elements (order does not matter).
- **Proper Subset ($A \subset B$):** $A \subseteq B$ and $A \neq B$.
- **Empty / Null Set ($\emptyset$ or $\{\}$):** A set with no elements.
- **Universal Set ($U$):** The set containing all elements under consideration.

## 2. Venn Diagrams & Set Operations

A **Venn diagram** (introduced by John Venn in the 1880s) represents sets as circles inside a rectangle representing the universal set $U$.

| Operation | Notation | Meaning |
| :--- | :--- | :--- |
| **Union** | $A \cup B$ | Elements found in $A$, or in $B$, or in both |
| **Intersection** | $A \cap B$ | Elements common to **both** $A$ and $B$ |
| **Difference** | $A - B$ | Elements found in $A$ **but not** in $B$ |
| **Complement** | $A'$ | Elements in $U$ that are **not** in $A$ |

![Set operations visual guide showing Union, Intersection, Difference, and Complement](./assets/diagrams/finite-math-w1-set-operations.svg)

> **Key Insight for 3-Set Venn Diagrams:** Always fill in the **center intersection** ($A \cap B \cap C$) first, then subtract to find the pairwise-only regions, and finally find each single-set "only" region.

## 3. Counting Principles

### Addition Rule for Union of Sets
- **Two overlapping sets:** $n(A \cup B) = n(A) + n(B) - n(A \cap B)$ *(subtract the overlap to avoid double-counting)*.
- **Mutually exclusive (disjoint) sets:** $n(A \cup B) = n(A) + n(B)$.
- **Three finite sets:** $n(A \cup B \cup C) = n(A) + n(B) + n(C) - n(A \cap B) - n(A \cap C) - n(B \cap C) + n(A \cap B \cap C)$.

### Multiplication Rule & Fundamental Counting Principle (FCP)
- **Multiplication Rule:** If Task 1 can be done in $m$ ways and Task 2 in $n$ ways, there are $m \cdot n$ total ways to complete both in succession.
- **Fundamental Counting Principle:** If an activity has $m$ tasks $T_1, T_2, \dots, T_m$ with $k_1, k_2, \dots, k_m$ ways respectively, the total number of ways is:
$$(k_1)(k_2)\dots(k_m)$$

## 4. Worked Examples

### Example 1: Subsets and Equal Sets
**Given:** $A = \{1, 2, 3, 4, 5, 6, 7, 8, 9, 10\}$, $B = \{1, 3, 5, 7, 9\}$, $C = \{9, 7, 5, 3, 1\}$, $D = \{5, 10\}$.  
**Determine:** (1) $B \_\_ A$, (2) $D \_\_ C$, (3) $B \_\_ C$, (4) $D \_\_ A$.

**Solution:**
1. $B \subset A$ *(every element of $B$ is in $A$, and $B \neq A$)*.
2. $D \not\subseteq C$ *($10 \in D$ but $10 \notin C$)*.
3. $B = C$ *(both have the exact same elements $\{1, 3, 5, 7, 9\}$; also $B \subseteq C$)*.
4. $D \subset A$ *(both $5$ and $10$ are in $A$, and $D \neq A$)*.

### Example 2: 3-Set Venn Diagram (STEM Lab Experiments)
**Given:** $30$ STEM students conducted lab experiments: $25$ Chemistry ($C$), $15$ Biology ($B$), $8$ Physics ($P$); $12$ both $C$ & $B$, $5$ both $C$ & $P$, $4$ both $B$ & $P$, and $3$ all three.

**Solution:**
- **All three:** $n(C \cap B \cap P) = 3$.
- **Pairwise only:** $C \cap B$ only $= 12 - 3 = 9$; $C \cap P$ only $= 5 - 3 = 2$; $B \cap P$ only $= 4 - 3 = 1$.
- **Single subject only:** $C$ only $= 25 - (9 + 2 + 3) = 11$; $B$ only $= 15 - (9 + 1 + 3) = 2$; $P$ only $= 8 - (2 + 1 + 3) = 2$.
- **Check total:** $11 + 2 + 2 + 9 + 2 + 1 + 3 = 30$, so $0$ students performed none.

### Example 3: Set Operations
**Given:** $U = \{1, 2, 3, 4, 5, 6, 7, 8, 9, 10\}$, $A = \{1, 3, 5, 7, 9\}$ (odd), $B = \{2, 3, 5, 7\}$ (prime), $C = \{4, 5, 6, 7, 8, 9, 10\}$ ($> 3$).

**Solution:**
- $A \cup B = \{1, 2, 3, 5, 7, 9\}$
- $B \cap C = \{5, 7\}$
- $A - C = \{1, 3\}$
- $C - A = \{4, 6, 8, 10\}$
- $A' = \{2, 4, 6, 8, 10\}$, $B' = \{1, 4, 6, 8, 9, 10\}$, $C' = \{1, 2, 3\}$

### Example 4: Addition Rule & FCP
- **Alumni Survey:** $535$ prefer full online work, $418$ prefer full onsite work, $221$ prefer hybrid. Since preferences are mutually exclusive, those preferring either full online or full onsite $= 535 + 418 = 953$.
- **Die & Coins:** Rolling a fair die ($6$ outcomes), tossing a 1-peso coin ($2$ outcomes), and tossing a 5-peso coin ($2$ outcomes) gives $6 \times 2 \times 2 = 24$ possible outcomes.

## 5. Mastery Check (Practice Problems)

1. A total of $150$ people were surveyed on streaming apps: $90$ use Netflix ($N$), $85$ use YouTube ($Y$), $70$ use Disney+ ($D$); $53$ use $N$ & $Y$, $38$ use $N$ & $D$, $25$ use $Y$ & $D$, and $12$ use all three. Find how many use **none** of the three apps.
2. **Password Attack:** How many 4-part passwords can be formed by choosing: (1) one of the first $4$ letters of the English alphabet, (2) one of $3$ special characters, (3) one number from $1$ to $3$, and (4) one of $2$ pet names?

:::spoiler Step-by-Step Solutions
1. **Solution 1:**  
   Using Inclusion-Exclusion:  
   $n(N \cup Y \cup D) = 90 + 85 + 70 - 53 - 38 - 25 + 12 = 141$.  
   Students using none: $150 - 141 = 9$ people.

2. **Solution 2:**  
   By the Fundamental Counting Principle:  
   $4 \times 3 \times 3 \times 2 = 72$ possible passwords.
:::
