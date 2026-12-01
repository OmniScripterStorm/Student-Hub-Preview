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
  - Congruence Arithmetic | a \equiv b,\; c \equiv d \pmod{m} \implies a \pm c \equiv b \pm d,\; ac \equiv bd \pmod{m}
  - Modular Power Rule | a^k \equiv (a \bmod m)^k \pmod{m}
  - Cancellation Law | ca \equiv cb \pmod{m} \implies a \equiv b \pmod{\frac{m}{\gcd(c, m)}}
  - Linear Congruence Solvability | ax \equiv b \pmod{m} \text{ has solutions} \iff d \mid b,\; d = \gcd(a, m)
  - Modular Inverse | ax \equiv 1 \pmod{m} \text{ has a unique inverse} \iff \gcd(a, m) = 1
---

## Learning Objectives
By the end of this module, you should be able to:
- Connect **congruence modulo $m$** directly to the **Division Algorithm** and **divisibility** from Weeks 5–6.
- Simplify large expressions and powers using **congruence arithmetic** without computing huge numbers.
- Find **modular inverses** and solve **linear congruences** $ax \equiv b \pmod{m}$ (including spotting when there are multiple solutions or no solution).

## 1. From the Division Algorithm to Congruence

In Week 6, you used the **Division Algorithm**: for any integer $a$ and positive integer $m$, we can write $a = mq + r$ where the remainder $r$ satisfies $0 \le r < m$.

**Modular arithmetic** focuses strictly on that remainder $r$ and ignores the quotient $q$. Think of a 12-hour clock: $13:00$ and $1:00$ are different times in total hours elapsed, but on the clock face they land on the **exact same spot** because both leave a remainder of $1$ when divided by $12$.

### Two Ways to Read $a \equiv b \pmod{m}$
We say "$a$ is congruent to $b$ modulo $m$" (written $a \equiv b \pmod{m}$, where $m \ge 2$ is the **modulus**) when either of these equivalent statements holds:
1. **Same-Remainder View:** $a$ and $b$ leave the **same remainder** when divided by $m$.
2. **Divisibility View (Week 5):** $m \mid (a - b)$, meaning $a - b = mk$ for some integer $k$.

For example, $17 \equiv 2 \pmod{5}$ because:
- Both $17$ and $2$ leave remainder $2$ when divided by $5$.
- Equivalently, $17 - 2 = 15$, and $5 \mid 15$.

![Clock arithmetic wheel modulo 5 showing positive and negative wrap-around](./assets/diagrams/finite-math-w7-modular-clock.svg)

### Handling Negative Numbers
A standard (least non-negative) remainder must lie in $\{0, 1, 2, \dots, m - 1\}$, so it can **never be negative**. To reduce a negative number modulo $m$, just add multiples of $m$ until you land in $\{0, \dots, m - 1\}$:
- **Example:** Reduce $-17 \pmod{5}$.  
  Adding $5 \times 4 = 20$ gives $-17 + 20 = 3$, which is in $\{0, 1, 2, 3, 4\}$. So $-17 \equiv 3 \pmod{5}$.  
  *(Check with divisibility: $-17 - 3 = -20$, and $5 \mid -20$.)*

## 2. Why Congruence Acts Like "=" (Almost Always)

Because congruence behaves like equality *for remainders*, it obeys three basic rules:
- **Reflexive:** $a \equiv a \pmod{m}$ (every number has the same remainder as itself).
- **Symmetric:** If $a \equiv b \pmod{m}$, then $b \equiv a \pmod{m}$.
- **Transitive:** If $a \equiv b \pmod{m}$ and $b \equiv c \pmod{m}$, then $a \equiv c \pmod{m}$.

More importantly, you can **swap in remainders before adding, subtracting, multiplying, or taking powers**:
- **Addition / Subtraction:** If $a \equiv b \pmod{m}$ and $c \equiv d \pmod{m}$, then $a \pm c \equiv b \pm d \pmod{m}$.
- **Multiplication:** $ac \equiv bd \pmod{m}$.
- **Powers:** $a^k \equiv b^k \pmod{m}$ for any positive integer $k$.

**Why does this work?** If $a \equiv b \pmod m$, then $a = b + mk$ for some integer $k$. When you add or multiply $a$ with another number, every extra $mk$ term is still a multiple of $m$, so it contributes $0$ to the final remainder!

### Watch Out: Why Ordinary Division Fails
In ordinary algebra, $2x = 2y$ always implies $x = y$. In modular arithmetic, **that is false!** Look at mod $6$:
$$2 \cdot 3 = 6 \equiv 0 \pmod{6}, \quad \text{and} \quad 2 \cdot 0 = 0 \equiv 0 \pmod{6}$$
Here $2 \cdot 3 \equiv 2 \cdot 0 \pmod{6}$, yet **$3 \not\equiv 0 \pmod{6}$**.

**The Fix (Cancellation Law):** You *can* cancel a common factor $c$, provided you **shrink the modulus** by dividing $m$ by $\gcd(c, m)$:
$$ca \equiv cb \pmod{m} \implies a \equiv b \pmod{\frac{m}{\gcd(c, m)}}$$
- In our example, $c = 2$ and $m = 6$, so $\gcd(2, 6) = 2$. Canceling $2$ gives $3 \equiv 0 \pmod{6/2}$, i.e., $3 \equiv 0 \pmod{3}$—which *is* true!
- **Special Case:** When $\gcd(c, m) = 1$ (coprime), $\frac{m}{1} = m$, so you can cancel $c$ without changing the modulus.

:::spoiler Optional: Quick Proofs of Key Properties
1. **Why Transitivity Holds:** If $m \mid (a - b)$ and $m \mid (b - c)$, then by the Week 5 linear combination property, $m$ divides their sum $(a - b) + (b - c) = a - c$, so $a \equiv c \pmod{m}$.
2. **Why Multiplication Holds:** Write $a = b + mk$ and $c = d + m\ell$. Then $ac = (b + mk)(d + m\ell) = bd + m(b\ell + dk + mk\ell)$, so $m \mid (ac - bd)$, giving $ac \equiv bd \pmod{m}$.
:::

## 3. Modular Inverses: "Division" Without Fractions

In ordinary algebra, you solve $2x = 1$ by dividing by $2$ (multiplying by $\frac{1}{2}$). Modular arithmetic only uses **integers**, so $\frac{1}{2}$ is not allowed. Instead, we look for an integer that **acts like $\frac{1}{a}$** modulo $m$.

An integer $x$ is the **modular inverse** of $a$ modulo $m$ (written $a^{-1} \bmod m$) if:
$$ax \equiv 1 \pmod{m}$$

- **Example:** In $\bmod 5$, what is $2^{-1}$? Test integers: $2 \cdot 3 = 6 \equiv 1 \pmod{5}$. So **$3$** acts like $\frac{1}{2}$ in mod $5$!
- **When does it exist?** A modular inverse exists (and is unique mod $m$) **if and only if $\gcd(a, m) = 1$**.
- **How to find it:** For small moduli, test values $1, 2, \dots, m - 1$ (or negative equivalents like $-1, -2$). For larger moduli, use the **Euclidean Algorithm + back-substitution** from Week 6 to solve $ax + my = 1$.

## 4. Linear Congruences & Week 6 LDEs

A **linear congruence** is an equation of the form:
$$ax \equiv b \pmod{m}$$

Rewrite this using the divisibility definition: $m \mid (ax - b)$, which means $ax - b = my$ for some integer $y$, or:
$$ax - my = b$$
That is literally a **Linear Diophantine Equation (Week 6)**! Because of that connection, you already know the solvability rule:

| Condition ($d = \gcd(a, m)$) | Number of Solutions (mod $m$) | How to Solve |
| :--- | :--- | :--- |
| **$d \nmid b$** | **No solutions** | Stop immediately; explain $d \nmid b$. |
| **$d = 1$** | **1 unique solution** | Multiply by $a^{-1} \bmod m$ (or use Euclidean algorithm). |
| **$d > 1$ and $d \mid b$** | **$d$ distinct solutions** | Divide $a$, $b$, and $m$ by $d$ to get $\frac{a}{d}x \equiv \frac{b}{d} \pmod{\frac{m}{d}}$, find $x_0$, then add multiples of $\frac{m}{d}$ for $k = 0, 1, \dots, d-1$. |

**Why does $k$ stop at $d - 1$?** Once $k = d$, the formula $x_0 + d\left(\frac{m}{d}\right) = x_0 + m \equiv x_0 \pmod{m}$ wraps right back to the first solution!

## 5. Worked Examples

### Example 1: Fast Modular Exponentiation
**Find:** The remainder when $7^{2026}$ is divided by $5$.  
**Solution:**
1. Replace the base $7$ with its remainder mod $5$: since $7 = 5(1) + 2$, we have $7 \equiv 2 \pmod{5}$, so $7^{2026} \equiv 2^{2026} \pmod{5}$.
2. Look for a small power of $2$ near $1$ or $-1$ mod $5$:
   $$2^2 = 4 \equiv -1 \pmod{5}$$
3. Factor $2026 = 2 \times 1013$ and substitute $-1$:
   $$2^{2026} = (2^2)^{1013} \equiv (-1)^{1013} = -1 \pmod{5}$$
4. Convert $-1$ to a positive remainder: $-1 + 5 = 4$.  
**Answer:** The remainder is **$4$**.

### Example 2: Finding a Modular Inverse via Week 6 Euclidean Algorithm
**Find:** $5^{-1} \pmod{12}$ (solve $5x \equiv 1 \pmod{12}$).  
**Solution:**
1. Check $\gcd(5, 12) = 1$, so a unique inverse exists.
2. Run the Euclidean algorithm on $12$ and $5$:
   $$12 = 5(2) + 2, \quad 5 = 2(2) + 1$$
3. Back-substitute to write $1$ as a combination of $5$ and $12$:
   $$1 = 5 - 2(2) = 5 - 2(12 - 5(2)) = 5(5) - 2(12)$$
4. Reduce modulo $12$ (the $-2(12)$ term is divisible by $12$, so it becomes $0$):
   $$5(5) \equiv 1 \pmod{12} \implies x \equiv 5 \pmod{12}$$
**Check:** $5 \times 5 = 25 = 12(2) + 1 \equiv 1 \pmod{12}$.

### Example 3: Linear Congruence with Multiple Solutions
**Solve:** $6x \equiv 9 \pmod{15}$.  
**Solution:**
1. Compute $d = \gcd(6, 15) = 3$. Since $3 \mid 9$, there are **$3$ distinct solutions** modulo $15$.
2. Divide $a$, $b$, and the modulus $m$ by $3$:
   $$2x \equiv 3 \pmod{5}$$
3. Solve for $x_0$: we know $2^{-1} \equiv 3 \pmod{5}$ (since $2 \cdot 3 = 6 \equiv 1 \pmod 5$). Multiply both sides by $3$:
   $$x \equiv 3 \cdot 3 = 9 \equiv 4 \pmod{5}$$
   So our base solution is $x_0 = 4$.
4. List all $3$ solutions modulo $15$ using step size $\frac{m}{d} = \frac{15}{3} = 5$:
   - $k = 0$: $x = 4$
   - $k = 1$: $x = 4 + 5 = 9$
   - $k = 2$: $x = 4 + 10 = 14$  
**Answer:** $x \equiv 4, 9, 14 \pmod{15}$. *(Check: $6(4)=24\equiv 9$, $6(9)=54\equiv 9$, $6(14)=84\equiv 9 \pmod{15}$.)*

### Example 4: Spotting a Congruence with No Solution
**Solve:** $6x \equiv 4 \pmod{15}$.  
**Solution:**
1. Compute $d = \gcd(6, 15) = 3$.
2. Check if $3 \mid 4$: **No**, $3$ does not divide $4$.
3. Why? In LDE form, $6x - 15y = 3(2x - 5y)$ is always a multiple of $3$, so it can never equal $4$.  
**Answer:** **No solution.**

## 6. Common Misconceptions
- **Mistake:** Writing $-17 \bmod 5 = -2$ as the final remainder.  
  **Fix:** Standard remainders must be in $\{0, 1, \dots, m - 1\}$, so add $5$ until positive: $-17 \equiv 3 \pmod{5}$.
- **Mistake:** Dividing $6x \equiv 9 \pmod{15}$ by $3$ and keeping mod $15$ ($2x \equiv 3 \pmod{15}$).  
  **Fix:** That only gives $x \equiv 9 \pmod{15}$ and misses $4$ and $14$! Always divide the **modulus** by $d = \gcd(a, m)$ as well.

## 7. Mastery Check (Practice Problems)
1. *(Basic)* Find the least non-negative residue of $-43 \pmod{7}$.
2. *(Intermediate)* Find the remainder when $3^{100}$ is divided by $8$.
3. *(Challenge)* Determine whether each congruence has solutions, and find all solutions modulo $20$:  
   (a) $12x \equiv 10 \pmod{20}$  
   (b) $12x \equiv 16 \pmod{20}$

:::spoiler Step-by-Step Solutions
1. **Solution 1:** Add multiples of $7$: $-43 + 7(7) = -43 + 49 = 6$, so $-43 \equiv \mathbf{6} \pmod{7}$.
2. **Solution 2:** Notice $3^2 = 9 \equiv 1 \pmod{8}$. Thus $3^{100} = (3^2)^{50} \equiv 1^{50} = \mathbf{1} \pmod{8}$.
3. **Solution 3:**  
   - **(a)** $\gcd(12, 20) = 4$, and $4 \nmid 10$, so **no solution**.  
   - **(b)** $\gcd(12, 20) = 4$, and $4 \mid 16$, so there are $4$ solutions. Divide by $4$: $3x \equiv 4 \pmod{5}$. Since $3 \cdot 2 = 6 \equiv 1 \pmod{5}$, multiply by $2$: $x \equiv 8 \equiv 3 \pmod{5}$. Adding steps of $20/4 = 5$ gives **$x \equiv 3, 8, 13, 18 \pmod{20}$**.
:::
