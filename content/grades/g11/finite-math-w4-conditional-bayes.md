---
id: finite-math-w4-conditional-bayes
grade: G11
subject: finite-math
subjectName: Finite Mathematics
title: Conditional Probability, Independence & Bayes' Rule
type: module
quarter: Q2
author: JV Rejuso and John Joshua Ramos
tags: module, finite-math, conditional-probability, independent-events, bayes-rule, week-4
formulas:
  - Conditional Probability | P(E \mid F) = \frac{P(E \cap F)}{P(F)}, \quad P(F) \neq 0
  - Multiplication Rule (General) | P(E \cap F) = P(E \mid F) \cdot P(F)
  - Independent Events Test | P(E \mid F) = P(E) \quad \text{or} \quad P(E \cap F) = P(E) \cdot P(F)
  - Bayes' Rule | P(E \mid F) = \frac{P(F \mid E) \cdot P(E)}{P(F)}
  - General Bayes' Rule | P(E_i \mid F) = \frac{P(E_i) \cdot P(F \mid E_i)}{P(E_1)P(F \mid E_1) + \dots + P(E_n)P(F \mid E_n)}
---

## Learning Objectives
By the end of this module, you should be able to:
- Differentiate between simple and **conditional probability**.
- Calculate conditional probabilities using $P(E \mid F) = \frac{P(E \cap F)}{P(F)}$.
- Determine if two events are **independent** or **dependent**.
- Solve probability problems using the laws of probability and **Bayes' Rule**.

## 1. Conditional Probability

An event is **conditional** when another event influences its probability. Given that conditioning event $F$ has already occurred ($P(F) \neq 0$), the sample space shrinks to $F$, and the conditional probability of $E$ given $F$ is:
$$P(E \mid F) = \frac{P(E \cap F)}{P(F)}$$
Rearranging gives the general **Multiplication Rule**: $P(E \cap F) = P(E \mid F) \cdot P(F)$.

## 2. Independent vs. Dependent Events

Two events $E$ and $F$ are **independent** if the occurrence of one does not influence the other:
$$P(E \mid F) = P(E) \quad \text{or} \quad P(F \mid E) = P(F)$$
Equivalently, $E$ and $F$ are independent if and only if:
$$P(E \cap F) = P(E) \cdot P(F)$$
Otherwise, the events are **dependent** (e.g., drawing without replacement).

## 3. Bayes' Rule & General Bayes' Rule

Named after **Thomas Bayes (1701–1761)**, **Bayes' Rule** updates the probability of a cause $E$ after observing an outcome $F$:
$$P(E \mid F) = \frac{P(F \mid E) \cdot P(E)}{P(F)}$$
When the sample space is partitioned into mutually exclusive events $E_1, E_2, \dots, E_n$ ($E_1 \cup E_2 \cup \dots \cup E_n = S$), **General Bayes' Rule** computes $P(E_i \mid F)$ by expanding $P(F)$ via the Law of Total Probability:
$$P(E_i \mid F) = \frac{P(E_i) \cdot P(F \mid E_i)}{P(E_1) \cdot P(F \mid E_1) + \dots + P(E_n) \cdot P(F \mid E_n)}$$

## 4. Worked Examples

### Example 1: Direct Conditional Probability
- **Given** $P(F) = 0.78$ and $P(E \cap F) = 0.22$:
$$P(E \mid F) = \frac{0.22}{0.78} = \frac{11}{39} \approx 0.2821$$
- **Given** $P(E) = 0.41$, $P(F) = 0.51$, $P(E \cup F) = 0.67$:  
  First find $P(E \cap F) = 0.41 + 0.51 - 0.67 = 0.25$. Then:
$$P(E \mid F) = \frac{0.25}{0.51} = \frac{25}{51} \approx 0.4902$$

### Example 2: University Admissions (Multiplication Rule)
**Given:** $55\%$ of applicants qualified ($Q$), and $81\%$ of those who qualified enrolled ($En \mid Q$).  
**Solution:** $P(Q \cap En) = P(Q) \cdot P(En \mid Q) = 0.55 \times 0.81 = 0.4455$ ($44.55\%$).

### Example 3: Independent Events (Roulette & Marbles with Replacement)
- **Roulette ($1$ to $25$, spun twice):** Primes in $1$–$25$ are $\{2, 3, 5, 7, 11, 13, 17, 19, 23\}$ ($9$ primes). Since spins are independent:
$$P(\text{both prime}) = \frac{9}{25} \times \frac{9}{25} = \frac{81}{625} = 0.1296$$
- **Marbles ($4$ blue, $3$ green, $5$ red; $2$ draws *with replacement*):** Total $= 12$.
  - **(a)** $P(\text{both blue}) = \frac{4}{12} \times \frac{4}{12} = \frac{1}{9}$.
  - **(b)** $P(\text{1st green, 2nd red}) = \frac{3}{12} \times \frac{5}{12} = \frac{15}{144} = \frac{5}{48}$.

### Example 4: Faculty & Doctorate Degree (Bayes' Rule)
**Given:** $12$ full-time ($F$) and $5$ part-time ($F^C$) faculty ($17$ total). $5$ full-time and $2$ part-time hold a doctorate ($D$).

![Probability tree for faculty status and doctorate degree](./assets/diagrams/finite-math-w4-bayes-tree.svg)

- **Bayes' Rule for $P(D \mid F)$:** Here $P(D) = \frac{7}{17}$, $P(F \mid D) = \frac{5}{7}$, and $P(F) = \frac{12}{17}$:
$$P(D \mid F) = \frac{P(F \mid D) \cdot P(D)}{P(F)} = \frac{(5/7)(7/17)}{12/17} = \frac{5}{12}$$
- **Joint Probabilities:**  
  (a) $P(D \cap F) = \frac{5}{17}$, (b) $P(D \cap F^C) = \frac{2}{17}$, (c) $P(D^C \cap F) = \frac{7}{17}$, (d) $P(D^C \cap F^C) = \frac{3}{17}$.

### Example 5: General Bayes' Rule (Surgical Masks)
**Given:** A clinic has $90$ masks from Pharmacy A ($3\%$ defect), $80$ from B ($4\%$ defect), and $100$ from C ($2\%$ defect). Total $= 270$ masks.  
**Find:** $P(A \mid \text{Defective})$.

**Solution:**
$$P(A \mid \text{Defective}) = \frac{\frac{90}{270}(0.03)}{\frac{90}{270}(0.03) + \frac{80}{270}(0.04) + \frac{100}{270}(0.02)} = \frac{2.7}{2.7 + 3.2 + 2.0} = \frac{2.7}{7.9} = \frac{27}{79} \approx 0.3418$$

## 5. Mastery Check (Practice Problems)

1. Given $P(A) = 0.6$, $P(B) = 0.5$, and $P(A \cap B) = 0.3$, are $A$ and $B$ independent? Justify.
2. In a medical screening, $2\%$ of a population has a condition ($C$). A test has a $95\%$ true positive rate ($P(+ \mid C) = 0.95$) and a $5\%$ false positive rate ($P(+ \mid C^C) = 0.05$). If a person tests positive, find $P(C \mid +)$.

:::spoiler Step-by-Step Solutions
1. **Solution 1:**  
   Check $P(A) \cdot P(B) = 0.6 \times 0.5 = 0.30 = P(A \cap B)$. Since they are equal, **$A$ and $B$ are independent**.

2. **Solution 2:**  
   Using General Bayes' Rule:  
   $$P(C \mid +) = \frac{0.02 \times 0.95}{(0.02 \times 0.95) + (0.98 \times 0.05)} = \frac{0.019}{0.019 + 0.049} = \frac{19}{68} \approx 0.2794 \text{ (27.94\%)}$$
:::
