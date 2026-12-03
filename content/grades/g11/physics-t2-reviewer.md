---
id: physics-t2-reviewer
grade: G11
subject: general-physics
subjectName: General Physics
title: General Physics — Term 2 Exam Reviewer (Topics 1–5)
type: reviewer
term: T2
author: JV Rejuso & Joshua Ramos
tags: reviewer, general-physics, term-2, torque, equilibrium, momentum, impulse, shm, springs, density, elasticity, fluid-pressure, pascal
formulas:
  - Static Equilibrium | \Sigma F_x = 0, \quad \Sigma F_y = 0, \quad \Sigma \tau = r F \sin\theta = 0
  - Resultant Load Position | x_{\text{res}} = \frac{\sum (F_i \cdot x_i)}{\sum F_i}
  - Momentum & Impulse | p = mv, \quad J = F\Delta t = m(v_f - v_i)
  - Collisions & Elastic Shortcut | m_1 v_{1i} + m_2 v_{2i} = m_1 v_{1f} + m_2 v_{2f}, \quad v_{1i} - v_{2i} = -(v_{1f} - v_{2f})
  - SHM & Springs | F = -kx, \quad \omega = \sqrt{\frac{k}{m}}, \quad T = 2\pi\sqrt{\frac{m}{k}}, \quad k = \frac{4\pi^2 m}{T^2}, \quad E = \frac{1}{2}kA^2
  - SHM Time Equations | x(t) = A\cos(\omega t + \varphi), \quad v(t) = -A\omega\sin(\omega t + \varphi), \quad a(t) = -\omega^2 x(t)
  - Density, Thickness & SG | \rho = \frac{m}{V}, \quad t = \frac{m}{\rho A}, \quad SG = \frac{\rho}{\rho_{\text{water}}} \quad (\rho_{\text{water}} = 1000\text{ kg/m}^3)
  - Elasticity Moduli | Y = \frac{F L_0}{A \Delta L}, \quad S = \frac{F h}{A \Delta x}, \quad B = -\frac{\Delta P}{\Delta V / V_0}
  - Fluid Pressure & Pascal | P = \frac{F}{A}, \quad P_{\text{total}} = P_{\text{atm}} + \rho g h, \quad \frac{F_1}{A_1} = \frac{F_2}{A_2} \; (+\rho g h \text{ if lower})
---

## 1. Exam Scope & Big Picture

| Topic | Core Principle | Key Exam Trap |
| :--- | :--- | :--- |
| **1. Static Equilibrium & Torque** | $\Sigma F = 0$ and $\Sigma \tau = 0$ | Place the pivot on an **unknown force**; uniform beam weight acts at $L/2$ |
| **2. Momentum & Impulse** | $J = F\Delta t = \Delta p$; $\sum p_i = \sum p_f$ | Track **direction signs** ($+$ right, $-$ left) whenever an object bounces |
| **3. SHM & Springs** | $F = -kx$; $T = 2\pi\sqrt{m/k}$; $E = \frac{1}{2}kA^2$ | Period $T$ does **not** depend on amplitude $A$; max speed occurs at $x = 0$ |
| **4. Density & Elasticity** | $\rho = m/V$; Stress / Strain ($Y, S, B$) | Convert $\text{cm}^2 \to \text{m}^2$ ($\times 10^{-4}$) and halve diameter for $A = \pi r^2$ |
| **5. Fluid Pressure & Pascal** | $P_{\text{gauge}} = \rho g h$; $F_1 / A_1 = F_2 / A_2$ | Distinguish **gauge** vs. **total** ($+ P_{\text{atm}}$) and match equal-height fluid levels |

## 2. High-Yield Rules & Reference

### Topic 1: Static Equilibrium & Torque
An object in **static equilibrium** neither translates ($\Sigma F_x = 0$, $\Sigma F_y = 0$) nor rotates ($\Sigma \tau = 0$). Counter-clockwise torque is positive; clockwise torque is negative. Use $\tau = rF\sin\theta$ when a force pulls at an angle $\theta \neq 90^\circ$, or $\tau = F \cdot d$ when perpendicular.

![Static equilibrium diagram on a uniform beam showing smart pivot placement at F1](./assets/diagrams/physics-equilibrium-torque.svg)

- **Two-Support Beam:** Sketch all forces with beam weight at $L/2$ $\to$ set $\text{Forces UP} = \text{Forces DOWN}$ $\to$ place pivot on one support ($r = 0$) $\to$ solve $\Sigma \tau_{\text{CCW}} = \Sigma \tau_{\text{CW}}$.
- **Fulcrum / Lever Position:** Place the pivot directly at the unknown fulcrum $x$, so $F_R$ disappears from torque, and solve $\Sigma \tau_{\text{CCW}} = \Sigma \tau_{\text{CW}}$ in terms of $x$ and $L$.
- **Resultant Load Position:** $x_{\text{res}} = \frac{\sum (F_i x_i)}{\sum F_i}$ gives the exact balance point of all downward weights.

### Topic 2: Linear Momentum & Impulse
- **Single-Object Impact:** Use $J = F\Delta t = m(v_f - v_i)$. Increasing contact time $\Delta t$ reduces average impact force $F$.
- **Collision Types:**
  - **Elastic:** Momentum and kinetic energy are conserved. When both final velocities are unknown, pair momentum conservation with $v_{1i} - v_{2i} = -(v_{1f} - v_{2f})$.
  - **Inelastic:** Momentum is conserved; kinetic energy is lost to heat, sound, or denting.
  - **Perfectly Inelastic (Stick Together):** $m_1 v_{1i} + m_2 v_{2i} = (m_1 + m_2) v_f$.
  - **Recoil / Explosion from Rest:** $0 = m_1 v_{1f} + m_2 v_{2f} \implies m_1 v_{1f} = -m_2 v_{2f}$.

### Topic 3: Simple Harmonic Motion & Springs
- **Endpoints ($x = \pm A$):** Speed $v = 0$, restoring force $|F|$ and acceleration $|a|$ are maximum, and $100\%$ of energy is elastic potential ($\frac{1}{2}kA^2$).
- **Equilibrium ($x = 0$):** Speed is maximum ($v_{\max} = A\omega$), $F = 0$, $a = 0$, and $100\%$ of energy is kinetic.
- **Period & Spring Constant:** $T = 2\pi\sqrt{m/k}$ increases with $\sqrt{m}$, decreases with $\sqrt{k}$, and is independent of amplitude $A$. Rearranged for stiffness: $k = \frac{4\pi^2 m}{T^2}$.
- **Time Equations & Frequency:** $\omega = \sqrt{k/m}$, $f = 1/T$, $x(t) = A\cos(\omega t + \varphi)$, $v(t) = -A\omega\sin(\omega t + \varphi)$, $a(t) = -\omega^2 x(t)$.
- **Hanging Spring & Pendulum:** Static stretch $x_0 = \frac{mg}{k}$; small-angle pendulum $T \approx 2\pi\sqrt{L/g}$.
- **Damped vs. Forced Oscillation:** Damping (friction/drag) shrinks amplitude over time; forced oscillation at the natural frequency causes **resonance** (maximum amplitude).

### Topic 4: Density, Specific Gravity & Elasticity
- **Essential Conversions:** $1\text{ g/cm}^3 = 1000\text{ kg/m}^3$, $1\text{ L} = 1000\text{ cm}^3 = 10^{-3}\text{ m}^3$, $1\text{ cm}^2 = 10^{-4}\text{ m}^2$.
- **Specific Gravity & Mixtures:**
  - $SG = \frac{\rho_{\text{substance}}}{\rho_{\text{water}}}$. In a calibrated flask, $SG = \frac{m_{\text{liquid}}}{m_{\text{water}}}$ since both occupy the same volume.
  - **Thin Sheet / Coating Thickness:** $V = A \cdot t \implies t = \frac{m}{\rho A}$.
  - **Two-Component Mixture:** Total mass equals sum of component masses, $\rho_{\text{mix}} V_{\text{total}} = \rho_1 V_1 + \rho_2 V_2$.
- **Three Moduli ($\text{Modulus} = \text{Stress} / \text{Strain}$):**
  - **Young's ($Y$):** Stretch or compression along length, $\Delta L = \frac{F L_0}{Y A}$.
  - **Shear ($S$):** Sideways displacement across height $h$, $S = \frac{F h}{A \Delta x}$.
  - **Bulk ($B$):** Volume contraction under pressure change $\Delta P$, $\Delta V = -\frac{\Delta P \cdot V_0}{B}$.

### Topic 5: Fluid Pressure & Pascal's Principle
- **Hydrostatic Pressure:** $P_{\text{gauge}} = \rho g h$ depends only on fluid density $\rho$ and depth $h$, never on lake area or container shape. Add $P_{\text{atm}} = 1.01 \times 10^5\text{ Pa}$ for total pressure, and use $F = P_{\text{atm}} A$ for atmospheric force on a surface.

![Cross-section of a hydraulic press illustrating Pascal's Principle](./assets/diagrams/physics-hydraulic-press.svg)

- **Hydraulic Press:** At equal height, $\frac{F_1}{A_1} = \frac{F_2}{A_2}$ (area units cancel if both are in $\text{cm}^2$). When pistons sit at different heights by $h$, match pressures along the **lower piston's horizontal line**: $P_{\text{lower}} = P_{\text{upper}} + \rho g h$.

## 3. Quick-Recall Drills

- **Q1 (Torque):** If a force acts directly through the chosen pivot point, what is its torque? Answer: ||Zero, because lever arm r = 0||
- **Q2 (Momentum):** What additional equation is conserved in an elastic collision besides linear momentum? Answer: ||Kinetic energy (giving v_1i - v_2i = -(v_1f - v_2f))||
- **Q3 (SHM):** Where in an oscillation is acceleration zero while speed is at its maximum? Answer: ||At equilibrium (x = 0)||
- **Q4 (Elasticity):** Which modulus describes volume contraction under uniform pressure $\Delta P$? Answer: ||Bulk modulus B||
- **Q5 (Fluids):** Does water pressure at the base of a $12\text{ m}$ dam depend on whether the lake behind it is $1\text{ km}^2$ or $8\text{ km}^2$? Answer: ||No; hydrostatic pressure ρgh depends only on depth h and density ρ||

:::spoiler Mini Practice Check
1. *(Torque — Fulcrum)* A uniform $100\text{-N}$ pipe of length $L$ holds $200\text{ N}$ at the left end and $500\text{ N}$ at the right end. Find the fulcrum distance $x$ from the $200\text{-N}$ end.  
   **Answer:** $200x + 100(x - \frac{L}{2}) = 500(L - x) \implies 800x = 550L \implies x = \mathbf{\frac{11}{16}L = 0.6875L}$.
2. *(Collision)* A $1200\text{-kg}$ car moving right at $10\text{ m/s}$ locks bumpers with a parked $800\text{-kg}$ car. Find their combined speed $v_f$.  
   **Answer:** $1200(10) + 800(0) = (1200 + 800)v_f \implies v_f = \mathbf{+6.0\text{ m/s}}$ to the right.
3. *(SHM)* A $0.40\text{-kg}$ mass oscillates with period $T = 0.80\text{ s}$. Find the spring constant $k$.  
   **Answer:** $k = \frac{4\pi^2(0.40)}{(0.80)^2} = \frac{15.79}{0.64} \approx \mathbf{24.7\text{ N/m}}$.
4. *(Density & Thickness)* Gold foil ($\rho = 19{,}300\text{ kg/m}^3$) has area $3.12\text{ cm}^2$ and mass $6.50\text{ mg}$. Find its thickness $t$.  
   **Answer:** $t = \frac{6.50 \times 10^{-6}\text{ kg}}{(19{,}300\text{ kg/m}^3)(3.12 \times 10^{-4}\text{ m}^2)} = \mathbf{1.08 \times 10^{-6}\text{ m}}$ ($1.08\;\mu\text{m}$).
5. *(Bulk Modulus)* Water ($B = 2.1\text{ GPa}$) of volume $100\text{ mL}$ experiences $\Delta P = 1.5\text{ MPa}$. Find its volume contraction.  
   **Answer:** $\Delta V = -\frac{(1.5 \times 10^6)(100\text{ mL})}{2.1 \times 10^9} = \mathbf{-0.071\text{ mL}}$.
6. *(Unequal-Height Hydraulic Press)* A $600\text{-kg}$ load sits on left piston $A_L = 800\text{ cm}^2$. Right piston $A_R = 25\text{ cm}^2$ sits $8.0\text{ m}$ higher, filled with oil ($\rho = 780\text{ kg/m}^3$). Find force $F$ on the right piston.  
   **Answer:** Match pressure at the lower left level: $\frac{600(9.8)}{0.080} = \frac{F}{2.5 \times 10^{-3}} + (780)(9.8)(8.0) \implies 73{,}500 = 400F + 61{,}152 \implies F = \mathbf{30.9\text{ N}}$.
:::
