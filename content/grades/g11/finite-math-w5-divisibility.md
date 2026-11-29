---
id: finite-math-w5-divisibility
grade: G11
subject: finite-math
subjectName: Finite Mathematics
title: Divisibility & Prime Factorization
type: module
quarter: Q2
author: John Joshua Ramos
tags: module, finite-math, divisibility, prime-factorization, fundamental-theorem-of-arithmetic, week-5
formulas:
  - Divisibility Definition | b \mid a \iff a = bk \text{ for some } k \in \mathbb{Z} \quad (b \neq 0)
  - Linearity of Divisibility | a \mid b \text{ and } a \mid c \implies a \mid (b + c) \text{ and } a \mid (b - c)
  - Product & Transitivity | a \mid b \implies a \mid bc; \quad a \mid b \text{ and } b \mid c \implies a \mid c
  - Fundamental Theorem of Arithmetic | n = p_1^{e_1} \cdot p_2^{e_2} \cdots p_t^{e_t} \quad (n \ge 2)
---

## Learning Objectives
By the end of this module, you should be able to:
- Prove properties of **divisibility** of integers using the definition $a = bk$.
- Distinguish between **prime** and **composite** integers.
- State the **Fundamental Theorem of Arithmetic** and formulate the unique prime factorization of any positive integer $n \ge 2$.

## 1. Divisibility & Divisibility Theorems

An integer $a$ is **divisible** by an integer $b$ ($b \neq 0$), denoted $b \mid a$, if there exists an integer $k$ such that:
$$a = bk$$
If no such integer $k$ exists, we write $b \nmid a$. The statement $b \mid a$ can be read in four equivalent ways:
- "$b$ divides $a$"
- "$b$ is a divisor of $a$"
- "$b$ is a factor of $a$"
- "$a$ is a multiple of $b$"

### Divisibility Theorems
For all integers $a, b, c \in \mathbb{Z}$:
1. If $a \mid b$ and $a \mid c$, then $a \mid (b + c)$.
2. If $a \mid b$ and $a \mid c$ (where $b > c$), then $a \mid (b - c)$.
3. If $a \mid b$ or $a \mid c$, then $a \mid (bc)$.
4. If $a \mid b$ and $b \mid c$, then $a \mid c$ *(transitivity)*.

## 2. Primes, Composites, and the Fundamental Theorem of Arithmetic

- **Prime Number:** An integer $p > 1$ whose only positive divisors are $1$ and $p$.
- **Composite Number:** An integer $> 1$ that is not prime (it has at least one positive divisor other than $1$ and itself).
- **Prime Factorization:** A factorization of a natural number that contains **only** prime numbers.

> **Fundamental Theorem of Arithmetic:** Every integer $n \ge 2$ can be uniquely expressed (up to the order of factors) as a product of prime powers:
> $$n = p_1^{e_1} \cdot p_2^{e_2} \cdots p_t^{e_t}$$
> where $p_i$ are distinct primes and $e_i$ are positive integers.

## 3. Worked Examples

### Example 1: Divisibility Proofs
- **Show that if $4 \mid a$, $4 \mid b$, and $4 \mid c$, then $4 \mid (a + b + c)$:**  
  By definition, $a = 4k_1$, $b = 4k_2$, and $c = 4k_3$ for integers $k_1, k_2, k_3$. Then:
  $$a + b + c = 4k_1 + 4k_2 + 4k_3 = 4(k_1 + k_2 + k_3)$$
  Since $k_1 + k_2 + k_3 \in \mathbb{Z}$, $4 \mid (a + b + c)$.
- **Show that if $5 \mid p$ and $5 \mid q$, then $5 \mid (p - q)$:**  
  Write $p = 5k_1$ and $q = 5k_2$. Then $p - q = 5(k_1 - k_2)$, so $5 \mid (p - q)$.
- **Show that if $7 \mid a$, then $7 \mid 3a$:**  
  Write $a = 7k$. Then $3a = 3(7k) = 7(3k)$, so $7 \mid 3a$.
- **Caution on $n^3 - 1$ for odd $n$:**  
  If $n$ is odd, $n - 1$ is even, so $2 \mid (n^3 - 1)$ always holds. However, $4 \mid (n^3 - 1)$ is **false** for $n = 3$ ($3^3 - 1 = 26$, and $4 \nmid 26$). By contrast, $n^2 - 1 = (n - 1)(n + 1)$ is the product of two consecutive even integers, so $4 \mid (n^2 - 1)$ (in fact $8 \mid (n^2 - 1)$) for every odd $n$.

### Example 2: Prime Factorizations
| Integer | Step-by-Step Division | Canonical Prime Factorization |
| :---: | :--- | :--- |
| $10$ | $2 \times 5$ | $2 \cdot 5$ |
| $30$ | $2 \times 3 \times 5$ | $2 \cdot 3 \cdot 5$ |
| $100$ | $4 \times 25$ | $2^2 \cdot 5^2$ |
| $180$ | $4 \times 9 \times 5$ | $2^2 \cdot 3^2 \cdot 5$ |
| $245$ | $5 \times 49$ | $5 \cdot 7^2$ |
| $432$ | $16 \times 27$ | $2^4 \cdot 3^3$ |
| $1{,}125$ | $9 \times 125$ | $3^2 \cdot 5^3$ |
| $14{,}175$ | $81 \times 25 \times 7$ | $3^4 \cdot 5^2 \cdot 7$ |

## 4. Mastery Check (Practice Problems)

1. Prove that if $a \mid b$ and $b \mid c$, then $a \mid c$.
2. Find the prime factorization of $2{,}520$ in exponential form.

:::spoiler Step-by-Step Solutions
1. **Solution 1:**  
   Since $a \mid b$ and $b \mid c$, there exist integers $k_1, k_2$ such that $b = a k_1$ and $c = b k_2$. Substituting $b$ gives $c = (a k_1) k_2 = a(k_1 k_2)$. Because $k_1 k_2 \in \mathbb{Z}$, $a \mid c$.

2. **Solution 2:**  
   $2{,}520 = 10 \times 252 = (2 \cdot 5) \times (4 \cdot 63) = 2 \cdot 5 \cdot 2^2 \cdot 3^2 \cdot 7 = 2^3 \cdot 3^2 \cdot 5 \cdot 7$.
:::
