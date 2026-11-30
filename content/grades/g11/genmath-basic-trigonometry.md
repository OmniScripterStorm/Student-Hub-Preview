---
id: genmath-basic-trigonometry
grade: G11
subject: general-math
subjectName: General Mathematics
title: Basic Trigonometry & Triangle Applications
type: module
term: T2
author: John Joshua Ramos
tags: module, general-math, trigonometry, soh-cah-toa, herons-formula, elevation-depression, bearings
formulas:
  - Primary Trig Ratios | \sin\theta = \frac{\text{Opp}}{\text{Hyp}}, \quad \cos\theta = \frac{\text{Adj}}{\text{Hyp}}, \quad \tan\theta = \frac{\text{Opp}}{\text{Adj}}
  - Reciprocal Trig Ratios | \csc\theta = \frac{1}{\sin\theta}, \quad \sec\theta = \frac{1}{\cos\theta}, \quad \cot\theta = \frac{1}{\tan\theta}
  - Oblique Triangle Area (SAS) | \text{Area} = \frac{1}{2}ab\sin C
  - Heron's Formula (SSS) | \text{Area} = \sqrt{s(s - a)(s - b)(s - c)}, \quad s = \frac{a + b + c}{2}
  - Law of Sines | \frac{a}{\sin A} = \frac{b}{\sin B} = \frac{c}{\sin C}
  - Law of Cosines | c^2 = a^2 + b^2 - 2ab\cos C
---

## Learning Objectives
By the end of this module, you should be able to:
- Apply the six **trigonometric ratios** to solve right-angled triangles in real-life contexts.
- Compute the area of **oblique triangles** using $\text{Area} = \frac{1}{2}ab\sin C$ and **Heron's Formula**.
- Solve practical problems involving **right and oblique triangles**, **angles of elevation and depression**, and **navigation bearings**.

## 1. Right-Triangle Trigonometry & Sightlines

![Right triangle ratios and angles of elevation and depression](./assets/diagrams/genmath-trigonometry-angles.svg)

In any right triangle relative to an acute angle $\theta$:
- **SOH:** $\sin\theta = \frac{\text{Opposite}}{\text{Hypotenuse}}$
- **CAH:** $\cos\theta = \frac{\text{Adjacent}}{\text{Hypotenuse}}$
- **TOA:** $\tan\theta = \frac{\text{Opposite}}{\text{Adjacent}}$

### Angles of Elevation, Depression, and Bearings
- **Angle of Elevation:** Angle measured **upward** from a horizontal line of sight to an object above.
- **Angle of Depression:** Angle measured **downward** from a horizontal line of sight to an object below. Because the top and bottom horizontal lines are parallel, **Angle of Elevation = Angle of Depression** (alternate interior angles).
- **Navigation Bearings:**
  - **True (3-Figure) Bearing:** Measured **clockwise from North** ($000^\circ$ to $360^\circ$), e.g., $065^\circ$ (East-Northeast).
  - **Quadrant Bearing:** Measured from North or South toward East or West, e.g., $\text{N } 35^\circ \text{ E}$.

## 2. Oblique Triangles: Area, Law of Sines & Law of Cosines

| Given Information | Best Formula to Use |
| :--- | :--- |
| **Two sides + included angle (SAS)** | Area: $\frac{1}{2}ab\sin C$; Third side: **Law of Cosines** ($c^2 = a^2 + b^2 - 2ab\cos C$) |
| **Three sides (SSS)** | Area: **Heron's Formula** ($\sqrt{s(s-a)(s-b)(s-c)}$); Angles: **Law of Cosines** |
| **Two angles + one side (ASA / AAS)** | Sides: **Law of Sines** ($\frac{a}{\sin A} = \frac{b}{\sin B} = \frac{c}{\sin C}$) |

## 3. Worked Examples

### Example 1: Angle of Elevation (Flagpole Height)
**Given:** Standing $20\text{ m}$ from the base of a flagpole, the angle of elevation to the top is $38^\circ$.  
**Solution:** $\tan 38^\circ = \frac{h}{20} \implies h = 20 \tan 38^\circ \approx 20(0.7813) \approx \mathbf{15.63\text{ m}}$.

### Example 2: Area of an Oblique Lot (Heron's Formula & SAS)
- **SSS Lot ($a = 10\text{ m}, b = 14\text{ m}, c = 16\text{ m}$):**  
  Semiperimeter $s = \frac{10 + 14 + 16}{2} = 20\text{ m}$.  
  $$\text{Area} = \sqrt{20(20 - 10)(20 - 14)(20 - 16)} = \sqrt{20(10)(6)(4)} = \sqrt{4{,}800} \approx \mathbf{69.28\text{ m}^2}$$
- **SAS Lot ($a = 12\text{ m}, b = 15\text{ m}, C = 60^\circ$):**  
  $$\text{Area} = \frac{1}{2}(12)(15)\sin 60^\circ = 90 \cdot \frac{\sqrt{3}}{2} = 45\sqrt{3} \approx \mathbf{77.94\text{ m}^2}$$

### Example 3: Navigation Bearing (Law of Cosines)
**Given:** A boat sails $12\text{ km}$ due North ($000^\circ$), then turns and sails $15\text{ km}$ on a bearing of $060^\circ$.  
**Find:** Distance from the starting point.  
**Solution:** Drawing the North line at the turn shows the interior angle between the two legs is $180^\circ - 60^\circ = 120^\circ$. By the Law of Cosines:
$$d^2 = 12^2 + 15^2 - 2(12)(15)\cos 120^\circ = 144 + 225 - 360(-0.5) = 549 \implies d = \sqrt{549} \approx \mathbf{23.43\text{ km}}$$

## 4. Mastery Check (Practice Problems)

1. From the top of a $45\text{ m}$ lighthouse, the angle of depression to a boat is $25^\circ$. How far is the boat from the base of the lighthouse?
2. Find the area of a triangle with sides $a = 7\text{ cm}, b = 9\text{ cm}, c = 12\text{ cm}$ using Heron's Formula.

:::spoiler Step-by-Step Solutions
1. **Solution 1:**  
   Angle of elevation from boat = $25^\circ$. $\tan 25^\circ = \frac{45}{d} \implies d = \frac{45}{\tan 25^\circ} \approx \frac{45}{0.4663} \approx \mathbf{96.50\text{ m}}$.

2. **Solution 2:**  
   $s = \frac{7 + 9 + 12}{2} = 14$.  
   $\text{Area} = \sqrt{14(14 - 7)(14 - 9)(14 - 12)} = \sqrt{14(7)(5)(2)} = \sqrt{980} \approx \mathbf{31.30\text{ cm}^2}$.
:::