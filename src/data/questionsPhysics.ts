import { Question } from '../types';

export const PHYSICS_QUESTIONS: Question[] = [
  // === CURRENT ELECTRICITY (10 Decisive Archetypes for Chapter Sniper) ===
  {
    id: 'phy-ce-1',
    subject: 'Physics',
    chapter: 'Current Electricity',
    bloomLevel: 3,
    archetype: 'Bulb Power Brightness',
    highWeightage: true,
    question:
      'Two bulbs rated $(220\\,\\text{V}, 60\\,\\text{W})$ and $(220\\,\\text{V}, 120\\,\\text{W})$ are connected in **series** across a $220\\,\\text{V}$ DC supply. What is the ratio of power dissipated in the $60\\,\\text{W}$ bulb to that in the $120\\,\\text{W}$ bulb?',
    options: ['$1 : 2$', '$2 : 1$', '$1 : 4$', '$4 : 1$'],
    correctIndex: 1,
    hint1Concept:
      'Current Electricity — In a series connection, current $I$ is identical through both bulbs; higher resistance consumes more power.',
    hint2Formula:
      '$R = \\dfrac{V_{\\text{rated}}^2}{P_{\\text{rated}}}$, and in series $P = I^2 R \\propto R$.',
    solutionSteps: [
      'Resistance of bulb 1: $R_1 = \\frac{220^2}{60}$ and bulb 2: $R_2 = \\frac{220^2}{120}$.',
      'Hence $\\frac{R_1}{R_2} = \\frac{120}{60} = 2$.',
      'Since they are in series, current $I$ is the same: $\\frac{P_1}{P_2} = \\frac{I^2 R_1}{I^2 R_2} = \\frac{R_1}{R_2} = 2 : 1$.',
    ],
    ntaTrap:
      'Average students assume the $120\\,\\text{W}$ bulb always glows brighter. That is true ONLY in **parallel**; in **series**, the **lower wattage** bulb has higher resistance and glows brighter!',
    shortcut:
      'Mnemonic: **Series $\\Rightarrow$ Small bulb Shines** ($P \\propto 1/P_{\\text{rated}}$).',
    source: 'seed',
  },
  {
    id: 'phy-ce-2',
    subject: 'Physics',
    chapter: 'Current Electricity',
    bloomLevel: 3,
    archetype: 'RC Steady-State Analysis',
    highWeightage: true,
    question:
      'A $10\\,\\text{V}$ ideal battery is connected to a $2\\,\\Omega$ resistor in series with a parallel combination of a $4\\,\\Omega$ resistor and an uncharged $5\\,\\mu\\text{F}$ capacitor (in series with a $3\\,\\Omega$ resistor). What is the steady-state charge on the capacitor?',
    options: ['$20\\,\\mu\\text{C}$', '$33.3\\,\\mu\\text{C}$', '$50\\,\\mu\\text{C}$', '$16.7\\,\\mu\\text{C}$'],
    correctIndex: 1,
    hint1Concept:
      'Current Electricity — At steady state ($t \\to \\infty$), a capacitor acts as an open circuit carrying zero current.',
    hint2Formula:
      '$q = C V_C$, where $V_C$ equals the potential difference across the parallel $4\\,\\Omega$ branch.',
    solutionSteps: [
      'At steady state, no current flows through the $3\\,\\Omega$ + capacitor branch, so the voltage drop across $3\\,\\Omega$ is $0\\,\\text{V}$.',
      'Total circuit current flows through $2\\,\\Omega$ and $4\\,\\Omega$ in series: $I = \\frac{10}{2 + 4} = \\frac{5}{3}\\,\\text{A}$.',
      'Potential difference across $4\\,\\Omega$ (and hence across the capacitor): $V_C = I \\times 4 = \\frac{20}{3}\\,\\text{V}$.',
      'Charge $q = C V_C = 5 \\times \\frac{20}{3} = \\frac{100}{3} \\approx 33.3\\,\\mu\\text{C}$.',
    ],
    ntaTrap:
      'Many students include the $3\\,\\Omega$ resistor in the total resistance or take $V_C = 10\\,\\text{V}$. Because $I = 0$ in the capacitor branch, the $3\\,\\Omega$ resistor is just a dead wire!',
    shortcut:
      'Erase the entire capacitor branch at $t = \\infty$, find node voltage, then multiply by $C$.',
    source: 'seed',
  },
  {
    id: 'phy-ce-3',
    subject: 'Physics',
    chapter: 'Current Electricity',
    bloomLevel: 3,
    archetype: 'Galvanometer Shunt Conversion',
    highWeightage: true,
    question:
      'A galvanometer of resistance $G = 95\\,\\Omega$ gives full-scale deflection at $I_g = 2\\,\\text{mA}$. What shunt resistance $S$ is required to convert it into an ammeter of range $0\\text{–}40\\,\\text{mA}$?',
    options: ['$4.75\\,\\Omega$', '$5.0\\,\\Omega$', '$1.9\\,\\Omega$', '$2.5\\,\\Omega$'],
    correctIndex: 1,
    hint1Concept:
      'Current Electricity — To extend ammeter range, connect a small shunt resistance $S$ in parallel so excess current bypasses the galvanometer.',
    hint2Formula:
      '$I_g G = (I - I_g) S \\implies S = \\dfrac{I_g G}{I - I_g}$.',
    solutionSteps: [
      'Current through shunt at full scale: $I_s = I - I_g = 40 - 2 = 38\\,\\text{mA}$.',
      'Parallel voltage match: $S = \\frac{I_g G}{I - I_g} = \\frac{2 \\times 95}{38}$.',
      'Note $\\frac{95}{38} = \\frac{5}{2} = 2.5$, so $S = 2 \\times 2.5 = 5.0\\,\\Omega$.',
    ],
    ntaTrap:
      'Students often use $S = \\frac{I_g G}{I}$ instead of dividing by $(I - I_g)$, getting $4.75\\,\\Omega$ — placed right there as Option A!',
    shortcut:
      'Range factor $n = I/I_g = 20$. Formula: $S = \\frac{G}{n - 1} = \\frac{95}{19} = 5\\,\\Omega$.',
    source: 'seed',
  },
  {
    id: 'phy-ce-4',
    subject: 'Physics',
    chapter: 'Current Electricity',
    bloomLevel: 4,
    archetype: 'Meter Bridge Balance Shift',
    highWeightage: true,
    question:
      'In a meter bridge, the null point is found at $l = 40\\,\\text{cm}$ from the left end when resistances $R$ (left gap) and $X$ (right gap) are connected. If a $10\\,\\Omega$ resistor is connected in **parallel** with $X$, the null point shifts to $50\\,\\text{cm}$. Find $X$.',
    options: ['$5\\,\\Omega$', '$10\\,\\Omega$', '$15\\,\\Omega$', '$20\\,\\Omega$'],
    correctIndex: 0,
    hint1Concept:
      'Current Electricity — Meter bridge works on the balanced Wheatstone bridge principle; adding a parallel resistor reduces the right-gap resistance.',
    hint2Formula:
      'Initially $\\dfrac{R}{X} = \\dfrac{l}{100 - l}$. After parallel addition, $\\dfrac{R}{X_{\\text{eq}}} = \\dfrac{l\'}{100 - l\'}$.',
    solutionSteps: [
      'Initial condition: $\\frac{R}{X} = \\frac{40}{60} = \\frac{2}{3} \\implies R = \\frac{2}{3}X$.',
      'After connecting $10\\,\\Omega$ in parallel with $X$, null point is $50\\,\\text{cm}$, so $R = X_{\\text{eq}}$.',
      'Thus $\\frac{2}{3}X = \\frac{10X}{10 + X}$. Divide by $X$ ($X \\neq 0$): $\\frac{2}{3} = \\frac{10}{10 + X}$.',
      'Cross-multiply: $20 + 2X = 30 \\implies 2X = 10 \\implies X = 5\\,\\Omega$.',
    ],
    ntaTrap:
      'Careless reading causes students to treat $10\\,\\Omega$ as in **series** with $X$, or accidentally solve for $R$ ($3.33\\,\\Omega$) instead of $X$.',
    shortcut:
      '$l\' = 50\\,\\text{cm}$ immediately tells you $X_{\\text{eq}} = R = \\frac{2}{3}X$. Plug options: for $X = 5$, $5 \\parallel 10 = \\frac{10}{3} = \\frac{2}{3}(5)$. Done!',
    source: 'seed',
  },
  {
    id: 'phy-ce-5',
    subject: 'Physics',
    chapter: 'Current Electricity',
    bloomLevel: 3,
    archetype: 'Internal Resistance Maximum Power',
    highWeightage: true,
    question:
      'A cell of emf $E = 12\\,\\text{V}$ and internal resistance $r = 2\\,\\Omega$ delivers power to a variable external resistor $R$. What is the **maximum power** delivered to $R$, and what is the cell efficiency at this instant?',
    options: ['$18\\,\\text{W},\\ 50\\%$', '$36\\,\\text{W},\\ 50\\%$', '$18\\,\\text{W},\\ 100\\%$', '$72\\,\\text{W},\\ 25\\%$'],
    correctIndex: 0,
    hint1Concept:
      'Current Electricity — Maximum Power Transfer Theorem applies when external load equals internal resistance.',
    hint2Formula:
      'At $R = r$: $P_{\\max} = \\dfrac{E^2}{4r}$ and $\\eta = \\dfrac{R}{R + r}$.',
    solutionSteps: [
      'Maximum power occurs when $R = r = 2\\,\\Omega$.',
      'Current $I = \\frac{E}{R + r} = \\frac{12}{4} = 3\\,\\text{A}$.',
      'Load power $P_{\\max} = I^2 R = 9 \\times 2 = 18\\,\\text{W}$ (equivalently $E^2 / 4r = 144/8 = 18\\,\\text{W}$).',
      'Efficiency $\\eta = \\frac{P_{\\text{out}}}{P_{\\text{total}}} = \\frac{R}{R+r} = \\frac{2}{4} = 50\\%$.',
    ],
    ntaTrap:
      'Using $E^2/2r$ or $E^2/r$ gives $36\\,\\text{W}$ or $72\\,\\text{W}$. Half of the total power is wasted internally as heat inside $r$!',
    shortcut:
      'Remember $P_{\\max} = \\frac{E^2}{4r}$ and efficiency is ALWAYS strictly $50\\%$ at max power.',
    source: 'seed',
  },
  {
    id: 'phy-ce-6',
    subject: 'Physics',
    chapter: 'Current Electricity',
    bloomLevel: 3,
    archetype: 'Wire Stretching Resistance Ratio',
    highWeightage: true,
    question:
      'A uniform copper wire of resistance $10\\,\\Omega$ is stretched uniformly so that its length increases by $20\\%$ (volume remains constant). Its new resistance is closest to:',
    options: ['$12.0\\,\\Omega$', '$14.4\\,\\Omega$', '$14.0\\,\\Omega$', '$12.4\\,\\Omega$'],
    correctIndex: 1,
    hint1Concept:
      'Current Electricity — When stretched at constant volume $V = A l$, area decreases as length increases.',
    hint2Formula:
      '$R = \\rho \\dfrac{l^2}{V} \\implies \\dfrac{R_2}{R_1} = \\left(\\dfrac{l_2}{l_1}\\right)^2$.',
    solutionSteps: [
      'New length $l_2 = 1.2\\,l_1$. Since volume is constant, $A_2 = A_1 / 1.2$.',
      'Therefore $R_2 = R_1 \\left(\\frac{l_2}{l_1}\\right)^2 = 10 \\times (1.2)^2 = 10 \\times 1.44 = 14.4\\,\\Omega$.',
    ],
    ntaTrap:
      'Using the small-change approximation $\\Delta R/R \\approx 2(\\Delta l/l) = 40\\%$ gives $14.0\\,\\Omega$! For changes above $5\\text{–}10\\%$, ALWAYS use the exact square formula $(1.2)^2$.',
    shortcut:
      'For $+20\\%$: exact is $1.2^2 = 1.44$ ($+44\\%$), NOT $+40\\%$.',
    source: 'seed',
  },
  {
    id: 'phy-ce-7',
    subject: 'Physics',
    chapter: 'Current Electricity',
    bloomLevel: 4,
    archetype: 'Wheatstone Symmetry Reduction',
    highWeightage: true,
    question:
      'Five resistors form a Wheatstone bridge between $A$ and $B$: top arms $P = 3\\,\\Omega, Q = 6\\,\\Omega$; bottom arms $R = 4\\,\\Omega, S = 8\\,\\Omega$; central bridge resistor $G = 100\\,\\Omega$. If a $12\\,\\text{V}$ battery connects $A$ and $B$, what is the current through the $100\\,\\Omega$ resistor and the total current from the battery?',
    options: ['$0\\,\\text{A},\\ 2.0\\,\\text{A}$', '$0\\,\\text{A},\\ 2.33\\,\\text{A}$', '$0.12\\,\\text{A},\\ 2.33\\,\\text{A}$', '$0\\,\\text{A},\\ 4.2\\,\\text{A}$'],
    correctIndex: 1,
    hint1Concept:
      'Current Electricity — Always check the balance ratio before applying Kirchhoff’s laws.',
    hint2Formula:
      'If $\\dfrac{P}{Q} = \\dfrac{R}{S}$, then $I_G = 0$ and $R_{\\text{eq}} = (P+Q) \\parallel (R+S)$.',
    solutionSteps: [
      'Check ratio: $\\frac{P}{Q} = \\frac{3}{6} = \\frac{1}{2}$ and $\\frac{R}{S} = \\frac{4}{8} = \\frac{1}{2}$. The bridge is **balanced**!',
      'Thus $I_G = 0$ regardless of whether $G$ is $1\\,\\Omega$ or $100\\,\\Omega$.',
      'Top branch: $3 + 6 = 9\\,\\Omega$. Bottom branch: $4 + 8 = 12\\,\\Omega$.',
      '$R_{\\text{eq}} = \\frac{9 \\times 12}{9 + 12} = \\frac{108}{21} = \\frac{36}{7}\\,\\Omega$.',
      'Total current: $I = \\frac{12}{36/7} = \\frac{7}{3} \\approx 2.33\\,\\text{A}$.',
    ],
    ntaTrap:
      'Panicking over $G = 100\\,\\Omega$ and starting nodal equations wastes 4 minutes in CBT. Always test $P \\cdot S = Q \\cdot R$ first!',
    shortcut:
      'Top current $= 12/9 = 1.33\\,\\text{A}$; bottom current $= 12/12 = 1.00\\,\\text{A}$; sum $= 2.33\\,\\text{A}$.',
    source: 'seed',
  },
  {
    id: 'phy-ce-8',
    subject: 'Physics',
    chapter: 'Current Electricity',
    bloomLevel: 3,
    archetype: 'Cells in Parallel (Mixed Polarity)',
    highWeightage: true,
    question:
      'Two cells $(E_1 = 6\\,\\text{V}, r_1 = 1\\,\\Omega)$ and $(E_2 = 2\\,\\text{V}, r_2 = 1\\,\\Omega)$ are connected in **parallel with opposite polarity** (positive of one to negative of the other) across an open circuit. What is the terminal potential difference across the combination?',
    options: ['$4\\,\\text{V}$', '$2\\,\\text{V}$', '$8\\,\\text{V}$', '$3\\,\\text{V}$'],
    correctIndex: 1,
    hint1Concept:
      'Current Electricity — Even in an external open circuit, unequal/opposing parallel cells drive an internal circulating current.',
    hint2Formula:
      '$E_{\\text{eq}} = \\dfrac{\\frac{E_1}{r_1} - \\frac{E_2}{r_2}}{\\frac{1}{r_1} + \\frac{1}{r_2}}$ for opposing polarities.',
    solutionSteps: [
      'Because opposite terminals are connected together, the emfs **add** around the closed loop: $I = \\frac{E_1 + E_2}{r_1 + r_2} = \\frac{6 + 2}{1 + 1} = 4\\,\\text{A}$.',
      'Terminal voltage across cell 1 (which is discharging): $V = E_1 - I r_1 = 6 - 4(1) = 2\\,\\text{V}$.',
      'Cross-check with formula: $E_{\\text{eq}} = \\frac{6/1 - 2/1}{1/1 + 1/1} = \\frac{4}{2} = 2\\,\\text{V}$.',
    ],
    ntaTrap:
      'Students blindly subtract $6 - 2 = 4\\,\\text{V}$ forgetting to divide by the parallel conductance sum $(1/r_1 + 1/r_2) = 2$.',
    shortcut:
      'For equal internal resistances $r_1 = r_2$, opposite polarity gives $E_{\\text{eq}} = \\frac{|E_1 - E_2|}{2}$.',
    source: 'seed',
  },
  {
    id: 'phy-ce-9',
    subject: 'Physics',
    chapter: 'Current Electricity',
    bloomLevel: 3,
    archetype: 'Drift Velocity Ratio',
    highWeightage: true,
    question:
      'A steady current $I$ flows through a metallic wire of non-uniform cross-section whose diameter tapers from $2d$ at end $A$ to $d$ at end $B$. What is the ratio of electron drift velocity $v_{dA} : v_{dB}$?',
    options: ['$1 : 2$', '$2 : 1$', '$1 : 4$', '$4 : 1$'],
    correctIndex: 2,
    hint1Concept:
      'Current Electricity — Current $I$ and free-electron density $n$ stay constant along the metallic wire.',
    hint2Formula:
      '$I = n e A v_d \\implies v_d \\propto \\dfrac{1}{A} \\propto \\dfrac{1}{d^2}$.',
    solutionSteps: [
      'Continuity of steady current requires $I_A = I_B \\implies n e A_A v_{dA} = n e A_B v_{dB}$.',
      'Since $A = \\frac{\\pi d^2}{4}$, we get $\\frac{v_{dA}}{v_{dB}} = \\frac{A_B}{A_A} = \\left(\\frac{d_B}{d_A}\\right)^2 = \\left(\\frac{d}{2d}\\right)^2 = \\frac{1}{4}$.',
    ],
    ntaTrap:
      'Forgetting that area scales with $d^2$ (not $d$) gives $1 : 2$. Also note that the narrow end has higher drift velocity AND higher electric field $E = \\rho J$.',
    shortcut:
      'Narrower pipe $\\Rightarrow$ faster flow, scaled by area ratio $(1/2)^2 = 1/4$.',
    source: 'seed',
  },
  {
    id: 'phy-ce-10',
    subject: 'Physics',
    chapter: 'Current Electricity',
    bloomLevel: 4,
    archetype: 'Temperature Coefficient Trap',
    highWeightage: true,
    question:
      'Statement I: When the temperature of a pure metal increases, its resistivity increases primarily because the relaxation time $\\tau$ decreases.\nStatement II: For a semiconductor, the temperature coefficient of resistivity $\\alpha$ is positive.',
    options: [
      'Both Statement I and Statement II are true',
      'Both Statement I and Statement II are false',
      'Statement I is true, Statement II is false',
      'Statement I is false, Statement II is true',
    ],
    correctIndex: 2,
    hint1Concept:
      'Current Electricity — Compare free carrier density $n$ and collision relaxation time $\\tau$ in metals vs semiconductors.',
    hint2Formula:
      '$\\rho = \\dfrac{m}{n e^2 \\tau}$.',
    solutionSteps: [
      'In pure metals, $n$ is almost independent of temperature while thermal agitation increases collisions, so $\\tau$ decreases $\\implies \\rho$ increases. Thus **Statement I is true**.',
      'In semiconductors, $n$ increases **exponentially** with temperature, dominating the decrease in $\\tau$. Hence $\\rho$ decreases and $\\alpha < 0$ (negative). Thus **Statement II is false**.',
    ],
    ntaTrap:
      'Confusing $\\alpha$ sign for metals ($>0$) vs semiconductors/electrolytes ($<0$). NTA loves this exact Statement I / II pair.',
    shortcut:
      'Hot semiconductor = better conductor ($\\rho \\downarrow \\implies \\alpha < 0$).',
    source: 'seed',
  },

  // === MODERN PHYSICS ===
  {
    id: 'phy-mp-1',
    subject: 'Physics',
    chapter: 'Modern Physics',
    bloomLevel: 3,
    highWeightage: true,
    question:
      'Light of wavelength $310\\,\\text{nm}$ falls on a metal surface with work function $\\phi = 2.0\\,\\text{eV}$. What is the stopping potential? (Take $hc = 1240\\,\\text{eV}\\cdot\\text{nm}$.)',
    options: ['$1.0\\,\\text{V}$', '$2.0\\,\\text{V}$', '$4.0\\,\\text{V}$', '$6.0\\,\\text{V}$'],
    correctIndex: 1,
    hint1Concept:
      'Modern Physics — Apply Einstein’s photoelectric equation in $\\text{eV}$ units to avoid messy SI powers of $10$.',
    hint2Formula:
      '$e V_0 = \\dfrac{hc}{\\lambda} - \\phi$.',
    solutionSteps: [
      'Photon energy $E = \\frac{1240\\,\\text{eV}\\cdot\\text{nm}}{310\\,\\text{nm}} = 4.0\\,\\text{eV}$.',
      'Maximum kinetic energy $K_{\\max} = E - \\phi = 4.0 - 2.0 = 2.0\\,\\text{eV}$.',
      'Therefore stopping potential $V_0 = 2.0\\,\\text{V}$.',
    ],
    ntaTrap:
      'Writing $4.0\\,\\text{V}$ forgets to subtract the work function $\\phi$. Always check units: $\\text{nm}$ pairs directly with $1240\\,\\text{eV}\\cdot\\text{nm}$.',
    shortcut:
      '$1240 / 310 = 4$ in 1 second; $4 - 2 = 2\\,\\text{V}$.',
    source: 'seed',
  },
  {
    id: 'phy-mp-2',
    subject: 'Physics',
    chapter: 'Modern Physics',
    bloomLevel: 4,
    highWeightage: true,
    question:
      'A proton and an $\\alpha$-particle are accelerated from rest through the **same potential difference** $V$. What is the ratio of their de Broglie wavelengths $\\lambda_p : \\lambda_\\alpha$?',
    options: ['$2 : 1$', '$2\\sqrt{2} : 1$', '$4 : 1$', '$1 : 2\\sqrt{2}$'],
    correctIndex: 1,
    hint1Concept:
      'Modern Physics — Kinetic energy gained from rest equals $qV$; substitute momentum $p = \\sqrt{2mqV}$.',
    hint2Formula:
      '$\\lambda = \\dfrac{h}{\\sqrt{2 m q V}} \\implies \\lambda \\propto \\dfrac{1}{\\sqrt{mq}}$.',
    solutionSteps: [
      'For proton: $m_p = m,\\ q_p = e$. For $\\alpha$-particle: $m_\\alpha = 4m,\\ q_\\alpha = 2e$.',
      'Since $V$ is the same: $\\frac{\\lambda_p}{\\lambda_\\alpha} = \\sqrt{\\frac{m_\\alpha q_\\alpha}{m_p q_p}} = \\sqrt{\\frac{4m \\times 2e}{m \\times e}} = \\sqrt{8} = 2\\sqrt{2}$.',
    ],
    ntaTrap:
      'Mistaking "same kinetic energy" ($\\sqrt{4}=2$) for "same potential difference" ($\\sqrt{8}=2\\sqrt{2}$). Always check the charge $q$ inside the root!',
    shortcut:
      'Same $V \\Rightarrow$ multiply mass ratio by charge ratio: $4 \\times 2 = 8 \\Rightarrow \\sqrt{8} = 2\\sqrt{2}$.',
    source: 'seed',
  },
  {
    id: 'phy-mp-3',
    subject: 'Physics',
    chapter: 'Modern Physics',
    bloomLevel: 3,
    highWeightage: true,
    question:
      'In a hydrogen atom, what is the ratio of the **longest** wavelength of the Lyman series to the **shortest** wavelength of the Balmer series?',
    options: ['$1 : 3$', '$4 : 3$', '$3 : 4$', '$5 : 9$'],
    correctIndex: 0,
    hint1Concept:
      'Modern Physics — Longest wavelength means **smallest** energy jump; shortest wavelength means jump from $n = \\infty$.',
    hint2Formula:
      '$\\dfrac{1}{\\lambda} = R \\left(\\dfrac{1}{n_1^2} - \\dfrac{1}{n_2^2}\\right)$.',
    solutionSteps: [
      'Longest Lyman ($2 \\to 1$): $\\frac{1}{\\lambda_L} = R\\left(1 - \\frac{1}{4}\\right) = \\frac{3R}{4} \\implies \\lambda_L = \\frac{4}{3R}$.',
      'Shortest Balmer ($\\infty \\to 2$): $\\frac{1}{\\lambda_B} = R\\left(\\frac{1}{4} - 0\\right) = \\frac{R}{4} \\implies \\lambda_B = \\frac{4}{R}$.',
      'Ratio: $\\frac{\\lambda_L}{\\lambda_B} = \\frac{4/(3R)}{4/R} = \\frac{1}{3}$.',
    ],
    ntaTrap:
      'Flipping "longest $\\lambda$" with "largest energy gap" gives the inverse or wrong transition ($\\infty \\to 1$). Remember $E \\propto 1/\\lambda$!',
    shortcut:
      'Lyman min energy $= 10.2\\,\\text{eV}$; Balmer max energy $= 3.4\\,\\text{eV}$. Ratio $\\lambda_L/\\lambda_B = E_B/E_L = 3.4/10.2 = 1/3$!',
    source: 'seed',
  },

  // === ELECTROSTATICS & CAPACITANCE ===
  {
    id: 'phy-es-1',
    subject: 'Physics',
    chapter: 'Electrostatics & Capacitance',
    bloomLevel: 4,
    highWeightage: true,
    question:
      'A parallel-plate capacitor is charged to voltage $V_0$ and then **disconnected** from the battery. A dielectric slab of constant $K = 3$ is now gently inserted to fill the gap completely. Which statement is **correct**?',
    options: [
      'Charge becomes $3q_0$, energy becomes $3U_0$',
      'Potential becomes $V_0/3$, stored energy becomes $U_0/3$',
      'Electric field stays unchanged, stored energy becomes $U_0/3$',
      'Potential stays $V_0$, capacitance becomes $3C_0$',
    ],
    correctIndex: 1,
    hint1Concept:
      'Electrostatics & Capacitance — Battery **disconnected** locks **charge $q$** constant, not voltage $V$.',
    hint2Formula:
      '$C = K C_0$, $V = \\dfrac{q_0}{C}$, $U = \\dfrac{q_0^2}{2C}$.',
    solutionSteps: [
      'Since the battery is disconnected, charge $q = q_0$ is conserved.',
      'Capacitance increases: $C = K C_0 = 3C_0$.',
      'Voltage drops: $V = \\frac{q_0}{3C_0} = \\frac{V_0}{3}$, and field drops: $E = \\frac{E_0}{3}$.',
      'Stored energy drops: $U = \\frac{q_0^2}{2(3C_0)} = \\frac{U_0}{3}$ (the slab is pulled in, doing positive work).',
    ],
    ntaTrap:
      'Confusing "battery connected" ($V$ constant, $U = K U_0$) with "battery disconnected" ($q$ constant, $U = U_0 / K$).',
    shortcut:
      '**D**isconnected = **Q** constant $\\Rightarrow$ $V, E, U$ all divide by $K$.',
    source: 'seed',
  },
  {
    id: 'phy-es-2',
    subject: 'Physics',
    chapter: 'Electrostatics & Capacitance',
    bloomLevel: 3,
    highWeightage: true,
    question:
      'A point charge $q$ is placed at the **center of one face** of a closed cube of side $a$. What is the electric flux passing through the **entire cube**?',
    options: ['$\\dfrac{q}{\\varepsilon_0}$', '$\\dfrac{q}{2\\varepsilon_0}$', '$\\dfrac{q}{6\\varepsilon_0}$', '$\\dfrac{q}{8\\varepsilon_0}$'],
    correctIndex: 1,
    hint1Concept:
      'Electrostatics & Capacitance — Apply Gauss’s Law by constructing a symmetrical Gaussian surface that fully encloses $q$.',
    hint2Formula:
      'Place an identical cube touching that face: $\\Phi_{\\text{total}} = \\dfrac{q}{\\varepsilon_0}$.',
    solutionSteps: [
      'A single cube does not completely enclose a charge sitting on its face.',
      'Attach one identical cube against that face so $q$ sits symmetrically at the exact center of the 2-cube cuboid.',
      'Total flux through both cubes is $\\frac{q}{\\varepsilon_0}$; by symmetry, flux through one cube is $\\frac{q}{2\\varepsilon_0}$.',
    ],
    ntaTrap:
      'Students blindly pick $q/6\\varepsilon_0$ (which is flux through **one face** when $q$ is at the **center** of the cube) or $q/8\\varepsilon_0$ (when $q$ is at a **corner**).',
    shortcut:
      'Symmetry divisor: Center $= 1$, Face center $= 2$, Edge center $= 4$, Corner $= 8$.',
    source: 'seed',
  },

  // === RAY & WAVE OPTICS ===
  {
    id: 'phy-op-1',
    subject: 'Physics',
    chapter: 'Ray & Wave Optics',
    bloomLevel: 3,
    highWeightage: true,
    question:
      'A thin glass lens ($n_g = 1.5$) has a focal length of $+20\\,\\text{cm}$ in air. When completely immersed in water ($n_w = 4/3$), its new focal length becomes:',
    options: ['$+40\\,\\text{cm}$', '$+60\\,\\text{cm}$', '$+80\\,\\text{cm}$', '$-80\\,\\text{cm}$'],
    correctIndex: 2,
    hint1Concept:
      'Ray & Wave Optics — Use the Lens Maker’s formula ratio in two different media; curvature terms cancel out.',
    hint2Formula:
      '$\\dfrac{f_w}{f_a} = \\dfrac{n_g - 1}{\\frac{n_g}{n_w} - 1}$.',
    solutionSteps: [
      'In air: $n_g - 1 = 1.5 - 1 = 0.5 = \\frac{1}{2}$.',
      'In water: $\\frac{n_g}{n_w} - 1 = \\frac{3/2}{4/3} - 1 = \\frac{9}{8} - 1 = \\frac{1}{8}$.',
      'Ratio: $\\frac{f_w}{f_a} = \\frac{1/2}{1/8} = 4 \\implies f_w = 4 \\times 20 = +80\\,\\text{cm}$.',
    ],
    ntaTrap:
      'Expecting the lens to become diverging (negative focal length). It only flips sign when $n_{\\text{liquid}} > n_{\\text{glass}}$.',
    shortcut:
      'Classic JEE constant: glass ($1.5$) in water ($4/3$) ALWAYS multiplies focal length by **$4$**!',
    source: 'seed',
  },
  {
    id: 'phy-op-2',
    subject: 'Physics',
    chapter: 'Ray & Wave Optics',
    bloomLevel: 4,
    highWeightage: true,
    question:
      'In a Young’s double-slit experiment (YDSE), the intensities of the two coherent sources are $I$ and $4I$. What is the ratio of maximum intensity to minimum intensity on the screen?',
    options: ['$5 : 3$', '$9 : 1$', '$25 : 9$', '$3 : 1$'],
    correctIndex: 1,
    hint1Concept:
      'Ray & Wave Optics — Add **amplitudes** (not intensities) constructively and destructively, then square.',
    hint2Formula:
      '$\\dfrac{I_{\\max}}{I_{\\min}} = \\left(\\dfrac{\\sqrt{I_1} + \\sqrt{I_2}}{\\sqrt{I_1} - \\sqrt{I_2}}\\right)^2$.',
    solutionSteps: [
      'Amplitude ratio $\\frac{A_2}{A_1} = \\sqrt{\\frac{4I}{I}} = 2$.',
      'Maximum: $I_{\\max} \\propto (1 + 2)^2 = 9$.',
      'Minimum: $I_{\\min} \\propto (2 - 1)^2 = 1$.',
      'Therefore $I_{\\max} : I_{\\min} = 9 : 1$.',
    ],
    ntaTrap:
      'Computing $(4+1)/(4-1) = 5/3$ forgets the square root because interference superposes wave **amplitudes**!',
    shortcut:
      '$\\sqrt{4} = 2 \\implies ((2+1)/(2-1))^2 = 3^2/1^2 = 9:1$.',
    source: 'seed',
  },

  // === KTG & THERMODYNAMICS (NO Carnot) ===
  {
    id: 'phy-ktg-1',
    subject: 'Physics',
    chapter: 'KTG & Thermodynamics',
    bloomLevel: 4,
    highWeightage: true,
    question:
      'A diatomic ideal gas undergoes a reversible **adiabatic** expansion from volume $V$ to $2V$, while another sample undergoes an **isothermal** expansion from the same initial state $(P_0, V)$ to $2V$. Comparing final pressures:',
    options: [
      '$P_{\\text{adiabatic}} > P_{\\text{isothermal}}$',
      '$P_{\\text{adiabatic}} < P_{\\text{isothermal}}$',
      '$P_{\\text{adiabatic}} = P_{\\text{isothermal}}$',
      'Cannot compare without knowing $T_0$',
    ],
    correctIndex: 1,
    hint1Concept:
      'KTG & Thermodynamics — Compare the magnitudes of slopes of adiabatic and isothermal curves on a $P\\text{–}V$ diagram.',
    hint2Formula:
      'Isothermal: $PV = \\text{const}$; Adiabatic: $PV^\\gamma = \\text{const}$ with $\\gamma = 1.4 > 1$.',
    solutionSteps: [
      'Isothermal final pressure: $P_{\\text{iso}} = P_0 / 2$.',
      'Adiabatic final pressure: $P_{\\text{adi}} = P_0 / 2^{1.4} \\approx P_0 / 2.64$.',
      'Since $2^{1.4} > 2$, we have $P_{\\text{adi}} < P_{\\text{iso}}$ (adiabatic curve drops steeper during expansion).',
    ],
    ntaTrap:
      'Students confuse expansion with compression! In **compression**, adiabatic sits **above** isothermal; in **expansion**, adiabatic drops **below** isothermal.',
    shortcut:
      'Adiabatic is ALWAYS steeper ($\\gamma \\times$ slope). Starting at the same point and going right (expansion), steeper drops lower!',
    source: 'seed',
  },

  // === MAGNETIC EFFECTS & EMI ===
  {
    id: 'phy-mag-1',
    subject: 'Physics',
    chapter: 'Magnetic Effects & EMI',
    bloomLevel: 3,
    highWeightage: true,
    question:
      'A square metal loop of side $l$ and resistance $R$ is pulled out of a uniform perpendicular magnetic field $B$ at constant speed $v$. What is the mechanical power required to keep it moving at constant speed while half of the loop is still exiting?',
    options: ['$\\dfrac{B^2 l^2 v}{R}$', '$\\dfrac{B^2 l^2 v^2}{R}$', '$\\dfrac{B^2 l^2 v^2}{4R}$', '$\\dfrac{B l v}{R}$'],
    correctIndex: 1,
    hint1Concept:
      'Magnetic Effects & EMI — By energy conservation, mechanical power supplied equals Joule heating dissipated in the loop.',
    hint2Formula:
      '$\\mathcal{E} = B l v$, $P = \\dfrac{\\mathcal{E}^2}{R}$.',
    solutionSteps: [
      'Only one edge of length $l$ cuts the magnetic field lines at speed $v$, inducing motional emf $\\mathcal{E} = Blv$.',
      'Induced current $I = \\frac{Blv}{R}$.',
      'Opposing magnetic force $F = BIl = \\frac{B^2 l^2 v}{R}$.',
      'Power $P = Fv = \\frac{B^2 l^2 v^2}{R}$.',
    ],
    ntaTrap:
      'Notice the distractor $\\frac{B^2 l^2 v^2}{4R}$ trying to trick you into using $l/2$. The cutting edge is still the full vertical side $l$, NOT the fraction inside the field!',
    shortcut:
      'Dimensional check eliminates Option A ($F$, not $P$). $P = \\mathcal{E}^2/R = (Blv)^2/R$.',
    source: 'seed',
  },

  // === LAWS OF MOTION & KINEMATICS ===
  {
    id: 'phy-nlm-1',
    subject: 'Physics',
    chapter: 'Laws of Motion & Kinematics',
    bloomLevel: 4,
    highWeightage: true,
    question:
      'A $2\\,\\text{kg}$ block sits on a horizontal rough floor with static friction coefficient $\\mu_s = 0.5$ and kinetic friction coefficient $\\mu_k = 0.4$. A horizontal force $F = 8\\,\\text{N}$ is applied. What is the **friction force** acting on the block? ($g = 10\\,\\text{m/s}^2$)',
    options: ['$10\\,\\text{N}$', '$8\\,\\text{N}$', '$6\\,\\text{N}$', '$0\\,\\text{N}$'],
    correctIndex: 1,
    hint1Concept:
      'Laws of Motion — Static friction is **self-adjusting**; always check whether the applied force overcomes maximum static friction $f_{s,\\max}$ first.',
    hint2Formula:
      '$f_{s,\\max} = \\mu_s N = \\mu_s m g$.',
    solutionSteps: [
      'Normal reaction $N = mg = 2 \\times 10 = 20\\,\\text{N}$.',
      'Limiting static friction $f_{s,\\max} = 0.5 \\times 20 = 10\\,\\text{N}$.',
      'Since applied force $F = 8\\,\\text{N} < f_{s,\\max} = 10\\,\\text{N}$, the block does **not** move.',
      'By equilibrium, static friction adjusts to exactly match the push: $f = 8\\,\\text{N}$.',
    ],
    ntaTrap:
      'The #1 classic friction trap: blindly writing $f = \\mu_s N = 10\\,\\text{N}$ would make the block accelerate **backward**! Friction never exceeds the driving force.',
    shortcut:
      'Compare push vs ceiling: $\\min(F, f_{s,\\max}) = \\min(8, 10) = 8\\,\\text{N}$.',
    source: 'seed',
  },

  // === SEMICONDUCTORS & LOGIC GATES (NO transistors) ===
  {
    id: 'phy-sc-1',
    subject: 'Physics',
    chapter: 'Semiconductors & Logic Gates',
    bloomLevel: 3,
    highWeightage: true,
    question:
      'Two inputs $A$ and $B$ are inverted by NOT gates, and those inverted outputs are fed into a **NAND** gate. Which single logic gate is this combination equivalent to?',
    options: ['AND gate', 'OR gate', 'NOR gate', 'XOR gate'],
    correctIndex: 1,
    hint1Concept:
      'Semiconductors & Logic Gates — Apply De Morgan’s Theorem to simplify complemented Boolean expressions.',
    hint2Formula:
      '$Y = \\overline{\\overline{A} \\cdot \\overline{B}}$.',
    solutionSteps: [
      'Inputs to NAND gate are $\\overline{A}$ and $\\overline{B}$.',
      'Output: $Y = \\overline{\\overline{A} \\cdot \\overline{B}}$.',
      'By De Morgan’s law: $\\overline{X \\cdot Z} = \\overline{X} + \\overline{Z}$.',
      'Thus $Y = \\overline{\\overline{A}} + \\overline{\\overline{B}} = A + B$, which is an **OR gate**.',
    ],
    ntaTrap:
      'Bubbled-input NAND gets confused with NOR. Always write the Boolean bar expression or test $(A,B) = (0,0)$ and $(1,0)$!',
    shortcut:
      'Test $A=0, B=0 \\implies \\overline{1 \\cdot 1} = 0$. Test $A=1, B=0 \\implies \\overline{0 \\cdot 1} = 1$. That is OR!',
    source: 'seed',
  },

  // === UNITS, DIMENSIONS & ERRORS ===
  {
    id: 'phy-ud-1',
    subject: 'Physics',
    chapter: 'Units, Dimensions & Errors',
    bloomLevel: 3,
    highWeightage: true,
    question:
      'A physical quantity is given by $Z = \\dfrac{A^2 B^{1/2}}{C^3 D}$. If percentage errors in $A, B, C, D$ are $1\\%, 2\\%, 1\\%, 2\\%$ respectively, what is the maximum percentage error in $Z$?',
    options: ['$3\\%$', '$5\\%$', '$8\\%$', '$4\\%$'],
    correctIndex: 2,
    hint1Concept:
      'Units, Dimensions & Errors — Maximum percentage errors ALWAYS **add**, even for quantities in the denominator.',
    hint2Formula:
      '$\\dfrac{\\Delta Z}{Z}\\% = 2\\dfrac{\\Delta A}{A}\\% + \\dfrac{1}{2}\\dfrac{\\Delta B}{B}\\% + 3\\dfrac{\\Delta C}{C}\\% + \\dfrac{\\Delta D}{D}\\%$.',
    solutionSteps: [
      'Contribution from $A^2$: $2 \\times 1\\% = 2\\%$.',
      'Contribution from $B^{1/2}$: $0.5 \\times 2\\% = 1\\%$.',
      'Contribution from $C^3$: $3 \\times 1\\% = 3\\%$.',
      'Contribution from $D$: $1 \\times 2\\% = 2\\%$.',
      'Total max error $= 2 + 1 + 3 + 2 = 8\\%$.',
    ],
    ntaTrap:
      'Subtracting denominator errors ($2+1-3-2$) gives garbage or $3\\%$. Worst-case errors always stack positively!',
    shortcut:
      'Ignore division bars completely — multiply each $|\\text{exponent}|$ by its % error and sum.',
    source: 'seed',
  },

  // === WORK, ENERGY & ROTATIONAL MOTION ===
  {
    id: 'phy-rot-1',
    subject: 'Physics',
    chapter: 'Work, Energy & Rotational Motion',
    bloomLevel: 4,
    highWeightage: false,
    question:
      'A solid sphere and a hollow cylinder of the **same mass and radius** are released from rest from the top of a rough incline and roll without slipping. Which reaches the bottom with greater speed, and why?',
    options: [
      'Hollow cylinder, because its moment of inertia is larger',
      'Solid sphere, because a smaller fraction of $mgh$ goes into rotational KE',
      'Both arrive simultaneously with equal speed',
      'Depends on the exact inclination angle $\\theta$',
    ],
    correctIndex: 1,
    hint1Concept:
      'Rotational Motion — Compare the dimensionless shape factor $k = I / (mR^2)$ in rolling energy conservation.',
    hint2Formula:
      '$v = \\sqrt{\\dfrac{2gh}{1 + k}}$, where $k = \\dfrac{I}{mR^2}$.',
    solutionSteps: [
      'Solid sphere has $k = \\frac{2}{5} = 0.4$.',
      'Hollow cylinder (ring) has $k = 1.0$.',
      'Speed at bottom: $v = \\sqrt{\\frac{2gh}{1+k}}$. Since $k_{\\text{sphere}} < k_{\\text{cylinder}}$, the solid sphere has greater translational speed.',
    ],
    ntaTrap:
      'Notice the final speed is independent of **mass**, **radius**, and **angle $\\theta$** (as long as friction prevents slipping).',
    shortcut:
      'Race order down an incline: Solid Sphere ($0.4$) > Solid Cylinder ($0.5$) > Hollow Sphere ($0.67$) > Ring ($1.0$).',
    source: 'seed',
  },
];
