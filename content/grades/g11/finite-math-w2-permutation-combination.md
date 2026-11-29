---
id: finite-math-w2-permutation-combination
grade: G11
subject: finite-math
subjectName: Finite Mathematics
title: Permutation and Combination
type: module
quarter: Q2
author: JV Rejuso and John Joshua Ramos
tags: module, finite-math, permutation, combination, circular-permutation, week-2
formulas:
  - Permutation (n taken k) | P(n, k) = \frac{n!}{(n - k)!}
  - Permutation (All n objects) | P(n, n) = n!
  - Combination (n taken k) | C(n, k) = \frac{n!}{k!(n - k)!}, \quad k \le n
  - Combination Symmetry | C(n, k) = C(n, n - k), \quad C(n, 0) = C(n, n) = 1
  - Permutation with Non-Distinct Objects | \frac{n!}{n_1! \, n_2! \dots n_m!}
  - Circular Permutation | (n - 1)!
---

## Learning Objectives
By the end of this module, you should be able to:
- Differentiate **combination** and **permutation** of objects.
- Calculate the number of combinations and permutations of $n$ objects taken $k$ at a time.
- Apply properties of combinations to count elements of a set.
- Solve problems involving permutations with identical objects, circular permutations, and combined counting.

## 1. Permutation vs. Combination

| Feature | Permutation | Combination |
| :--- | :--- | :--- |
| **Definition** | An **ordered** arrangement of elements from a set | A **selection** of elements where placement does not matter |
| **Does order matter?** | **Yes** ($AB \neq BA$) | **No** ($AB = BA$) |
| **Key clue words** | *Arrange, rank, line up, captain/co-captain, digits* | *Choose, select, committee, group, batch* |
| **Formula** | $P(n, k) = \frac{n!}{(n - k)!}$ | $C(n, k) = \frac{n!}{k!(n - k)!}$ |

- **Special Case ($n = k$):** Arranging all $n$ distinct objects gives $P(n, n) = n!$. For example, from $A = \{1, 2, 3\}$, there are $3! = 6$ three-digit numbers without repeating digits: $123, 132, 213, 231, 312, 321$.
- **Properties of Combination:** $C(n, 0) = 1$, $C(n, n) = 1$, and $C(n, k) = C(n, n - k)$ (choosing $k$ to include is the same as choosing $n - k$ to leave out).

## 2. Special Permutation Cases

### Permutations with Non-Distinct (Identical) Objects
Given $n$ objects where $n_1$ are alike of one kind, $n_2$ alike of another kind, ..., and $n_m$ alike of the $m$-th kind ($n_1 + n_2 + \dots + n_m = n$), the number of distinct arrangements is:
$$\frac{n!}{(n_1!)(n_2!)\dots(n_m!)}$$

### Circular Permutation
If $n$ distinct objects are arranged in a circle (where rotations are considered identical), fix one object as a reference point and arrange the remaining $n - 1$ objects:
$$\text{Total Circular Permutations} = (n - 1)!$$

## 3. Worked Examples

### Example 1: Quiz Bee Roster (Permutation)
**Given:** $6$ members in the quiz bee team; choose $3$ designated as captain, co-captain, and team member.  
**Solution:** Roles are distinct, so order matters:
$$P(6, 3) = \frac{6!}{(6 - 3)!} = 6 \times 5 \times 4 = 120 \text{ rosters}$$

### Example 2: Books on a Shelf
**Given:** $10$ different books lined up on a shelf.  
**Solution:** $P(10, 10) = 10! = 3,628,800$ ways.

### Example 3: Theme Park & Literature Selections (Combinations)
- **Theme Park ($6$ of $10$ attractions):** $C(10, 6) = \frac{10!}{6!4!} = 210$ ways.
- **Literature ($4$ of $20$ novels):** $C(20, 4) = \frac{20 \times 19 \times 18 \times 17}{4 \times 3 \times 2 \times 1} = 4,845$ ways.
- **Tourists ($14$ divided into batches of $6$ and $8$):** $C(14, 6) = C(14, 8) = 3,003$ ways.

### Example 4: Non-Distinct Objects (`SEYCHELLES` and Light Bulbs)
- **Word `SEYCHELLES`:** $10$ letters total with `S` ($2$), `E` ($3$), `L` ($2$), and `Y, C, H` ($1$ each).
$$\frac{10!}{2!\,3!\,2!} = \frac{3,628,800}{24} = 151,200 \text{ arrangements}$$
- **Light Bulbs ($5$ green, $4$ red, $3$ yellow):** $n = 12$ bulbs total.
$$\frac{12!}{5!\,4!\,3!} = 27,720 \text{ arrangements}$$

### Example 5: Circular & Block Permutations
- **5 Guests at a Circular Table:** $(5 - 1)! = 4! = 24$ seating arrangements.
- **6 Guardian-Child Pairs (Linear Row):**
  - **(a) Each child sits next to their guardian:** Treat each pair as $1$ block ($6!$ ways to order the $6$ pairs), and each pair can swap internally ($2!$ ways each): $6! \times 2^6 = 720 \times 64 = 46,080$.
  - **(b) All children together and all guardians together:** Treat children as $1$ block and guardians as $1$ block ($2!$ ways to order the two blocks), then permute inside each block ($6!$ and $6!$): $2! \times 6! \times 6! = 1,036,800$.

### Example 6: Multi-Group Selections
- **Committee of $12$ into groups of $5, 4, 3$:** $C(12, 5) \cdot C(7, 4) \cdot C(3, 3) = \frac{12!}{5!\,4!\,3!} = 27,720$ ways.
- **Class of $10$ males and $12$ females (choose $3$ males and $4$ females):**
$$C(10, 3) \cdot C(12, 4) = 120 \times 495 = 59,400 \text{ ways}$$

## 4. Common Misconceptions

- **Mistake:** Using $P(n, k)$ when selecting a committee with identical roles, or using $C(n, k)$ when positions are ranked.  
  **Fix:** Check if swapping two chosen people creates a *new* outcome. If yes, use **Permutation**; if no, use **Combination**.
- **Mistake:** Forgetting internal arrangements ($2^6$ or $6!$) in "sit together" block problems.  
  **Fix:** Multiply **(arrangements of blocks)** $\times$ **(arrangements inside each block)**.

## 5. Mastery Check (Practice Problems)

1. How many distinct arrangements can be made using all the letters of the word `STATISTICS`?
2. In how many ways can $7$ people be seated around a circular table?
3. From $8$ seniors and $6$ juniors, a committee of $5$ must be formed with $3$ seniors and $2$ juniors. How many committees are possible?

:::spoiler Step-by-Step Solutions
1. **Solution 1:**  
   `STATISTICS` has $10$ letters: `S` ($3$), `T` ($3$), `I` ($2$), `A` ($1$), `C` ($1$).  
   $$\frac{10!}{3!\,3!\,2!} = \frac{3,628,800}{72} = 50,400$$

2. **Solution 2:**  
   Circular permutation of $7$ people: $(7 - 1)! = 6! = 720$ ways.

3. **Solution 3:**  
   $C(8, 3) \cdot C(6, 2) = 56 \times 15 = 840$ committees.
:::
