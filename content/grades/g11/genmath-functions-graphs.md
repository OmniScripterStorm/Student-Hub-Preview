---
id: genmath-functions-graphs
grade: G11
subject: general-math
subjectName: General Mathematics
title: Functions and Their Graphs
type: module
term: T2
author: John Joshua Ramos
tags: module, general-math, functions, graphs, linear, quadratic, absolute-value, square-root, cube-root
formulas:
  - Linear Function | f(x) = mx + b
  - Absolute Value Function | f(x) = a|x - h| + k \quad (\text{vertex } (h, k))
  - Quadratic (Vertex Form) | f(x) = a(x - h)^2 + k \quad (\text{vertex } (h, k))
  - Square Root Function | f(x) = a\sqrt{x - h} + k \quad (x \ge h)
  - Cube Root Function | f(x) = a\sqrt[3]{x - h} + k \quad (\text{all } x \in \mathbb{R})
---

## Learning Objectives
By the end of this module, you should be able to:
- Classify functions from their equations or graphs as **linear**, **absolute value**, **quadratic**, **square root**, or **cube root**.
- Sketch graphs of these five function families using key points, domain/range, and transformations ($a, h, k$).
- Model and solve real-life problems using each function family.

## 1. The Five Parent Function Families

![Five parent functions and their signature graph shapes](./assets/diagrams/genmath-parent-functions.svg)

| Family | Parent Equation | Graph Shape | Domain | Range |
| :--- | :--- | :--- | :--- | :--- |
| **Linear** | $f(x) = x$ | Straight line (constant slope $m$) | $(-\infty, \infty)$ | $(-\infty, \infty)$ |
| **Absolute Value** | $f(x) = \|x\|$ | V-shape with sharp vertex at $(0, 0)$ | $(-\infty, \infty)$ | $[0, \infty)$ |
| **Quadratic** | $f(x) = x^2$ | Smooth U-shaped parabola, vertex $(0, 0)$ | $(-\infty, \infty)$ | $[0, \infty)$ |
| **Square Root** | $f(x) = \sqrt{x}$ | Half-parabola starting at $(0, 0)$ | $[0, \infty)$ | $[0, \infty)$ |
| **Cube Root** | $f(x) = \sqrt[3]{x}$ | S-curve passing through $(0, 0)$ | $(-\infty, \infty)$ | $(-\infty, \infty)$ |

> **Quick Classification Tip:** Look at the **highest power or grouping** on $x$: power $1$ $\to$ **Linear**, bars $\|x\|$ $\to$ **Absolute Value**, $x^2$ $\to$ **Quadratic**, $\sqrt{x}$ $\to$ **Square Root**, $\sqrt[3]{x}$ $\to$ **Cube Root**.

## 2. Sketching Graphs via Transformations

For any parent function $p(x)$, the transformed function $f(x) = a \cdot p(x - h) + k$ shifts and scales the graph:
- **$h$ (Horizontal Shift):** Moves the graph **right** if $h > 0$ (e.g., $x - 3 \implies$ right $3$) and **left** if $h < 0$ (e.g., $x + 2 \implies$ left $2$).
- **$k$ (Vertical Shift):** Moves the graph **up** if $k > 0$ and **down** if $k < 0$.
- **$a$ (Vertical Stretch & Reflection):** If $a < 0$, the graph **flips upside down** across the horizontal axis. If $|a| > 1$, it stretches vertically (narrower); if $0 < |a| < 1$, it compresses (wider).

### How to Sketch Without a Calculator
1. **Locate the anchor point $(h, k)$** (the vertex for $|x|$ and $x^2$, the endpoint for $\sqrt{x}$, or the inflection center for $\sqrt[3]{x}$).
2. **Pick 2–4 clean $x$-values** around $h$ that make the expression easy to evaluate (e.g., perfect squares $0, 1, 4, 9$ inside a square root).
3. **Plot the points** and connect them with the family's signature shape.

## 3. Worked Examples (Classification, Sketching & Modeling)

### Example 1: Classifying & Sketching $f(x) = -2(x - 1)^2 + 8$
- **Family:** **Quadratic** ($x^2$ term).
- **Anchor (Vertex):** $(h, k) = (1, 8)$. Since $a = -2 < 0$, the parabola opens **downward**.
- **Key Points:** At $x = 0, 2 \implies f = 6$; at $x = -1, 3 \implies f = 0$ ($x$-intercepts).
- **Domain & Range:** Domain $(-\infty, \infty)$; Range $(-\infty, 8]$.

### Example 2: Square Root Domain & Sketch $g(x) = \sqrt{x + 4} - 1$
- **Family:** **Square Root**.
- **Domain:** Inside the radical must be $\ge 0 \implies x + 4 \ge 0 \implies x \ge -4$.
- **Anchor (Endpoint):** $(-4, -1)$.
- **Clean Points:** Pick $x = -3 \to 0$, $x = 0 \to 1$, $x = 5 \to 2$. Range: $[-1, \infty)$.

### Example 3: Real-Life Modeling
- **Linear (Ride-Hailing Fare):** Base fare `₱45` plus `₱15/km` gives $C(d) = 15d + 45$. For $10\text{ km}$, $C(10) = 15(10) + 45 = \mathbf{₱195}$.
- **Quadratic (Maximum Garden Area):** A farmer has $40\text{ m}$ of fencing for a rectangular garden of width $x$ and length $20 - x$: $A(x) = x(20 - x) = -(x - 10)^2 + 100$. The vertex $(10, 100)$ shows the maximum area is **$100\text{ m}^2$** when $x = 10\text{ m}$.
- **Cube Root (Cube Container):** A cube of volume $V$ has side length $s(V) = \sqrt[3]{V}$. A $64\text{ L}$ ($64{,}000\text{ cm}^3$) tank has side $s = \sqrt[3]{64{,}000} = \mathbf{40\text{ cm}}$.

## 4. Mastery Check (Practice Problems)

1. Classify each function and state its domain and range: (a) $f(x) = |x - 3| + 2$, (b) $g(x) = -\sqrt{x - 5}$.
2. A ball's height (in meters) after $t$ seconds is $h(t) = -5(t - 2)^2 + 20$. What is the ball's maximum height, and when does it hit the ground ($h(t) = 0$)?
3. The braking distance $d$ (m) of a car relates to speed $v$ (m/s) by $v(d) = \sqrt{16d}$. Find the speed if the car left a $25\text{ m}$ skid mark.

:::spoiler Step-by-Step Solutions
1. **Solution 1:**  
   - (a) **Absolute Value**; vertex $(3, 2)$ opening upward $\implies$ Domain $(-\infty, \infty)$, Range $[2, \infty)$.  
   - (b) **Square Root**; $x - 5 \ge 0 \implies$ Domain $[5, \infty)$. Reflected downward ($a = -1$) from $(5, 0) \implies$ Range $(-\infty, 0]$.

2. **Solution 2:**  
   - Vertex is $(2, 20)$, so maximum height is **$20\text{ m}$** at $t = 2\text{ s}$.  
   - Hits ground: $0 = -5(t - 2)^2 + 20 \implies (t - 2)^2 = 4 \implies t - 2 = \pm 2 \implies t = \mathbf{4\text{ s}}$ (ignoring $t = 0\text{ s}$ launch).

3. **Solution 3:**  
   $v(25) = \sqrt{16(25)} = \sqrt{400} = \mathbf{20\text{ m/s}}$.
:::