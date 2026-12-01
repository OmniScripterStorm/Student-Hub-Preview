---
id: gensci-balancing-equations
grade: G11
subject: general-science
subjectName: General Science
title: Balancing Chemical Equations
type: module
author: JV Rejuso
tags: module, general-science, balancing-equations, conservation-of-mass, coefficients, subscripts, chemistry
formulas:
  - Law of Conservation of Mass | \text{Total Atoms of Each Element (Reactants)} = \text{Total Atoms of Each Element (Products)}
  - Atom Count Rule | \text{Atoms} = \text{Coefficient} \times \text{Subscript}
---

## Learning Objectives
By the end of this module, you should be able to:
- Explain why chemical equations must be balanced using the **Law of Conservation of Mass**.
- Distinguish between **coefficients** and **subscripts** in a chemical formula.
- Balance Grade 11 chemical equations step by step using the **atom-counting (inspection) method**, including **polyatomic ion grouping** and the **even–odd doubling trick**.

## 1. Why Must Chemical Equations Be Balanced?

According to the **Law of Conservation of Mass**, matter is neither created nor destroyed in a chemical reaction. Atoms are simply rearranged into new combinations—so every atom present in the **reactants** (left side) must still be accounted for in the **products** (right side).

Consider the formation of water from hydrogen and oxygen gas:
- **Unbalanced (Skeleton) Equation:** $H_2 + O_2 \to H_2O$  
  *(Left has $2$ O atoms; right only has $1$ O atom—an oxygen atom vanished!)*
- **Balanced Equation:** $2H_2 + O_2 \to 2H_2O$  
  *(Left has $4$ H and $2$ O atoms; right has $4$ H and $2$ O atoms.)*

![Coefficients versus subscripts and balanced atom count for 2H2 + O2 -> 2H2O](./assets/diagrams/gensci-balancing-equations.svg)

### Coefficients vs. Subscripts
- **Coefficient:** The large number placed **in front** of a chemical formula (if omitted, it is $1$). It multiplies **every atom** in that formula. Example: $2H_2O$ means $2 \times 2 = 4$ hydrogen atoms and $2 \times 1 = 2$ oxygen atoms.
- **Subscript:** The small lower number **inside** a chemical formula (e.g., the $2$ in $H_2O$). **Never change subscripts** when balancing—changing $H_2O$ (water) to $H_2O_2$ (hydrogen peroxide) creates a completely different, toxic substance!

### Reading State Symbols
Equations often include physical state symbols in parentheses:
- `(s)` solid, `(l)` liquid, `(g)` gas, `(aq)` aqueous (dissolved in water).

## 2. Step-by-Step Method (Atom-Counting / Inspection)

Follow this reliable order when balancing any equation:
1. **Write the correct skeleton equation** with all formulas and subscripts fixed.
2. **Count atoms** of each element on both the reactant and product sides.
3. **Adjust coefficients** to match atom counts—using these helpful priorities:
   - Balance **metals** and **non-metals other than H and O** first.
   - Balance **polyatomic ions** (like $SO_4^{2-}$, $NO_3^-$, $CO_3^{2-}$) as **single units** if they appear unchanged on both sides.
   - Balance **hydrogen ($H$)** and **oxygen ($O$)** last, especially free elements ($O_2$, $H_2$, $Fe$).
4. **Check and simplify:** Recount every element, and make sure coefficients are in the **lowest whole-number ratio** (e.g., reduce $4H_2 + 2O_2 \to 4H_2O$ to $2H_2 + O_2 \to 2H_2O$).

> **Key Tip (Even–Odd Trick):** If one side has an **even** number of atoms (such as $O_2$) and the other side has an **odd** number (such as $3$ O atoms in $Fe_2O_3$), temporarily multiply the odd-containing formula by **$2$** (or use a half-coefficient like $\frac{5}{2}$ and then multiply the whole equation by $2$).

## 3. Worked Examples

### Example 1: Standard Synthesis / Oxide Formation
**Balance:** $Fe + O_2 \to Fe_2O_3$  
**Solution:**
1. **Initial count:** Left: $1\text{ Fe},\; 2\text{ O}$ | Right: $2\text{ Fe},\; 3\text{ O}$.
2. **Fix the odd/even oxygen mismatch:** Oxygen has $2$ on the left and $3$ on the right (LCM of $2$ and $3$ is $6$). Put **$3$** in front of $O_2$ and **$2$** in front of $Fe_2O_3$:
   $$Fe + 3O_2 \to 2Fe_2O_3$$
3. **Balance $Fe$:** The right side now has $2 \times 2 = 4$ Fe atoms, so put **$4$** in front of $Fe$:
   $$4Fe + 3O_2 \to 2Fe_2O_3$$
4. **Final check:** Left: $4\text{ Fe},\; 6\text{ O}$ | Right: $4\text{ Fe},\; 6\text{ O}$. Balanced!

### Example 2: Polyatomic Ion Shortcut
**Balance:** $Al + CuSO_4 \to Al_2(SO_4)_3 + Cu$  
**Solution:**
1. Notice $SO_4$ stays intact on both sides, so count $SO_4$ as **one group**:  
   Left: $1\text{ Al},\; 1\text{ Cu},\; 1\text{ }(SO_4)$ | Right: $2\text{ Al},\; 1\text{ Cu},\; 3\text{ }(SO_4)$.
2. **Balance $SO_4$:** Put **$3$** in front of $CuSO_4$:
   $$Al + 3CuSO_4 \to Al_2(SO_4)_3 + Cu$$
3. **Balance $Al$ and $Cu$:** Put **$2$** in front of $Al$ and **$3$** in front of $Cu$:
   $$2Al + 3CuSO_4 \to Al_2(SO_4)_3 + 3Cu$$
4. **Final check:** Left: $2\text{ Al},\; 3\text{ Cu},\; 3\text{ }(SO_4)$ | Right: $2\text{ Al},\; 3\text{ Cu},\; 3\text{ }(SO_4)$. Balanced!

### Example 3: Combustion with the Even–Odd Doubling Trick
**Balance:** $C_2H_6 + O_2 \to CO_2 + H_2O$  
**Solution:**
1. **Balance $C$ and $H$ first:** Put **$2$** in front of $CO_2$ and **$3$** in front of $H_2O$:
   $$C_2H_6 + O_2 \to 2CO_2 + 3H_2O$$
2. **Count $O$ on the right:** $(2 \times 2) + (3 \times 1) = 7$ oxygen atoms (odd), while $O_2$ on the left always gives an even number!
3. **Double every coefficient** except $O_2$ (or write $\frac{7}{2}O_2$ and multiply the entire equation by $2$):
   $$2C_2H_6 + 7O_2 \to 4CO_2 + 6H_2O$$
4. **Final check:** Left: $4\text{ C},\; 12\text{ H},\; 14\text{ O}$ | Right: $4\text{ C},\; 12\text{ H},\; (8+6)=14\text{ O}$. Balanced!

## 4. Common Misconceptions
- **Mistake:** Balancing $H_2 + O_2 \to H_2O$ by writing $H_2 + O_2 \to H_2O_2$.  
  **Fix:** Never alter subscripts! Adjust coefficients instead: $2H_2 + O_2 \to 2H_2O$.
- **Mistake:** Forgetting parentheses when counting atoms in formulas like $Al_2(SO_4)_3$.  
  **Fix:** Multiply the subscript outside the parentheses by every subscript inside: $Al_2(SO_4)_3$ has $3$ S atoms and $3 \times 4 = 12$ O atoms.

## 5. Mastery Check (Practice Problems)
Balance each chemical equation:
1. *(Basic)* $N_2 + H_2 \to NH_3$
2. *(Intermediate)* $Ca(OH)_2 + HCl \to CaCl_2 + H_2O$
3. *(Challenge)* $C_4H_{10} + O_2 \to CO_2 + H_2O$

:::spoiler Step-by-Step Solutions
1. **Solution 1:** $N_2 + 3H_2 \to 2NH_3$ *(2 N, 6 H on both sides)*.
2. **Solution 2:** $Ca(OH)_2 + 2HCl \to CaCl_2 + 2H_2O$ *(1 Ca, 2 Cl, 4 H, 2 O on both sides)*.
3. **Solution 3:** First balance C and H: $C_4H_{10} + O_2 \to 4CO_2 + 5H_2O$ ($13$ O on right). Double to clear the odd O count: **$2C_4H_{10} + 13O_2 \to 8CO_2 + 10H_2O$** *(8 C, 20 H, 26 O on both sides)*.
:::
