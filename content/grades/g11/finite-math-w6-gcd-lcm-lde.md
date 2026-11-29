---
id: finite-math-w6-gcd-lcm-lde
grade: G11
subject: finite-math
subjectName: Finite Mathematics
title: GCD, LCM & Linear Diophantine Equations
type: module
quarter: Q2
author: John Joshua Ramos
tags: module, finite-math, gcd, lcm, euclidean-algorithm, diophantine-equation, week-6
formulas:
  - Division Algorithm | a = bq + r, \quad 0 \le r < b
  - Euclidean Lemma 1 & 2 | \gcd(a, 0) = a \text{ and } \gcd(a, b) = \gcd(b, r)
  - GCD-LCM Product Identity | \gcd(a, b) \cdot \text{lcm}(a, b) = a \cdot b
  - Linear Diophantine Solvability | ax + by = c \text{ has integer solutions } \iff d \mid c, \text{ where } d = \gcd(a, b)
  - LDE General Solution | x = x_0 + \frac{b}{d}k, \quad y = y_0 - \frac{a}{d}k \quad (k \in \mathbb{Z})
---

## Learning Objectives
By the end of this module, you should be able to:
- Compute the **GCD** and **LCM** of positive integers by **prime factorization** and the **Euclidean algorithm**.
- Solve **Linear Diophantine Equations (LDEs)** of the form $ax + by = c$ using the Euclidean algorithm and back-substitution.

## 1. GCD and LCM via Prime Factorization

- **Greatest Common Divisor ($\gcd(a, b)$):** The **largest** positive integer $d$ such that $d \mid a$ and $d \mid b$.
- **Least Common Multiple ($\text{lcm}(a, b)$):** The **smallest** positive integer $m$ such that $a \mid m$ and $b \mid m$.
- **Relatively Prime:** Integers $a$ and $b$ are relatively prime if $\gcd(a, b) = 1$.

### Using Prime Factorization
1. Write the canonical prime factorization of each integer.
2. **For GCD:** Take the **common** prime factors with the **lowest** exponent, then multiply them.
3. **For LCM:** Collect **all** prime factors present with the **highest** exponent, then multiply them.

## 2. The Division & Euclidean Algorithms

> **The Division Algorithm:** For integers $a$ (dividend) and $b > 0$ (divisor), there exist unique integers $q$ (quotient) and $r$ (remainder) such that $a = bq + r$ with $0 \le r < b$.

- **Lemma 1:** If $a > 0$, then $\gcd(a, 0) = a$.
- **Lemma 2:** If $a > b > 0$ and $a = bq + r$, then $\gcd(a, b) = \gcd(b, r)$.

### Steps for the Euclidean Algorithm ($\gcd(a, b)$)
1. **Set up** $a = bq + r$.
2. **Shift and repeat:** Replace $(a, b)$ with $(b, r)$ until the remainder becomes $0$.
3. **Identify the GCD:** The **last non-zero remainder** is $\gcd(a, b)$.

## 3. Linear Diophantine Equations (LDEs)

A **Linear Diophantine Equation** has the form $ax + by = c$, where $a, b, c$ are integer constants and $x, y$ are **integer** unknowns.

### Steps to Solve $ax + by = c$
1. **Find** $d = \gcd(a, b)$ using the Euclidean algorithm.
2. **Check divisibility:** If $d \mid c$, solutions exist. If $d \nmid c$, the LDE has **no integer solution**.
3. **Find a particular solution $(x_0, y_0)$:** Back-substitute the Euclidean algorithm steps to express $d = au + bv$, then multiply $u$ and $v$ by $\frac{c}{d}$ so $x_0 = u \cdot \frac{c}{d}$ and $y_0 = v \cdot \frac{c}{d}$.
4. **Write the general solution** for all $k \in \mathbb{Z}$:
$$x = x_0 + \frac{b}{d}k, \qquad y = y_0 - \frac{a}{d}k$$

## 4. Worked Examples

### Example 1: GCD & LCM by Prime Factorization
- **$\gcd(100, 180)$:** $100 = 2^2 \cdot 5^2$ and $180 = 2^2 \cdot 3^2 \cdot 5$. Common primes with lowest exponents: $2^2 \cdot 5 = 20$.
- **$\gcd(50, 75, 120)$:** $50 = 2 \cdot 5^2$, $75 = 3 \cdot 5^2$, $120 = 2^3 \cdot 3 \cdot 5$. Only $5$ is common to all three: $\gcd = 5$.
- **$\text{lcm}(4, 8, 25, 50)$:** $4 = 2^2$, $8 = 2^3$, $25 = 5^2$, $50 = 2 \cdot 5^2$. Highest exponents: $2^3 \cdot 5^2 = 200$.
- **$\text{lcm}(100, 180)$:** Highest exponents: $2^2 \cdot 3^2 \cdot 5^2 = 900$. *(Check: $20 \times 900 = 18{,}000 = 100 \times 180$.)*

### Example 2: Euclidean Algorithm
1. **$\gcd(120, 13)$:**  
   $120 = 13(9) + 3$, then $13 = 3(4) + \mathbf{1}$, then $3 = 1(3) + 0 \implies \gcd(120, 13) = 1$.
2. **$\gcd(510, 135)$:**  
   $510 = 135(3) + 105$, $135 = 105(1) + 30$, $105 = 30(3) + \mathbf{15}$, $30 = 15(2) + 0 \implies \gcd(510, 135) = 15$.
3. **$\gcd(1547, 321)$:**  
   $1547 = 321(4) + 263$, $321 = 263(1) + 58$, $263 = 58(4) + 31$, $58 = 31(1) + 27$, $31 = 27(1) + 4$, $27 = 4(6) + 3$, $4 = 3(1) + \mathbf{1}$, $3 = 1(3) + 0 \implies \gcd(1547, 321) = 1$.

### Example 3: Linear Diophantine Equations
1. **$120x + 13y = 6$:**  
   $\gcd(120, 13) = 1 \mid 6$. Back-substituting: $1 = 13 - 4(3) = 13 - 4(120 - 9\cdot 13) = 37(13) - 4(120)$.  
   Multiply by $6$: $x_0 = -24$, $y_0 = 222$.  
   **General solution:** $x = -24 + 13k$, $y = 222 - 120k$ ($k \in \mathbb{Z}$).
2. **$510x + 135y = 25$:**  
   $\gcd(510, 135) = 15$. Since $15 \nmid 25$, there is **no integer solution**.
3. **$3568x + 1004y = 16$:**  
   Euclidean algorithm: $3568 = 1004(3) + 556$, $1004 = 556(1) + 448$, $556 = 448(1) + 108$, $448 = 108(4) + 16$, $108 = 16(6) + 12$, $16 = 12(1) + \mathbf{4}$, $12 = 4(3) + 0$. Thus $d = 4$, and $4 \mid 16$.  
   Back-substituting gives $4 = 3568(-65) + 1004(231)$. Multiply by $\frac{16}{4} = 4$: $x_0 = -260$, $y_0 = 924$.  
   With $\frac{b}{d} = 251$ and $\frac{a}{d} = 892$:  
   **General solution:** $x = -260 + 251k$, $y = 924 - 892k$ ($k \in \mathbb{Z}$).

## 5. Mastery Check (Practice Problems)

1. Find $\gcd(252, 198)$ and $\text{lcm}(252, 198)$.
2. Solve the Linear Diophantine Equation $15x + 21y = 12$.

:::spoiler Step-by-Step Solutions
1. **Solution 1:**  
   $252 = 2^2 \cdot 3^2 \cdot 7$ and $198 = 2 \cdot 3^2 \cdot 11$.  
   $\gcd = 2 \cdot 3^2 = 18$; $\text{lcm} = 2^2 \cdot 3^2 \cdot 7 \cdot 11 = 2{,}772$.

2. **Solution 2:**  
   $\gcd(15, 21) = 3$, and $3 \mid 12$.  
   Since $21 = 15(1) + 6$, $15 = 6(2) + 3$, we get $3 = 15 - 2(21 - 15) = 15(3) + 21(-2)$.  
   Multiply by $\frac{12}{3} = 4$: $x_0 = 12$, $y_0 = -8$.  
   **General solution:** $x = 12 + 7k$, $y = -8 - 5k$ ($k \in \mathbb{Z}$).
:::
