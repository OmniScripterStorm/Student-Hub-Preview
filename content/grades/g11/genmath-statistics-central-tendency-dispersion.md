---
id: genmath-statistics-central-tendency-dispersion
grade: G11
subject: general-math
subjectName: General Mathematics
title: Measures of Central Tendency & Dispersion (Ungrouped & Grouped Data)
type: module
term: T2
author: JV Rejuso
tags: module, general-math, statistics, mean, median, mode, standard-deviation, variance, grouped-data
formulas:
  - Ungrouped Mean | \bar{x} = \frac{\sum x}{n} \quad \text{or} \quad \mu = \frac{\sum x}{N}
  - Ungrouped Median Position | \text{Pos} = \frac{n + 1}{2}
  - Range | R = X_{\max} - X_{\min}
  - Mean Absolute Deviation (MAD) | \text{MAD} = \frac{\sum |x - \bar{x}|}{n}
  - Sample Variance & Std. Dev. | s^2 = \frac{\sum (x - \bar{x})^2}{n - 1}, \quad s = \sqrt{s^2}
  - Population Variance & Std. Dev. | \sigma^2 = \frac{\sum (x - \mu)^2}{N}, \quad \sigma = \sqrt{\sigma^2}
  - Grouped Mean | \bar{x} = \frac{\sum (f \cdot X_m)}{n}
  - Grouped Median | \tilde{x} = LL_B + \left( \frac{\frac{n}{2} - cf_b}{f_m} \right) c
  - Grouped Mode | \hat{x} = LL_B + \left( \frac{\Delta_1}{\Delta_1 + \Delta_2} \right) c
---

## Learning Objectives
By the end of this module, you should be able to:
- Compute **mean**, **median**, and **mode** for both **ungrouped** and **grouped** data.
- Quantify variability using **range**, **mean absolute deviation (MAD)**, **variance**, and **standard deviation** (distinguishing sample $n - 1$ from population $N$).
- Interpret **distribution skewness** by comparing the relative positions of the mean, median, and mode.

## 1. Central Tendency vs. Dispersion

| Dimension | Purpose | Core Metrics |
| :--- | :--- | :--- |
| **Central Tendency** | Locates a single representative center of the dataset | Mean ($\bar{x}, \mu$), Median ($\tilde{x}$), Mode ($\hat{x}$) |
| **Dispersion / Variability** | Quantifies how tightly or widely scores scatter around the center | Range ($R$), MAD, Variance ($s^2, \sigma^2$), Standard Deviation ($s, \sigma$) |

- **Ungrouped (Raw) Data:** Individual observations (e.g., $8$ quiz scores).
- **Grouped Data:** Large datasets ($n \ge 30$) organized into class intervals with frequencies $f$ and class marks $X_m = \frac{LL + UL}{2}$.

## 2. Ungrouped Data: Center & Spread

### Ungrouped Central Tendency
- **Mean ($\bar{x} = \frac{\sum x}{n}$):** Balance point; **highly sensitive** to extreme outliers.
- **Median ($\tilde{x}$):** Always sort data in ascending order first! If $n$ is **odd**, take the value at position $\frac{n + 1}{2}$. If $n$ is **even**, average the two middle values at positions $\frac{n}{2}$ and $\frac{n}{2} + 1$. **Resistant** to outliers.
- **Mode ($\hat{x}$):** Most frequent score (unimodal, bimodal, multimodal, or none).

### Ungrouped Dispersion
> **Exam Trap:** Check whether the problem describes a **sample** ($s, s^2$, divide by **$n - 1$**) or a **population** ($\sigma, \sigma^2$, divide by **$N$**). Dividing a sample by $n$ underestimates variability.

## 3. Worked Example: Ungrouped Data ($n = 8$ Quiz Scores)

**Dataset:** $92, 85, 78, 88, 96, 85, 90, 82 \implies$ **Sorted:** $\{78, 82, 85, 85, 88, 90, 92, 96\}$.
- **Mean:** $\bar{x} = \frac{696}{8} = \mathbf{87.0}$
- **Median:** Average of 4th ($85$) and 5th ($88$) scores: $\tilde{x} = \frac{85 + 88}{2} = \mathbf{86.5}$
- **Mode:** $\hat{x} = \mathbf{85}$ *(appears twice)*

| Score $x$ | $x - \bar{x}$ | $\|x - \bar{x}\|$ | $(x - \bar{x})^2$ |
| :---: | :---: | :---: | :---: |
| $78$ | $-9.0$ | $9.0$ | $81.00$ |
| $82$ | $-5.0$ | $5.0$ | $25.00$ |
| $85$ | $-2.0$ | $2.0$ | $4.00$ |
| $85$ | $-2.0$ | $2.0$ | $4.00$ |
| $88$ | $+1.0$ | $1.0$ | $1.00$ |
| $90$ | $+3.0$ | $3.0$ | $9.00$ |
| $92$ | $+5.0$ | $5.0$ | $25.00$ |
| $96$ | $+9.0$ | $9.0$ | $81.00$ |
| **Total** | **$\sum = 0$** | **$\sum = 36.0$** | **$\sum = 230.00$** |

- **Range:** $R = 96 - 78 = \mathbf{18\text{ points}}$
- **MAD:** $\text{MAD} = \frac{36.0}{8} = \mathbf{4.50\text{ points}}$
- **Sample Variance:** $s^2 = \frac{230.00}{8 - 1} = \frac{230.00}{7} \approx \mathbf{32.857\text{ points}^2}$
- **Sample Standard Deviation:** $s = \sqrt{32.857} \approx \mathbf{5.73\text{ points}}$

## 4. Worked Example: Grouped Data ($n = 50$ Diagnostic Scores)

| Class Interval | $f$ | Class Mark ($X_m$) | $f \cdot X_m$ | Class Boundaries | $<cf$ |
| :---: | :---: | :---: | :---: | :---: | :---: |
| $50 - 59$ | $4$ | $54.5$ | $218.0$ | $49.5 - 59.5$ | $4$ |
| $60 - 69$ | $8$ | $64.5$ | $516.0$ | $59.5 - 69.5$ | $12$ |
| **$70 - 79$** | **$16$** | **$74.5$** | **$1192.0$** | **$69.5 - 79.5$** | **$28$ (Median & Modal)** |
| $80 - 89$ | $14$ | $84.5$ | $1183.0$ | $79.5 - 89.5$ | $42$ |
| $90 - 99$ | $8$ | $94.5$ | $756.0$ | $89.5 - 99.5$ | $50$ |
| **Total** | **$n = 50$** | — | **$\sum = 3865.0$** | — | — |

1. **Grouped Mean:** $\bar{x} = \frac{3865.0}{50} = \mathbf{77.30}$
2. **Grouped Median:** $\frac{n}{2} = 25$ falls in class $70 - 79$ ($LL_B = 69.5$, $cf_b = 12$, $f_m = 16$, $c = 10$):
$$\tilde{x} = 69.5 + \left( \frac{25 - 12}{16} \right)(10) = 69.5 + 8.125 = \mathbf{77.625} \approx \mathbf{77.63}$$
3. **Grouped Mode:** Highest frequency is $16$ in $70 - 79$ ($\Delta_1 = 16 - 8 = 8$, $\Delta_2 = 16 - 14 = 2$):
$$\hat{x} = 69.5 + \left( \frac{8}{8 + 2} \right)(10) = 69.5 + 8 = \mathbf{77.50}$$

## 5. Distribution Skewness & Selection Guide

![Three distribution curves illustrating negatively skewed, symmetrical, and positively skewed shapes](./assets/diagrams/genmath-skewness-curves.svg)

| Shape | Relationship | Best Measure of Center |
| :--- | :--- | :--- |
| **Symmetrical / Normal** | $\text{Mean} \approx \text{Median} \approx \text{Mode}$ | **Mean** (uses all data points) |
| **Positively Skewed (Right)** | $\text{Mode} < \text{Median} < \text{Mean}$ | **Median** (resists high outliers like salaries) |
| **Negatively Skewed (Left)** | $\text{Mean} < \text{Median} < \text{Mode}$ | **Median** (resists low outliers) |

## 6. Mastery Check (Practice Problems)

1. A sample of $5$ daily temperatures ($^\circ\text{C}$) is $\{28, 30, 31, 31, 35\}$. Compute the **mean**, **median**, **mode**, and **sample standard deviation ($s$)**.
2. A survey of household incomes in a city has a **mean** of `₱85,000` and a **median** of `₱42,000`. What is the skewness of the distribution, and which measure best represents a typical household?

:::spoiler Step-by-Step Solutions
1. **Solution 1:**  
   - $\bar{x} = \frac{155}{5} = 31^\circ\text{C}$; $\tilde{x} = 31^\circ\text{C}$; $\hat{x} = 31^\circ\text{C}$.  
   - Deviations from $31$: $-3, -1, 0, 0, +4 \implies \sum(x - \bar{x})^2 = 9 + 1 + 0 + 0 + 16 = 26$.  
   - $s^2 = \frac{26}{5 - 1} = 6.5 \implies s = \sqrt{6.5} \approx 2.55^\circ\text{C}$.

2. **Solution 2:**  
   Since $\text{Mean} > \text{Median}$, the distribution is **positively skewed (right-skewed)** due to very high outlier incomes. The **median (`₱42,000`)** best represents a typical household.
:::