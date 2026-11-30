---
id: genmath-sampling
grade: G11
subject: general-math
subjectName: General Mathematics
title: Sampling Techniques & Sample Size Determination
type: module
term: T2
author: John Joshua Ramos
tags: module, general-math, statistics, sampling, slovins-formula, parameter, statistic, probability-sampling
formulas:
  - Slovin's Formula (Sample Size) | n = \frac{N}{1 + Ne^2}
  - Systematic Sampling Interval | k = \frac{N}{n}
  - Stratified Proportional Allocation | n_h = n \cdot \frac{N_h}{N}
---

## Learning Objectives
By the end of this module, you should be able to:
- Distinguish **population** vs. **sample** and **parameter** vs. **statistic**.
- Differentiate **probability** and **non-probability sampling** techniques and choose the right method for a study.
- Determine an appropriate **sample size** using **Slovin's Formula** and allocate samples across strata.

## 1. Population vs. Sample & Parameter vs. Statistic

| Concept | Population | Sample |
| :--- | :--- | :--- |
| **Definition** | The **entire** group of individuals or objects of interest (size $N$) | A **subset** selected from the population to represent it (size $n$) |
| **Numerical Summary** | **Parameter** (e.g., $\mu$, $\sigma$, $P$) | **Statistic** (e.g., $\bar{x}$, $s$, $\hat{p}$) |
| **Example** | Mean grade of **all** 1,200 TagSci SHS students ($\mu$) | Mean grade of **150** randomly surveyed students ($\bar{x}$) |

## 2. Probability vs. Non-Probability Sampling

![Four probability sampling methods: Simple Random, Systematic, Stratified, and Cluster](./assets/diagrams/genmath-sampling-methods.svg)

### Probability Sampling (Random — Unbiased Representation)
Every member of the population has a **known, non-zero** chance of selection:
- **Simple Random Sampling (SRS):** Every member has an equal chance (e.g., lottery, random number generator).
- **Systematic Sampling:** Pick a random starting point, then select every **$k$-th** member ($k = \frac{N}{n}$).
- **Stratified Random Sampling:** Divide the population into homogeneous subgroups (**strata**, e.g., Grade 11 vs. Grade 12) and randomly sample from **every** stratum proportionally.
- **Cluster Sampling:** Divide the population into natural groups (**clusters**, e.g., barangays or sections), randomly pick a few clusters, and include **all** members inside those chosen clusters.

### Non-Probability Sampling (Non-Random — Exploratory Use)
Selection is based on judgment or availability, which can introduce **selection bias**:
- **Convenience:** Surveying whoever is easiest to reach (e.g., friends in the hallway).
- **Purposive (Judgmental):** Selecting specific experts or cases that fit a strict criterion.
- **Quota:** Filling predetermined subgroup counts non-randomly.
- **Snowball:** Current participants recruit hard-to-reach peers.

> **Stratified vs. Cluster:** In **Stratified**, you sample *some* from **every** group. In **Cluster**, you sample **all** from *some* randomly chosen groups.

## 3. Determining Sample Size (Slovin's Formula)

When the population size $N$ is known and you set a margin of error $e$ (e.g., $e = 0.05$ for $5\%$):
$$n = \frac{N}{1 + Ne^2}$$
*(Always **round up** $n$ to the next whole person if $n$ has a decimal, so your sample meets the required precision.)*

## 4. Worked Examples

### Example 1: Slovin's Formula + Stratified Allocation
**Given:** A school has $N = 1{,}000$ students: $600$ in Grade 11 and $400$ in Grade 12. Use a $5\%$ margin of error ($e = 0.05$).  
**Find:** Required sample size $n$ and the proportional sample from each grade.

**Solution:**
1. **Total sample size:**
$$n = \frac{1{,}000}{1 + 1{,}000(0.05)^2} = \frac{1{,}000}{1 + 2.5} = \frac{1{,}000}{3.5} \approx 285.71 \implies \mathbf{286\text{ students}}$$
2. **Proportional allocation:**
   - **Grade 11:** $286 \times \frac{600}{1{,}000} = 171.6 \approx \mathbf{172\text{ students}}$
   - **Grade 12:** $286 \times \frac{400}{1{,}000} = 114.4 \approx \mathbf{114\text{ students}}$ *(Check: $172 + 114 = 286$.)*

### Example 2: Systematic Sampling Interval
**Given:** Select $n = 40$ students from an alphabetical list of $N = 600$ students.  
**Solution:** $k = \frac{600}{40} = 15$. Pick a random number from $1$ to $15$ (say, $7$), then select `#7, #22, #37, #52, ...`.

## 5. Mastery Check (Practice Problems)

1. Identify whether each value is a **parameter** or a **statistic**: (a) The average height of *all* 450 Grade 11 students is `164.2 cm`; (b) A poll of `80` voters finds `62%` favor a new policy.
2. Identify the sampling method: (a) A researcher randomly picks `4` out of `15` sections and surveys *every* student in those `4` sections; (b) A researcher surveys the first `30` students entering the library.
3. Using Slovin's Formula with $e = 0.05$, find the required sample size for a barangay of $N = 2{,}400$ households.

:::spoiler Step-by-Step Solutions
1. **(a) Parameter** (describes the entire population of 450); **(b) Statistic** (describes a sample of 80).
2. **(a) Cluster Sampling** (all members inside randomly chosen clusters); **(b) Convenience Sampling** (non-probability).
3. $n = \frac{2{,}400}{1 + 2{,}400(0.05)^2} = \frac{2{,}400}{1 + 6} = \frac{2{,}400}{7} \approx 342.86 \implies \mathbf{343\text{ households}}$.
:::