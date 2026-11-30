---
id: genmath-piecewise-functions
grade: G11
subject: general-math
subjectName: General Mathematics
title: Piecewise Functions
type: module
term: T2
author: JV Rejuso
tags: module, general-math, piecewise-functions, functions, domain, real-life-application
formulas:
  - Piecewise Definition | f(x) = \begin{cases} g_1(x), & x \in D_1 \\ g_2(x), & x \in D_2 \end{cases}
---

## Learning Objectives
By the end of this module, you should be able to:
- Define a **piecewise function** and identify its **sub-functions (rules)** and **domain conditions (intervals)**.
- Evaluate a piecewise function at any given input $x$ by matching $x$ to the correct interval.
- Model and graph real-life situations (such as tiered parking fees and delivery rates) using piecewise functions.

## 1. Historical Context & Core Concept

Piecewise functions were not invented by a single mathematician—they evolved during the 18th and 19th centuries alongside the modern definition of a function. Early mathematicians like **Leonhard Euler** initially resisted them, believing a true function required a single algebraic formula. However, physical problems like a plucked guitar string forced a broader view. In 1837, **Peter Gustav Lejeune Dirichlet** formally defined a function as *any rule associating each $x$ with exactly one $y$*, paving the way for **Oliver Heaviside's** step function (1890s) and **Richard Courant's** Finite Element Method (1943).

### What Is a Piecewise Function?
A **piecewise function** uses **two or more equations (rules)**, where each rule applies only to a specific interval of the domain.

## 2. Parts of a Piecewise Function

Consider the piecewise function:
$$f(x) = \begin{cases} 2x + 1, & 0 < x \le 3 \\ x + 4, & x > 3 \end{cases}$$

| Part | Meaning | Example |
| :--- | :--- | :--- |
| $2x + 1$ | First function rule | Use when $0 < x \le 3$ |
| $x + 4$ | Second function rule | Use when $x > 3$ |
| $0 < x \le 3$ | First domain condition | Values greater than $0$ up to and including $3$ |
| $x > 3$ | Second domain condition | Values strictly greater than $3$ |

![Cartesian graph of the piecewise function f(x) = 2x+1 and x+4](./assets/diagrams/genmath-piecewise-example.svg)

> **Key Insight:** Always check the **inequality sign** ($<$ vs. $\le$) before substituting $x$. Open circles ($\circ$) mark excluded endpoints; closed dots ($\bullet$) mark included endpoints.

## 3. Worked Example: Real-Life Parking Garage Fee

**Given:** A parking garage charges:
- `₱40` for the first $2$ hours ($0 < x \le 2$),
- `₱70` for more than $2$ hours up to $5$ hours ($2 < x \le 5$),
- `₱100` for more than $5$ hours ($x > 5$).

$$f(x) = \begin{cases} 40, & 0 < x \le 2 \\ 70, & 2 < x \le 5 \\ 100, & x > 5 \end{cases}$$

![Step function graph of the parking garage fee](./assets/diagrams/genmath-piecewise-parking.svg)

| Duration ($x$) | Matching Interval | Fee |
| :--- | :--- | :---: |
| $1.5$ hours | $0 < 1.5 \le 2 \implies f(1.5) = 40$ | **₱40** |
| $4$ hours | $2 < 4 \le 5 \implies f(4) = 70$ | **₱70** |
| $7$ hours | $7 > 5 \implies f(7) = 100$ | **₱100** |

## 4. Mastery Check (Practice Problems)

Given $g(x) = \begin{cases} x^2, & x < 1 \\ 3x - 1, & 1 \le x \le 4 \\ 15, & x > 4 \end{cases}$, evaluate:
1. $g(-2)$
2. $g(1)$
3. $g(5)$

:::spoiler Step-by-Step Solutions
1. **Solution 1:** Since $-2 < 1$, use $x^2$: $g(-2) = (-2)^2 = 4$.
2. **Solution 2:** Since $1 \le 1 \le 4$, use $3x - 1$: $g(1) = 3(1) - 1 = 2$.
3. **Solution 3:** Since $5 > 4$, use the constant rule: $g(5) = 15$.
:::