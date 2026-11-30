---
id: genmath-probability-distribution
grade: G11
subject: general-math
subjectName: General Mathematics
title: Probability Distributions & Random Variables
type: module
term: T2
author: John Joshua Ramos
tags: module, general-math, statistics, probability-distribution, random-variable, expected-value, normal-distribution, z-score
formulas:
  - Discrete Probability Sum | 0 \le P(X = x) \le 1 \quad \text{and} \quad \sum P(X = x) = 1
  - Expected Value (Mean) | \mu = E(X) = \sum [x \cdot P(x)]
  - Discrete Variance | \sigma^2 = \sum [(x - \mu)^2 \cdot P(x)] = \sum [x^2 \cdot P(x)] - \mu^2
  - Discrete Standard Deviation | \sigma = \sqrt{\sigma^2}
  - Z-Score Standardization | z = \frac{x - \mu}{\sigma}
---

## Learning Objectives
By the end of this module, you should be able to:
- Distinguish **discrete** and **continuous random variables** and construct a discrete probability distribution table.
- Verify whether a given table represents a valid probability distribution.
- Compute the **mean (expected value)**, **variance**, and **standard deviation** of a discrete random variable.
- Apply the **Normal Distribution**, **Empirical Rule (68–95–99.7%)**, and **Z-scores** to solve probability problems.

## 1. Random Variables & Probability Distributions

A **random variable ($X$)** assigns a numerical value to each outcome of a random experiment.
- **Discrete Random Variable:** Takes countable values ($0, 1, 2, \dots$), such as the number of heads in $3$ coin tosses or defective items in a batch.
- **Continuous Random Variable:** Takes any real value across an interval, such as height, mass, or reaction time.

### Properties of a Discrete Probability Distribution
A table or formula assigning probabilities $P(x)$ to every possible value $x$ of a discrete random variable $X$ is **valid** if and only if:
1. $0 \le P(x) \le 1$ for every value $x$.
2. $\sum P(x) = 1$ (all probabilities sum to exactly $1$).

![Discrete probability histogram and Normal Distribution Empirical Rule](./assets/diagrams/genmath-probability-distribution.svg)

## 2. Expected Value, Variance, and Standard Deviation

For a discrete random variable $X$:
- **Mean / Expected Value ($\mu = E(X)$):** The long-run average outcome:
$$\mu = \sum [x \cdot P(x)]$$
- **Variance ($\sigma^2$):** The probability-weighted average of squared deviations from $\mu$:
$$\sigma^2 = \sum [(x - \mu)^2 \cdot P(x)] = \sum [x^2 \cdot P(x)] - \mu^2$$
- **Standard Deviation ($\sigma$):** $\sigma = \sqrt{\sigma^2}$, measuring spread in the original units of $X$.

> **Key Insight:** The shortcut formula $\sigma^2 = \sum [x^2 \cdot P(x)] - \mu^2$ is usually faster and less prone to rounding errors when $\mu$ is a decimal.

## 3. Worked Example: Discrete Distribution (2 Coin Tosses)

**Given:** Toss a fair coin $2$ times. Let $X$ = number of heads ($S = \{TT, TH, HT, HH\}$).

| $x$ (Heads) | $P(x)$ | $x \cdot P(x)$ | $x^2 \cdot P(x)$ |
| :---: | :---: | :---: | :---: |
| $0$ | $0.25$ | $0.00$ | $0.00$ |
| $1$ | $0.50$ | $0.50$ | $0.50$ |
| $2$ | $0.25$ | $0.50$ | $1.00$ |
| **Total** | **$\sum = 1.00$** | **$\mu = 1.00$** | **$\sum = 1.50$** |

- **Validity check:** All $P(x) \in [0, 1]$ and $\sum P(x) = 1.00$.
- **Expected Value:** $\mu = E(X) = 1.00$ head.
- **Variance & Standard Deviation:**
$$\sigma^2 = 1.50 - (1.00)^2 = 0.50 \implies \sigma = \sqrt{0.50} \approx 0.71 \text{ heads}$$

## 4. Normal Distribution & Z-Scores

A **Normal Distribution** is a symmetric, bell-shaped continuous distribution completely described by its mean $\mu$ and standard deviation $\sigma$.

### Empirical Rule (68–95–99.7% Rule)
- **$68\%$** of data falls within $\mu \pm 1\sigma$.
- **$95\%$** of data falls within $\mu \pm 2\sigma$.
- **$99.7\%$** of data falls within $\mu \pm 3\sigma$.

### Standardizing with Z-Scores
To compare values from different normal distributions or look up probabilities in a Z-table, convert $x$ to a **standard normal variable $z$** ($\mu = 0, \sigma = 1$):
$$z = \frac{x - \mu}{\sigma}$$

### Worked Example: Exam Score Standardization
**Given:** Exam scores are normally distributed with $\mu = 75$ and $\sigma = 8$. A student scores $x = 87$.  
**Solution:**
$$z = \frac{87 - 75}{8} = \frac{12}{8} = +1.50$$
The student scored **$1.50$ standard deviations above the mean**. Looking up $z = 1.50$ in the $0$-to-$z$ table below gives $A(1.50) = 0.4332$, so $P(X \le 87) = 0.5000 + 0.4332 = 0.9332$ ($93.32\%$).

## 5. Using the Standard Normal Table ($0$ to $z$ Variant)

This table gives the **area $A(z) = P(0 \le Z \le z)$** under the standard normal curve between the mean ($0$) and a positive $z$-score. Because the normal curve is symmetric around $0$ with total area $1.0000$ ($0.5000$ on each side), you can find any probability in three steps:

1. **Split $z$ into Row + Column:** Use the ones and tenths place for the **row** and the hundredths place for the **column** (e.g., for $z = 1.25$, look at row **`1.2`** and column **`0.05`** $\implies A(1.25) = \mathbf{0.3944}$).
2. **Use Symmetry for Negative $z$:** The area between $-z$ and $0$ equals the area between $0$ and $+z$: $A(-z) = A(z)$.
3. **Combine with $0.5000$ by Region:**

| Desired Region | Formula Using $A(z) = P(0 \le Z \le z)$ | Example ($z = 1.25$) |
| :--- | :--- | :--- |
| **Between $0$ and $z$** | $A(z)$ | $0.3944$ |
| **To the left of $+z$** ($P(Z \le z)$) | $0.5000 + A(z)$ | $0.5000 + 0.3944 = 0.8944$ |
| **To the right of $+z$** ($P(Z \ge z)$) | $0.5000 - A(z)$ | $0.5000 - 0.3944 = 0.1056$ |
| **Between $z_1$ and $z_2$ (same side)** | $\|A(z_2) - A(z_1)\|$ | $P(1.00 \le Z \le 1.25) = 0.3944 - 0.3413 = 0.0531$ |
| **Between $-z_1$ and $+z_2$ (opposite sides)** | $A(z_1) + A(z_2)$ | $P(-1.00 \le Z \le 1.25) = 0.3413 + 0.3944 = 0.7357$ |

### Standard Normal Table ($z = 0.00$ to $3.49$, Area from $0$ to $z$)

| $z$ | 0.00 | 0.01 | 0.02 | 0.03 | 0.04 | 0.05 | 0.06 | 0.07 | 0.08 | 0.09 |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **0.0** | 0.0000 | 0.0040 | 0.0080 | 0.0120 | 0.0160 | 0.0199 | 0.0239 | 0.0279 | 0.0319 | 0.0359 |
| **0.1** | 0.0398 | 0.0438 | 0.0478 | 0.0517 | 0.0557 | 0.0596 | 0.0636 | 0.0675 | 0.0714 | 0.0753 |
| **0.2** | 0.0793 | 0.0832 | 0.0871 | 0.0910 | 0.0948 | 0.0987 | 0.1026 | 0.1064 | 0.1103 | 0.1141 |
| **0.3** | 0.1179 | 0.1217 | 0.1255 | 0.1293 | 0.1331 | 0.1368 | 0.1406 | 0.1443 | 0.1480 | 0.1517 |
| **0.4** | 0.1554 | 0.1591 | 0.1628 | 0.1664 | 0.1700 | 0.1736 | 0.1772 | 0.1808 | 0.1844 | 0.1879 |
| **0.5** | 0.1915 | 0.1950 | 0.1985 | 0.2019 | 0.2054 | 0.2088 | 0.2123 | 0.2157 | 0.2190 | 0.2224 |
| **0.6** | 0.2257 | 0.2291 | 0.2324 | 0.2357 | 0.2389 | 0.2422 | 0.2454 | 0.2486 | 0.2517 | 0.2549 |
| **0.7** | 0.2580 | 0.2611 | 0.2642 | 0.2673 | 0.2704 | 0.2734 | 0.2764 | 0.2794 | 0.2823 | 0.2852 |
| **0.8** | 0.2881 | 0.2910 | 0.2939 | 0.2967 | 0.2995 | 0.3023 | 0.3051 | 0.3078 | 0.3106 | 0.3133 |
| **0.9** | 0.3159 | 0.3186 | 0.3212 | 0.3238 | 0.3264 | 0.3289 | 0.3315 | 0.3340 | 0.3365 | 0.3389 |
| **1.0** | 0.3413 | 0.3438 | 0.3461 | 0.3485 | 0.3508 | 0.3531 | 0.3554 | 0.3577 | 0.3599 | 0.3621 |
| **1.1** | 0.3643 | 0.3665 | 0.3686 | 0.3708 | 0.3729 | 0.3749 | 0.3770 | 0.3790 | 0.3810 | 0.3830 |
| **1.2** | 0.3849 | 0.3869 | 0.3888 | 0.3907 | 0.3925 | 0.3944 | 0.3962 | 0.3980 | 0.3997 | 0.4015 |
| **1.3** | 0.4032 | 0.4049 | 0.4066 | 0.4082 | 0.4099 | 0.4115 | 0.4131 | 0.4147 | 0.4162 | 0.4177 |
| **1.4** | 0.4192 | 0.4207 | 0.4222 | 0.4236 | 0.4251 | 0.4265 | 0.4279 | 0.4292 | 0.4306 | 0.4319 |
| **1.5** | 0.4332 | 0.4345 | 0.4357 | 0.4370 | 0.4382 | 0.4394 | 0.4406 | 0.4418 | 0.4429 | 0.4441 |
| **1.6** | 0.4452 | 0.4463 | 0.4474 | 0.4484 | 0.4495 | 0.4505 | 0.4515 | 0.4525 | 0.4535 | 0.4545 |
| **1.7** | 0.4554 | 0.4564 | 0.4573 | 0.4582 | 0.4591 | 0.4599 | 0.4608 | 0.4616 | 0.4625 | 0.4633 |
| **1.8** | 0.4641 | 0.4649 | 0.4656 | 0.4664 | 0.4671 | 0.4678 | 0.4686 | 0.4693 | 0.4699 | 0.4706 |
| **1.9** | 0.4713 | 0.4719 | 0.4726 | 0.4732 | 0.4738 | 0.4744 | 0.4750 | 0.4756 | 0.4761 | 0.4767 |
| **2.0** | 0.4772 | 0.4778 | 0.4783 | 0.4788 | 0.4793 | 0.4798 | 0.4803 | 0.4808 | 0.4812 | 0.4817 |
| **2.1** | 0.4821 | 0.4826 | 0.4830 | 0.4834 | 0.4838 | 0.4842 | 0.4846 | 0.4850 | 0.4854 | 0.4857 |
| **2.2** | 0.4861 | 0.4864 | 0.4868 | 0.4871 | 0.4875 | 0.4878 | 0.4881 | 0.4884 | 0.4887 | 0.4890 |
| **2.3** | 0.4893 | 0.4896 | 0.4898 | 0.4901 | 0.4904 | 0.4906 | 0.4909 | 0.4911 | 0.4913 | 0.4916 |
| **2.4** | 0.4918 | 0.4920 | 0.4922 | 0.4925 | 0.4927 | 0.4929 | 0.4931 | 0.4932 | 0.4934 | 0.4936 |
| **2.5** | 0.4938 | 0.4940 | 0.4941 | 0.4943 | 0.4945 | 0.4946 | 0.4948 | 0.4949 | 0.4951 | 0.4952 |
| **2.6** | 0.4953 | 0.4955 | 0.4956 | 0.4957 | 0.4959 | 0.4960 | 0.4961 | 0.4962 | 0.4963 | 0.4964 |
| **2.7** | 0.4965 | 0.4966 | 0.4967 | 0.4968 | 0.4969 | 0.4970 | 0.4971 | 0.4972 | 0.4973 | 0.4974 |
| **2.8** | 0.4974 | 0.4975 | 0.4976 | 0.4977 | 0.4977 | 0.4978 | 0.4979 | 0.4979 | 0.4980 | 0.4981 |
| **2.9** | 0.4981 | 0.4982 | 0.4982 | 0.4983 | 0.4984 | 0.4984 | 0.4985 | 0.4985 | 0.4986 | 0.4986 |
| **3.0** | 0.4987 | 0.4987 | 0.4987 | 0.4988 | 0.4988 | 0.4989 | 0.4989 | 0.4989 | 0.4990 | 0.4990 |
| **3.1** | 0.4990 | 0.4991 | 0.4991 | 0.4991 | 0.4992 | 0.4992 | 0.4992 | 0.4992 | 0.4993 | 0.4993 |
| **3.2** | 0.4993 | 0.4993 | 0.4994 | 0.4994 | 0.4994 | 0.4994 | 0.4994 | 0.4995 | 0.4995 | 0.4995 |
| **3.3** | 0.4995 | 0.4995 | 0.4995 | 0.4996 | 0.4996 | 0.4996 | 0.4996 | 0.4996 | 0.4996 | 0.4997 |
| **3.4** | 0.4997 | 0.4997 | 0.4997 | 0.4997 | 0.4997 | 0.4997 | 0.4997 | 0.4997 | 0.4997 | 0.4998 |

## 6. Mastery Check (Practice Problems)

1. Determine if $P(1) = 0.35$, $P(2) = 0.45$, $P(3) = 0.25$ forms a valid discrete probability distribution.
2. A raffle sells $100$ tickets at `₱50` each with one `₱2,000` prize. Let $X$ be the net gain of buying one ticket (`+1950` with probability `0.01`, `-50` with probability `0.99`). Find $E(X)$.
3. Heights are normally distributed with $\mu = 165\text{ cm}$ and $\sigma = 5\text{ cm}$. Using the Empirical Rule, what percentage of people are between $155\text{ cm}$ and $175\text{ cm}$?
4. Using the $0$-to-$z$ Standard Normal Table above, find $P(-0.85 \le Z \le 1.42)$.

:::spoiler Step-by-Step Solutions
1. **Solution 1:**  
   Sum: $0.35 + 0.45 + 0.25 = 1.05 \neq 1$. **Not valid** because the probabilities exceed $1$.

2. **Solution 2:**  
   $E(X) = 1950(0.01) + (-50)(0.99) = 19.50 - 49.50 = -\text{₱}30.00$ (expected net loss of `₱30` per ticket).

3. **Solution 3:**  
   $155 = 165 - 2(5)$ and $175 = 165 + 2(5)$, which is $\mu \pm 2\sigma$. By the Empirical Rule, **$95\%$** of people fall in this range.

4. **Solution 4:**  
   From the table: $A(0.85) = 0.3023$ and $A(1.42) = 0.4222$. Since they are on opposite sides of $0$, add them: $0.3023 + 0.4222 = 0.7245$ ($72.45\%$).
:::