---
id: genmath-measurement-conversion
grade: G11
subject: general-math
subjectName: General Mathematics
title: Measurement, Unit Conversion & 3D Solids
type: module
term: T2
author: JV Rejuso
tags: module, general-math, measurement, unit-conversion, surface-area, volume, scale, currency, temperature, time
formulas:
  - Temperature Conversions | ^\circ\text{F} = \frac{9}{5}^\circ\text{C} + 32, \quad ^\circ\text{C} = \frac{5}{9}(^\circ\text{F} - 32), \quad \text{K} = ^\circ\text{C} + 273.15
  - Map / Blueprint Scale | \text{Scale} = \frac{\text{Drawing Distance}}{\text{Actual Distance}}
  - Prism (Surface Area & Volume) | SA = 2B + Ph, \quad V = Bh
  - Cylinder (Surface Area & Volume) | SA = 2\pi r^2 + 2\pi rh, \quad V = \pi r^2 h
  - Pyramid (Surface Area & Volume) | SA = B + \frac{1}{2}Ps, \quad V = \frac{1}{3}Bh
  - Cone (Surface Area & Volume) | SA = \pi r^2 + \pi r s, \quad V = \frac{1}{3}\pi r^2 h \quad (s = \sqrt{r^2 + h^2})
  - Sphere (Surface Area & Volume) | SA = 4\pi r^2, \quad V = \frac{4}{3}\pi r^3
---

## Learning Objectives
By the end of this module, you should be able to:
- Select appropriate **metric units** and convert measurements within the metric system and between metric and imperial systems.
- Calculate the **surface area** and **volume** of prisms, pyramids, cylinders, cones, spheres, and composite 3D solids.
- Interpret **scales** on maps, blueprints, and sketches.
- Solve real-world problems involving **currency**, **time**, and **temperature** conversions.

## 1. Metric Units & Dimensional Conversion

### Common Metric Prefixes
| Prefix | Symbol | Factor | Common Context |
| :--- | :---: | :---: | :--- |
| **Kilo-** | `k` | $10^3$ ($1{,}000$) | Road distances (`km`), body/cargo mass (`kg`) |
| **Base Unit** | `m`, `g`, `L` | $10^0$ ($1$) | Room length (`m`), recipe mass (`g`), bottle volume (`L`) |
| **Centi-** | `c` | $10^{-2}$ ($0.01$) | Height, paper dimensions (`cm`) |
| **Milli-** | `m` | $10^{-3}$ ($0.001$) | Rain/thickness (`mm`), medicine dosage (`mL`, `mg`) |
| **Micro-** | `μ` | $10^{-6}$ | Cell size (`μm`), trace nutrients (`μg`) |

### Key Cross-System Conversion Factors
- **Length:** $1\text{ in} = 2.54\text{ cm}$, $1\text{ ft} = 12\text{ in} = 0.3048\text{ m}$, $1\text{ mi} \approx 1.609\text{ km}$
- **Mass:** $1\text{ kg} \approx 2.205\text{ lb}$, $1\text{ lb} = 16\text{ oz} \approx 453.6\text{ g}$
- **Volume:** $1\text{ L} = 1{,}000\text{ mL} = 1{,}000\text{ cm}^3$, $1\text{ m}^3 = 1{,}000\text{ L}$, $1\text{ gal (US)} \approx 3.785\text{ L}$

> **Factor-Label Method:** Multiply by conversion fractions equal to $1$ so unwanted units cancel diagonally:  
> $5\text{ miles} \times \frac{1.609\text{ km}}{1\text{ mile}} = 8.045\text{ km}$.

## 2. Surface Area & Volume of 3D Solids

![Five core 3D solids with labeled dimensions for surface area and volume](./assets/diagrams/genmath-3d-solids.svg)

| Solid | Surface Area ($SA$) | Volume ($V$) | Key Notes |
| :--- | :--- | :--- | :--- |
| **Prism** | $2B + Ph$ | $Bh$ | $B$ = base area, $P$ = base perimeter; for a box, $SA = 2(lw + lh + wh)$ |
| **Cylinder** | $2\pi r^2 + 2\pi r h$ | $\pi r^2 h$ | Two circular bases + curved lateral rectangle ($2\pi r \times h$) |
| **Pyramid** | $B + \frac{1}{2}Ps$ | $\frac{1}{3}Bh$ | $s$ = slant height along the face; $h$ = perpendicular height |
| **Cone** | $\pi r^2 + \pi r s$ | $\frac{1}{3}\pi r^2 h$ | Slant height $s = \sqrt{r^2 + h^2}$ |
| **Sphere** | $4\pi r^2$ | $\frac{4}{3}\pi r^3$ | Depends only on radius $r = \frac{d}{2}$ |

> **Composite Solids:**  
> - **Volume:** Add the volumes of the joined parts (or subtract a hollow cutout).  
> - **Surface Area:** Add only the **exposed** outer faces—do **not** double-count the hidden shared interface where two solids meet!

## 3. Scales, Currency, Time & Temperature

### Map & Blueprint Scales
A scale `1 : k` means $1$ unit on the drawing equals $k$ of the **same** unit in real life. Always convert both sides to matching units before comparing.

### Currency Conversion
Use the quoted exchange rate as a conversion fraction:
$$\text{Target Amount} = \text{Source Amount} \times \frac{\text{Target Currency}}{\text{Source Currency}}$$

### Time & Temperature Conversions
- **Time:** $1\text{ day} = 24\text{ hr}$, $1\text{ hr} = 60\text{ min} = 3{,}600\text{ s}$. For **time zones**, add/subtract the UTC offset difference (moving east adds hours; moving west subtracts hours).
- **Temperature:**
  - $^\circ\text{F} = \frac{9}{5}^\circ\text{C} + 32$
  - $^\circ\text{C} = \frac{5}{9}(^\circ\text{F} - 32)$
  - $\text{K} = ^\circ\text{C} + 273.15$

## 4. Worked Examples

### Example 1: Composite Solid (Cylinder + Hemisphere Silo)
**Given:** A grain silo is a cylinder of radius $r = 3\text{ m}$ and height $h = 8\text{ m}$ topped by a hemisphere of radius $r = 3\text{ m}$.  
**Find:** Total volume and total exterior surface area (including the flat circular floor).

**Solution:**
- **Volume:** $V = V_{\text{cyl}} + V_{\text{hemi}} = \pi(3)^2(8) + \frac{1}{2}\left(\frac{4}{3}\pi(3)^3\right) = 72\pi + 18\pi = 90\pi \approx \mathbf{282.74\text{ m}^3}$.
- **Exterior Surface Area:** Floor ($\pi r^2$) + Cylinder Wall ($2\pi rh$) + Hemisphere Dome ($2\pi r^2$):
$$SA = \pi(3)^2 + 2\pi(3)(8) + 2\pi(3)^2 = 9\pi + 48\pi + 18\pi = 75\pi \approx \mathbf{235.62\text{ m}^2}$$

### Example 2: Blueprint Scale
**Given:** A house blueprint uses a scale of $1 : 50$. A living room measures $12\text{ cm}$ by $8\text{ cm}$ on paper.  
**Solution:** Actual length $= 12\text{ cm} \times 50 = 600\text{ cm} = \mathbf{6\text{ m}}$; actual width $= 8\text{ cm} \times 50 = 400\text{ cm} = \mathbf{4\text{ m}}$. Actual area $= 6 \times 4 = \mathbf{24\text{ m}^2}$.

### Example 3: Currency, Time & Temperature
- **Currency:** If $1\text{ USD} = \text{₱}58.50$, converting $\text{₱}14{,}625$ gives $\frac{14{,}625}{58.50} = \mathbf{\$250.00}$.
- **Time:** A flight leaves Manila (`UTC+8`) at `09:30` and takes $4\text{ hr } 45\text{ min}$ to Tokyo (`UTC+9`). Arrival in Manila time is `14:15`; in Tokyo time (`+1 hr`) it is **`15:15` (3:15 PM)**.
- **Temperature:** An oven recipe calls for $350^\circ\text{F}$. In Celsius: $^\circ\text{C} = \frac{5}{9}(350 - 32) = \frac{5}{9}(318) \approx \mathbf{176.7^\circ\text{C}}$.

## 5. Mastery Check (Practice Problems)

1. Convert $72\text{ km/h}$ to $\text{m/s}$.
2. A cone has radius $r = 6\text{ cm}$ and perpendicular height $h = 8\text{ cm}$. Find its slant height $s$, total surface area, and volume (in terms of $\pi$).
3. A map has a scale of $1 : 25{,}000$. Two landmarks are $6\text{ cm}$ apart on the map. What is the actual distance in kilometers?
4. Normal human body temperature is $37^\circ\text{C}$. Convert this to $^\circ\text{F}$ and $\text{K}$.

:::spoiler Step-by-Step Solutions
1. **Solution 1:**  
   $72\text{ km/h} \times \frac{1{,}000\text{ m}}{1\text{ km}} \times \frac{1\text{ h}}{3{,}600\text{ s}} = \mathbf{20\text{ m/s}}$.

2. **Solution 2:**  
   - Slant height: $s = \sqrt{6^2 + 8^2} = \sqrt{100} = \mathbf{10\text{ cm}}$.  
   - Surface area: $SA = \pi(6)^2 + \pi(6)(10) = 36\pi + 60\pi = \mathbf{96\pi\text{ cm}^2}$.  
   - Volume: $V = \frac{1}{3}\pi(6)^2(8) = \mathbf{96\pi\text{ cm}^3}$.

3. **Solution 3:**  
   $6\text{ cm} \times 25{,}000 = 150{,}000\text{ cm} = 1{,}500\text{ m} = \mathbf{1.5\text{ km}}$.

4. **Solution 4:**  
   - $^\circ\text{F} = \frac{9}{5}(37) + 32 = 66.6 + 32 = \mathbf{98.6^\circ\text{F}}$.  
   - $\text{K} = 37 + 273.15 = \mathbf{310.15\text{ K}}$.
:::