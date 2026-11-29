---
id: finite-math-w3-probability
grade: G11
subject: finite-math
subjectName: Finite Mathematics
title: Probability of Events
type: module
quarter: Q2
author: JV Rejuso and John Joshua Ramos
tags: module, finite-math, probability, sample-space, mutually-exclusive, complement, week-3
formulas:
  - Classical Probability | P(E) = \frac{n(E)}{n(S)}
  - Probability Bounds | 0 \le P(E) \le 1, \quad P(\emptyset) = 0, \quad P(S) = 1
  - Mutually Exclusive Union | P(E \cup F) = P(E) + P(F)
  - General Addition Rule | P(E \cup F) = P(E) + P(F) - P(E \cap F)
  - Law of Total Probability (Partition) | P(E_1) + P(E_2) + \dots + P(E_n) = 1
  - Complement Rule | P(E^C) = 1 - P(E)
---

## Learning Objectives
By the end of this module, you should be able to:
- Illustrate sample spaces $S$ and events $E$ for random experiments.
- Calculate the classical probability of an event using $P(E) = \frac{n(E)}{n(S)}$.
- Determine if two or more events are mutually exclusive.
- Calculate the probability of the union of two events and the complement of an event.

## 1. Random Experiments, Sample Spaces, and Events

- **Random Experiment:** An activity that can be repeated under the same conditions yielding observable results (e.g., picking a card from a standard deck, rolling a pair of dice, tossing a fair coin). Each result is an **outcome**.
- **Sample Space ($S$):** The set of **all** possible outcomes of an experiment.
- **Event ($E$):** Any subset of the sample space ($E \subseteq S$).

### Probability of an Event & Its Properties
If $S$ consists of equally likely outcomes, the probability of event $E$ is:
$$P(E) = \frac{n(E)}{n(S)}$$
For any event $E$ in a finite sample space $S$:
1. $0 \le P(E) \le 1$.
2. $P(\emptyset) = 0$ — an **impossible event** has no chance of occurring.
3. $P(S) = 1$ — a **sure event** will certainly occur.

## 2. Union, Mutually Exclusive Events, and Complements

- **Mutually Exclusive Events:** Two events $E$ and $F$ that cannot occur at the same time ($E \cap F = \emptyset$). For mutually exclusive events:
$$P(E \cup F) = P(E) + P(F)$$
- **Law of Total Probability (Partition):** If $E_1, E_2, \dots, E_n$ are mutually exclusive events whose union is the entire sample space ($E_1 \cup E_2 \cup \dots \cup E_n = S$), then:
$$P(E_1) + P(E_2) + \dots + P(E_n) = 1$$
- **General Union of Two Events (Not Mutually Exclusive):**
$$P(E \cup F) = P(E) + P(F) - P(E \cap F)$$
- **Complement of an Event ($E^C$):** Since $E$ and $E^C$ are mutually exclusive and cover $S$, $P(E) + P(E^C) = 1$, so:
$$P(E^C) = 1 - P(E)$$

## 3. Worked Examples

### Example 1: Octahedral Die ($D_8$) Sample Space
**Given:** Roll a fair 8-sided die ($S = \{1, 2, 3, 4, 5, 6, 7, 8\}$). Let $A$ = less than $4$, $B$ = prime, $C$ = odd, $D$ = $2$ or greater than $7$.  
**Solution:** $A = \{1, 2, 3\}$, $B = \{2, 3, 5, 7\}$, $C = \{1, 3, 5, 7\}$, $D = \{2, 8\}$.
- **(a)** $A \cup D = \{1, 2, 3, 8\}$
- **(b)** $B \cap C = \{3, 5, 7\}$
- **(c)** $C \cap D = \emptyset$ *(mutually exclusive)*
- **(d)** $B^C = \{1, 4, 6, 8\}$

### Example 2: 3-Digit Numbers with Repetition
**Given:** Form a 3-digit number from $\{0, 1, 2, 3, 4, 5\}$ allowing repetitions. Total outcomes: $n(S) = 5 \times 6 \times 6 = 180$ *(hundreds digit cannot be $0$)*.  
**Solution:**
- **(a) Even number** (units digit $\in \{0, 2, 4\}$): $n(E) = 5 \times 6 \times 3 = 90 \implies P = \frac{90}{180} = \frac{1}{2}$.
- **(b) First 2 digits are the same:** $n(E) = 5 \times 1 \times 6 = 30 \implies P = \frac{30}{180} = \frac{1}{6}$.
- **(c) $\ge 400$** (hundreds digit $\in \{4, 5\}$): $n(E) = 2 \times 6 \times 6 = 72 \implies P = \frac{72}{180} = \frac{2}{5}$.
- **(d) $< 200$** (hundreds digit is $1$): $n(E) = 1 \times 6 \times 6 = 36 \implies P = \frac{36}{180} = \frac{1}{5}$.

### Example 3: Flipping a Coin Three Times
**Given:** $n(S) = 2^3 = 8$. Find $P(\text{all heads or all tails})$.  
**Solution:** $\{HHH\}$ and $\{TTT\}$ are mutually exclusive, so $P = \frac{1}{8} + \frac{1}{8} = \frac{2}{8} = \frac{1}{4}$.

### Example 4: Union of Non-Mutually Exclusive Events
**Given:** Among $100$ people, $78$ use Netflix ($N$), $51$ use YouTube ($Y$), $34$ use both ($N \cap Y$), and $5$ use neither.  
**Solution:**
$$P(N \cup Y) = P(N) + P(Y) - P(N \cap Y) = \frac{78}{100} + \frac{51}{100} - \frac{34}{100} = \frac{95}{100} = 0.95$$

### Example 5: Two-Way Table (Bicycles & Scooters)
| Item | Location X | Location Y | Total |
| :--- | :---: | :---: | :---: |
| **Bicycle ($B$)** | $45$ | $52$ | $97$ |
| **Scooter ($Sc$)** | $28$ | $24$ | $52$ |
| **Total** | $73$ | $76$ | $149$ |

- **(a)** Given a bicycle was selected at random, $P(X \mid B) = \frac{45}{97}$ *(or if selecting from all items, $P(B \cap X) = \frac{45}{149}$)*.
- **(b)** $P(Sc \cup Y) = P(Sc) + P(Y) - P(Sc \cap Y) = \frac{52}{149} + \frac{76}{149} - \frac{24}{149} = \frac{104}{149}$.

### Example 6: Complement Rule (Clocks)
**Given:** $50$ clocks in inventory, $12$ are analog.  
**Solution:** $P(\text{not analog}) = 1 - \frac{12}{50} = \frac{38}{50} = \frac{19}{25} = 0.76$.

## 4. Mastery Check (Group Activity Practice)

1. A 20-peso coin is tossed $4$ times ($n(S) = 16$). Find the probability of getting: (a) $2$ heads and $2$ tails, (b) $1$ head and $3$ tails, (c) $3$ heads and $1$ tail.
2. A fair die is rolled $3$ times ($n(S) = 216$). Find the probability of getting an **even sum**.
3. A random card is drawn from a standard $52$-card deck. Find the probability that it is: (a) a red number card ($2$–$10$), (b) either a black card or a red letter card (`A, J, Q, K`).

:::spoiler Step-by-Step Solutions
1. **Solution 1:**  
   - (a) $C(4, 2) = 6$ outcomes $\implies \frac{6}{16} = \frac{3}{8}$.  
   - (b) $C(4, 1) = 4$ outcomes $\implies \frac{4}{16} = \frac{1}{4}$.  
   - (c) $C(4, 3) = 4$ outcomes $\implies \frac{4}{16} = \frac{1}{4}$.

2. **Solution 2:**  
   By symmetry, half of the $216$ triples have an even sum and half have an odd sum: $\frac{108}{216} = \frac{1}{2}$.

3. **Solution 3:**  
   - (a) $2$ red suits $\times 9$ number cards ($2$–$10$) $= 18 \implies \frac{18}{52} = \frac{9}{26}$.  
   - (b) Black cards ($26$) and red letter cards ($2 \times 4 = 8$) are mutually exclusive: $\frac{26 + 8}{52} = \frac{34}{52} = \frac{17}{26}$.
:::
