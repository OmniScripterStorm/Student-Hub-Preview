---
id: finite-math-w7-modular-arithmetic
grade: G11
subject: finite-math
subjectName: Finite Mathematics
title: Modular Arithmetic & Linear Congruences
type: module
term: T2
author: JV Rejuso
tags: module, finite-math, modular-arithmetic, congruence, modular-inverse, linear-congruence, week-7
formulas:
  - Congruence Definition | a \equiv b \pmod{m} \iff m \mid (a - b)
  - Congruence Arithmetic | a \equiv b,\; c \equiv d \pmod{m} \implies a+c \equiv b+d,\; ac \equiv bd \pmod{m}
  - Modular Power Rule | a^k \equiv (a \bmod m)^k \pmod{m}
  - Cancellation Law | ca \equiv cb \pmod{m} \implies a \equiv b \pmod{\frac{m}{\gcd(c, m)}}
  - Linear Congruence Solvability | ax \equiv b \pmod{m} \text{ has solutions} \iff d \mid b,\; d = \gcd(a, m)
  - Modular Inverse | ax \equiv 1 \pmod{m} \text{ has a unique inverse} \iff \gcd(a, m) = 1
---

## Learning Objectives
By the end of this module, you should be able to:
- Define **congruence modulo $m$** and reduce positive or negative integers to their least non-negative residue.
- Apply **modular addition, multiplication, powers, and the cancellation law** correctly.
- Solve **linear congruences** $ax \equiv b \pmod{m}$ and compute **modular inverses** using the Euclidean algorithm.

## 1. Intuition & Core Concept: Clock Arithmetic

In ordinary arithmetic, numbers grow without bound. In **modular arithmetic**, numbers **wrap around** after reaching a fixed positive integer $m \ge 2$ called the **modulus**—just like a 12-hour clock wraps $13:00$ back to $1:00$.

**Formal Definition:** For integers $a, b \in \mathbb{Z}$ and a positive integer $m$:
$$a \equiv b \pmod{m} \iff m \mid (a - b)$$
Equivalently, $a$ and $b$ leave the **exact same remainder** $r$ ($0 \le r < m$) when divided by $m$ via the Division Algorithm.

![Clock arithmetic wheel modulo 5 showing positive and negative wrap-around](./assets/diagrams/finite-math-w7-modular-clock.svg)

### Canonical Remainders & Negative Numbers
Every integer is congruent modulo $m$ to a unique **least non-negative residue** in $\{0, 1, 2, \dots, m - 1\}$:
- **Positive:** Divide $a$ by $m$ and keep the remainder. Example: $29 = 6(4) + 5 \implies 29 \equiv 5 \pmod{6}$.
- **Negative:** Add multiples of $m$ until you land in $\{0, \dots, m - 1\}$. Example: $-17 + 5(4) = 3 \implies -17 \equiv 3 \pmod{5}$.

## 2. Properties & Rules of Congruence

If $a \equiv b \pmod{m}$ and $c \equiv d \pmod{m}$, then:
1. **Addition & Subtraction:** $a \pm c \equiv b \pm d \pmod{m}$
2. **Multiplication:** $ac \equiv bd \pmod{m}$
3. **Powers:** $a^k \equiv b^k \pmod{m}$ for any integer $k \ge 1$
4. **Equivalence Relation:** Congruence is **reflexive** ($a \equiv a$), **symmetric** ($a \equiv b \implies b \equiv a$), and **transitive** ($a \equiv b$ and $b \equiv c \implies a \equiv c$).

### Watch Out: The Cancellation Law (Division)
Unlike ordinary algebra, you **cannot** always divide both sides of a congruence by $c$ without adjusting the modulus! For example, $2 \cdot 3 \equiv 2 \cdot 0 \pmod{6}$, yet $3 \not\equiv 0 \pmod{6}$.

$$ca \equiv cb \pmod{m} \implies a \equiv b \pmod{\frac{m}{\gcd(c, m)}}$$

- **Special Case:** If $\gcd(c, m) = 1$ (coprime), you **can** cancel $c$ and keep the same modulus $m$.

## 3. Linear Congruences & Modular Inverses

A **linear congruence** has the form:
$$ax \equiv b \pmod{m}$$
By definition of congruence, $m \mid (ax - b)$, so $ax - b = my$ for some integer $y$, which is just the **Linear Diophantine Equation** $ax - my = b$!

| Condition ($d = \gcd(a, m)$) | Solvability & Solution Count |
| :--- | :--- |
| **$d \nmid b$** | **No solutions** |
| **$d \mid b$** | Exactly **$d$ incongruent solutions** modulo $m$: if $x_0$ is one solution, the $d$ solutions are $x_0 + k\left(\frac{m}{d}\right)$ for $k = 0, 1, \dots, d-1$ |
| **$d = 1$** *(special case)* | **Unique solution** modulo $m$; when $b = 1$, $x$ is the **modular inverse** $a^{-1} \bmod m$ |

## 4. Worked Examples

### Example 1: Fast Modular Exponentiation (Last Digit / Remainder)
**Find:** The remainder when $7^{2026}$ is divided by $5$.  
**Solution:**
1. Reduce the base modulo $5$: $7 \equiv 2 \pmod{5}$.
2. Look for a small power of $2$ that simplifies modulo $5$:
   $$2^2 = 4 \equiv -1 \pmod{5}$$
3. Rewrite the exponent $2026 = 2(1013)$:
   $$7^{2026} \equiv 2^{2026} = (2^2)^{1013} \equiv (-1)^{1013} \equiv -1 \equiv 4 \pmod{5}$$
**Answer:** The remainder is **$4$**.

### Example 2: Finding a Modular Inverse
**Find:** $x$ such that $5x \equiv 1 \pmod{12}$.  
**Solution:**
1. Check $\gcd(5, 12) = 1$, so a unique inverse exists.
2. Solve $5x + 12y = 1$ via Euclidean algorithm:
   $$12 = 5(2) + 2, \quad 5 = 2(2) + 1$$
   Back-substitute: $1 = 5 - 2(2) = 5 - 2(12 - 5(2)) = 5(5) - 2(12)$.
3. Reduce modulo $12$: $5(5) \equiv 1 \pmod{12} \implies x \equiv 5 \pmod{12}$.

### Example 3: Linear Congruence with $\gcd(a, m) > 1$
**Solve:** $6x \equiv 9 \pmod{15}$.  
**Solution:**
1. Compute $d = \gcd(6, 15) = 3$. Since $3 \mid 9$, there are **$3$ solutions** modulo $15$.
2. Divide the entire congruence (including the modulus!) by $d = 3$:
   $$2x \equiv 3 \pmod{5}$$
3. Multiply both sides by $2^{-1} \equiv 3 \pmod{5}$:
   $$x \equiv 9 \equiv 4 \pmod{5}$$
4. List all $3$ solutions modulo $15$ by adding multiples of $\frac{15}{3} = 5$:
   $$x \equiv 4,\; 9,\; 14 \pmod{15}$$

## 5. Common Misconceptions
- **Mistake:** Writing $-17 \bmod 5 = -2$ as the final remainder.  
  **Fix:** Standard remainders must satisfy $0 \le r < m$, so $-17 \equiv 3 \pmod{5}$.
- **Mistake:** Dividing $6x \equiv 9 \pmod{15}$ by $3$ to get $2x \equiv 3 \pmod{15}$.  
  **Fix:** Whenever you divide a congruence by $d = \gcd(a, m)$, you must **also divide the modulus $m$ by $d$** to get $2x \equiv 3 \pmod{5}$.

## 6. Mastery Check (Practice Problems)
1. *(Basic)* Find the least non-negative residue of $-43 \pmod{7}$.
2. *(Intermediate)* Find the remainder when $3^{100}$ is divided by $8$.
3. *(Challenge)* Find all solutions modulo $20$ to $12x \equiv 16 \pmod{20}$.

:::spoiler Step-by-Step Solutions
1. **Solution 1:** $-43 + 7(7) = 6$, so $-43 \equiv \mathbf{6} \pmod{7}$.
2. **Solution 2:** Notice $3^2 = 9 \equiv 1 \pmod{8}$. Thus $3^{100} = (3^2)^{50} \equiv 1^{50} = \mathbf{1} \pmod{8}$.
3. **Solution 3:** $\gcd(12, 20) = 4$ and $4 \mid 16$, so there are $4$ solutions. Dividing by $4$ gives $3x \equiv 4 \pmod{5}$. Since $3^{-1} \equiv 2 \pmod{5}$, $x \equiv 8 \equiv 3 \pmod{5}$. Lifting modulo $20$ (step $20/4 = 5$) gives **$x \equiv 3, 8, 13, 18 \pmod{20}$**.
:::
