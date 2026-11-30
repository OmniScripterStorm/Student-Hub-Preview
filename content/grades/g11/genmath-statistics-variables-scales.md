---
id: genmath-statistics-variables-scales
grade: G11
subject: general-math
subjectName: General Mathematics
title: Statistical Variables, Data, & Scales of Measurement
type: module
term: T2
author: JV Rejuso
tags: module, general-math, statistics, variables, discrete, continuous, noir, scales-of-measurement
---

## Learning Objectives
By the end of this module, you should be able to:
- Define **statistical variable**, **observation**, **data**, and **dataset**.
- Distinguish **qualitative (categorical)** from **quantitative (numerical)** variables—including numeric IDs.
- Differentiate **discrete** and **continuous** quantitative variables.
- Classify variables across Stevens' four scales of measurement: **Nominal, Ordinal, Interval, and Ratio (NOIR)**.

## 1. Variables, Observations, and Data

- **Statistical Variable:** A characteristic or attribute that can take on different values across entities (e.g., age, sex, mass, test score, pulse rate).
- **Data Value (Observation):** The specific value recorded for one entity (e.g., one student's age of `17`).
- **Data:** Recorded observations collected systematically for an investigative purpose.
- **Dataset:** A collection of organized data values structured into tables, rows, and columns.

## 2. Qualitative vs. Quantitative Data

| Classification | Nature of Data | Typical Questions | Examples | Analytical Rule |
| :--- | :--- | :--- | :--- | :--- |
| **Qualitative** (Categorical) | Non-numerical qualities, categories, or labels | *Which category? What kind?* | Blood type (`A, B, AB, O`), sex, SHS strand, eye color | Numeric IDs (jersey `#23`, student LRN, zip code) are **qualitative**; arithmetic on them is meaningless |
| **Quantitative** (Numerical) | Counts or measurements with true numeric magnitude | *How many? How much?* | Age, height (`cm`), mass (`kg`), income (`₱`), test score | Arithmetic (`+`, `-`, averaging) is valid and interpretable |

### Discrete vs. Continuous Quantitative Variables

| Feature | Discrete Variable | Continuous Variable |
| :--- | :--- | :--- |
| **How Obtained** | **Counted** ("Count it" $\implies$ Discrete) | **Measured** ("Measure it" $\implies$ Continuous) |
| **Possible Values** | Distinct, countable values ($0, 1, 2, \dots$) with gaps between them | Any real value within an interval, limited only by instrument precision |
| **Examples** | Number of siblings, enrolled STEM students, text messages sent | Sprint time (`10.42 s`), body temp (`36.8 °C`), height (`168.4 cm`), mass (`54.25 kg`) |

> **Nuance:** Age recorded in whole years (e.g., `16`) is still fundamentally **continuous** because it measures elapsed time. Classify by the underlying physical property.

## 3. The Four Scales of Measurement (NOIR)

Formulated by psychologist **Stanley Smith Stevens (1946)**, the four scales form a cumulative hierarchy:

![Stevens' four scales of measurement hierarchy: Nominal, Ordinal, Interval, and Ratio](./assets/diagrams/genmath-scales-noir.svg)

| Scale | Order? | Equal Intervals? | True Zero? | Permissible Stats & Math | Examples |
| :--- | :---: | :---: | :---: | :--- | :--- |
| **1. Nominal** | No | No | No | Equality (`=`, `≠`), frequencies, **Mode** | Blood type, SHS strand, student ID |
| **2. Ordinal** | Yes | No | No | Ranking (`<`, `>`), **Median**, percentiles | Likert scale (`1–5`), honors rank, shirt size |
| **3. Interval** | Yes | Yes | No (Arbitrary) | `+`, `-`, differences, **Mean**, **Std. Dev.** | Temp (`°C`, `°F`), calendar years (`2026`), IQ |
| **4. Ratio** | Yes | Yes | Yes (True Zero) | All math (`+`, `-`, `×`, `÷`), **ratios** | Height (`cm`), mass (`kg`), age, time (`s`), income (`₱`) |

> **Why $0^\circ\text{C}$ Is Interval (Not Ratio):** $0^\circ\text{C}$ is merely the freezing point of water, not the absence of heat ($0\text{ K} = -273.15^\circ\text{C}$). Differences are valid ($30^\circ\text{C} - 20^\circ\text{C} = 10^\circ\text{C}$), but ratios are not ($40^\circ\text{C}$ is *not* twice as hot as $20^\circ\text{C}$).

## 4. Worked Classification Matrix

| Variable | Data Type | Discrete / Continuous | Scale | Rationale |
| :--- | :--- | :--- | :--- | :--- |
| Favorite Subject | Qualitative | — | **Nominal** | Categories with no intrinsic order |
| Likert Agreement (`1–5`) | Qualitative | — | **Ordinal** | Ordered ranks, but uneven subjective gaps |
| Body Temp (`°C`) | Quantitative | Continuous | **Interval** | Equal degrees, arbitrary zero |
| Number of Siblings | Quantitative | Discrete | **Ratio** | Countable; `0` = none; `4` is twice `2` |
| Height (`cm`) | Quantitative | Continuous | **Ratio** | Measured; `0 cm` = no height; ratios hold |
| Student LRN / ID | Qualitative | — | **Nominal** | Unique identifier; arithmetic invalid |
| 100m Race Time (`s`) | Quantitative | Continuous | **Ratio** | True zero (`0.00 s`); `10 s` is half `20 s` |

## 5. Mastery Check (Practice Problems)

Classify each variable by **(1) Qualitative vs. Quantitative**, **(2) Discrete vs. Continuous** (if quantitative), and **(3) Scale of Measurement**:
1. Number of text messages sent by a student today.
2. Favorite social media platform (`TikTok`, `Instagram`, `Facebook`, `X`).
3. Cafeteria food satisfaction rating from `1` to `5`.
4. Forehead temperature in `°C`.
5. Are Student ID numbers quantitative? Why or why not?

:::spoiler Step-by-Step Solutions
1. **Quantitative, Discrete, Ratio:** Counted in whole numbers; `0` means none sent, and `20` is twice `10`.
2. **Qualitative, Nominal:** Descriptive labels with no natural ranking.
3. **Qualitative, Ordinal:** Clear hierarchy from `1` to `5`, but psychological spacing between ranks is not guaranteed equal.
4. **Quantitative, Continuous, Interval:** Measured along a continuum with equal degrees, but `0 °C` is an arbitrary baseline.
5. **No — Qualitative and Nominal:** The digits act solely as a unique name tag; adding or averaging ID numbers is meaningless.
:::