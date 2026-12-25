import { Question } from '../types';

export const CHEMISTRY_QUESTIONS: Question[] = [
  // === COORDINATION COMPOUNDS (10 Decisive Archetypes for Chapter Sniper) ===
  {
    id: 'chem-cc-1',
    subject: 'Chemistry',
    chapter: 'Coordination Compounds',
    bloomLevel: 3,
    archetype: 'Spin-Only Magnetic Moment',
    highWeightage: true,
    question:
      'What is the spin-only magnetic moment (in BM) of the complex ion $\\ce{[Fe(CN)6]^{4-}}$?',
    options: ['$0\\,\\text{BM}$', '$2.83\\,\\text{BM}$', '$4.90\\,\\text{BM}$', '$5.92\\,\\text{BM}$'],
    correctIndex: 0,
    hint1Concept:
      'Coordination Compounds — Determine oxidation state of $\\text{Fe}$, $d$-electron count, and whether $\\text{CN}^-$ is a strong-field ligand.',
    hint2Formula:
      '$\\mu = \\sqrt{n(n + 2)}\\,\\text{BM}$, where $n$ is the number of unpaired electrons after ligand-field pairing.',
    solutionSteps: [
      'Oxidation state of Fe: $x + 6(-1) = -4 \\implies x = +2$.',
      'Electronic configuration of $\\text{Fe}^{2+}$: $[\\text{Ar}]\\,3d^6$.',
      '$\\text{CN}^-$ is a **strong-field ligand**, so it forces pairing in $t_{2g}$: $t_{2g}^6 e_g^0$.',
      'Unpaired electrons $n = 0 \\implies \\mu = 0\\,\\text{BM}$ (diamagnetic).',
    ],
    ntaTrap:
      'Mixing up $\\ce{[Fe(CN)6]^{4-}}$ ($\\text{Fe}^{2+}$, $d^6$, $0$ unpaired) with $\\ce{[Fe(CN)6]^{3-}}$ ($\\text{Fe}^{3+}$, $d^5$, $1$ unpaired, $\\mu = 1.73\\,\\text{BM}$) or $\\ce{[FeF6]^{3-}}$ ($5$ unpaired)!',
    shortcut:
      '$\\text{Fe}^{2+} + 6\\,\\text{strong ligands} \\Rightarrow t_{2g}^6$ (completely filled) $\\Rightarrow$ ALWAYS diamagnetic ($0\\,\\text{BM}$).',
    source: 'seed',
  },
  {
    id: 'chem-cc-2',
    subject: 'Chemistry',
    chapter: 'Coordination Compounds',
    bloomLevel: 4,
    archetype: 'CFSE Calculation (Octahedral)',
    highWeightage: true,
    question:
      'For a high-spin octahedral $d^5$ complex (like $\\ce{[Mn(H2O)6]^{2+}}$), what is the Crystal Field Stabilisation Energy (CFSE) in terms of $\\Delta_o$?',
    options: ['$-2.0\\,\\Delta_o$', '$-0.4\\,\\Delta_o$', '$0.0\\,\\Delta_o$', '$-1.2\\,\\Delta_o$'],
    correctIndex: 2,
    hint1Concept:
      'Coordination Compounds — High-spin means $\\Delta_o < P$, so electrons occupy $e_g$ before pairing in $t_{2g}$.',
    hint2Formula:
      '$\\text{CFSE} = (-0.4\\,n_{t_{2g}} + 0.6\\,n_{e_g})\\Delta_o$.',
    solutionSteps: [
      'For high-spin $d^5$, the configuration is $t_{2g}^3\\,e_g^2$.',
      'Substitute: $\\text{CFSE} = (-0.4 \\times 3 + 0.6 \\times 2)\\Delta_o = (-1.2 + 1.2)\\Delta_o = 0.0\\,\\Delta_o$.',
    ],
    ntaTrap:
      'Writing $-2.0\\,\\Delta_o$ is for **low-spin** $d^5$ ($t_{2g}^5 e_g^0$)! Always check whether the ligand is weak-field ($\\text{H}_2\\text{O}$ for $\\text{Mn}^{2+}$) or strong-field.',
    shortcut:
      'Half-filled ($d^5$ HS) and full-filled ($d^{10}$) octahedral complexes ALWAYS have $\\text{CFSE} = 0$.',
    source: 'seed',
  },
  {
    id: 'chem-cc-3',
    subject: 'Chemistry',
    chapter: 'Coordination Compounds',
    bloomLevel: 3,
    archetype: 'Square Planar vs Tetrahedral',
    highWeightage: true,
    question:
      'Which of the following $\\text{Ni(II)}$ complexes is **diamagnetic** and **square planar**?',
    options: [
      '$\\ce{[NiCl4]^{2-}}$',
      '$\\ce{[Ni(CO)4]}$',
      '$\\ce{[Ni(CN)4]^{2-}}$',
      '$\\ce{[Ni(H2O)6]^{2+}}$',
    ],
    correctIndex: 2,
    hint1Concept:
      'Coordination Compounds — Compare oxidation state ($0$ vs $+2$) and ligand strength to determine $dsp^2$ vs $sp^3$ hybridisation.',
    hint2Formula:
      '$\\text{Ni}^{2+}$ is $3d^8$; strong-field ligand pairs electrons giving $dsp^2$ (square planar).',
    solutionSteps: [
      '$\\ce{[NiCl4]^{2-}}$: $\\text{Ni}^{2+}$ ($d^8$) + weak $\\text{Cl}^-$ $\\implies sp^3$, tetrahedral, $2$ unpaired ($2.83\\,\\text{BM}$).',
      '$\\ce{[Ni(CO)4]}$: $\\text{Ni}(0)$ ($3d^8 4s^2 \\to 3d^{10}$) $\\implies sp^3$, **tetrahedral**, diamagnetic.',
      '$\\ce{[Ni(CN)4]^{2-}}$: $\\text{Ni}^{2+}$ ($d^8$) + strong $\\text{CN}^-$ $\\implies dsp^2$, **square planar**, diamagnetic.',
      '$\\ce{[Ni(H2O)6]^{2+}}$: octahedral, paramagnetic.',
    ],
    ntaTrap:
      'Both $\\ce{[Ni(CO)4]}$ and $\\ce{[Ni(CN)4]^{2-}}$ are diamagnetic, so students rush and pick $\\ce{[Ni(CO)4]}$ without checking **shape** ($sp^3$ tetrahedral vs $dsp^2$ square planar)!',
    shortcut:
      'NTA Golden Trio: $\\ce{[Ni(CO)4]} = sp^3$ (dia), $\\ce{[NiCl4]^{2-}} = sp^3$ (para), $\\ce{[Ni(CN)4]^{2-}} = dsp^2$ (dia).',
    source: 'seed',
  },
  {
    id: 'chem-cc-4',
    subject: 'Chemistry',
    chapter: 'Coordination Compounds',
    bloomLevel: 4,
    archetype: 'Geometrical & Optical Isomerism',
    highWeightage: true,
    question:
      'How many total stereoisomers (including optical isomers) does $\\ce{[Co(en)2Cl2]^+}$ exhibit?',
    options: ['$2$', '$3$', '$4$', '$5$'],
    correctIndex: 1,
    hint1Concept:
      'Coordination Compounds — Classify as $\\text{M(AA)}_2\\text{B}_2$ and test each geometrical isomer for a plane of symmetry.',
    hint2Formula:
      'Check *cis* (lacks plane of symmetry $\\to$ optically active $d/l$ pair) and *trans* (has symmetry $\\to$ inactive).',
    solutionSteps: [
      'Two geometrical isomers exist: *cis* and *trans*.',
      'The *trans* isomer has a horizontal plane of symmetry, so it is optically **inactive** ($1$ isomer).',
      'The *cis* isomer has no plane or center of symmetry, so it exists as a pair of enantiomers ($d$ and $l$, $2$ isomers).',
      'Total stereoisomers $= 1 + 2 = 3$.',
    ],
    ntaTrap:
      'Saying $2$ forgets to split *cis* into its mirror-image pair; saying $4$ incorrectly counts the *trans* form as optically active!',
    shortcut:
      '$\\text{M(AA)}_2\\text{B}_2$: $2$ geometrical, $2$ optical (only *cis* is active), **$3$ total stereoisomers**.',
    source: 'seed',
  },
  {
    id: 'chem-cc-5',
    subject: 'Chemistry',
    chapter: 'Coordination Compounds',
    bloomLevel: 3,
    archetype: 'Werner Precipitation (AgNO₃)',
    highWeightage: true,
    question:
      'One mole of a coordination compound with formula $\\ce{CoCl3.4NH3}$ reacts with excess $\\ce{AgNO3}$ to immediately precipitate **1 mole** of $\\ce{AgCl}$. What is its molar conductivity ion-count (number of ions per formula unit)?',
    options: ['$2$', '$3$', '$4$', '$1$'],
    correctIndex: 0,
    hint1Concept:
      'Coordination Compounds — Only counter-ions **outside** the coordination sphere precipitate with $\\ce{AgNO3}$.',
    hint2Formula:
      'Coordination number of $\\text{Co}^{3+}$ is $6$: $[\\text{Co}(\\text{NH}_3)_4\\text{Cl}_2]\\text{Cl}$.',
    solutionSteps: [
      '$1$ mole $\\ce{AgCl}$ precipitated $\\implies$ only **$1$ ionisable** $\\text{Cl}^-$ outside the bracket.',
      'The other $2$ $\\text{Cl}^-$ ligands sit inside with $4$ $\\ce{NH3}$, satisfying CN $= 6$: $\\ce{[Co(NH3)4Cl2]Cl}$.',
      'In water it dissociates into $[\\text{Co(NH}_3)_4\\text{Cl}_2]^+$ and $\\text{Cl}^-$ $\\implies$ **$2$ ions**.',
    ],
    ntaTrap:
      'Adding all $3$ chlorides gives $4$ ions. Always match moles of $\\text{AgCl}$ to the **outer** sphere only!',
    shortcut:
      'Total ions $= (\\text{moles AgCl}) + 1 = 1 + 1 = 2$.',
    source: 'seed',
  },
  {
    id: 'chem-cc-6',
    subject: 'Chemistry',
    chapter: 'Coordination Compounds',
    bloomLevel: 3,
    archetype: 'Spectrochemical Series & Wavelength',
    highWeightage: true,
    question:
      'Arrange the following $\\text{Co}^{3+}$ octahedral complexes in **increasing order of wavelength ($\\lambda$)** of light absorbed:\n(I) $\\ce{[Co(CN)6]^{3-}}$, (II) $\\ce{[Co(NH3)6]^{3+}}$, (III) $\\ce{[Co(H2O)6]^{3+}}$',
    options: [
      'I < II < III',
      'III < II < I',
      'II < I < III',
      'I < III < II',
    ],
    correctIndex: 0,
    hint1Concept:
      'Coordination Compounds — Stronger ligand causes larger $\\Delta_o$, which absorbs higher energy (shorter wavelength).',
    hint2Formula:
      '$\\Delta_o = \\dfrac{hc}{\\lambda} \\implies \\lambda \\propto \\dfrac{1}{\\text{ligand strength}}$.',
    solutionSteps: [
      'Spectrochemical ligand strength: $\\text{CN}^- > \\text{NH}_3 > \\text{H}_2\\text{O}$.',
      'So splitting energy order is: $\\Delta_o(\\text{I}) > \\Delta_o(\\text{II}) > \\Delta_o(\\text{III})$.',
      'Since $\\lambda$ is **inversely** proportional to $\\Delta_o$: $\\lambda(\\text{I}) < \\lambda(\\text{II}) < \\lambda(\\text{III})$.',
    ],
    ntaTrap:
      'Most students correctly rank $\\Delta_o$ as $\\text{CN}^- > \\text{NH}_3 > \\text{H}_2\\text{O}$, then accidentally pick III < II < I forgetting that the question asked for **wavelength $\\lambda$**, NOT energy!',
    shortcut:
      'Stronger ligand $\\Rightarrow$ bigger gap $\\Rightarrow$ **shorter** $\\lambda$.',
    source: 'seed',
  },
  {
    id: 'chem-cc-7',
    subject: 'Chemistry',
    chapter: 'Coordination Compounds',
    bloomLevel: 4,
    archetype: 'Metal Carbonyl Synergic Bonding',
    highWeightage: true,
    question:
      'In a metal carbonyl $\\ce{M-CO}$ with synergic $\\pi$-back bonding, compared to free $\\text{CO}$, the $\\text{C–O}$ bond order and bond length respectively:',
    options: [
      'Increase, decrease',
      'Decrease, increase',
      'Both increase',
      'Remain unchanged',
    ],
    correctIndex: 1,
    hint1Concept:
      'Coordination Compounds — Back-donation transfers electron density from filled metal $d$-orbitals into the empty $\\pi^*$ **antibonding** orbital of $\\text{CO}$.',
    hint2Formula:
      'Antibonding orbital electron density $\\uparrow \\implies$ Bond order $\\downarrow \\implies$ Bond length $\\uparrow$.',
    solutionSteps: [
      'Synergic back-bonding strengthens the $\\text{M–C}$ bond (bond order increases, length decreases).',
      'Simultaneously, electrons enter the $\\pi^*$ antibonding MO of $\\text{CO}$, weakening the $\\text{C–O}$ bond.',
      'Therefore $\\text{C–O}$ bond order **decreases** and bond length **increases**.',
    ],
    ntaTrap:
      'Confusing the $\\text{M–C}$ bond (gets stronger/shorter) with the $\\text{C–O}$ bond (gets weaker/longer)!',
    shortcut:
      'One tightens, one loosens: $\\text{M–C}$ stronger $\\iff \\text{C–O}$ weaker (longer).',
    source: 'seed',
  },
  {
    id: 'chem-cc-8',
    subject: 'Chemistry',
    chapter: 'Coordination Compounds',
    bloomLevel: 3,
    archetype: 'Inner vs Outer Orbital Complex',
    highWeightage: true,
    question:
      'Which of the following is an **inner orbital** complex ($d^2sp^3$) that is still **paramagnetic**?',
    options: [
      '$\\ce{[Co(NH3)6]^{3+}}$',
      '$\\ce{[Cr(NH3)6]^{3+}}$',
      '$\\ce{[FeF6]^{3-}}$',
      '$\\ce{[CoF6]^{3-}}$',
    ],
    correctIndex: 1,
    hint1Concept:
      'Coordination Compounds — A $d^3$ metal ion ALWAYS has two vacant inner $d$-orbitals regardless of ligand strength!',
    hint2Formula:
      '$\\text{Cr}^{3+}$ is $3d^3$: $t_{2g}^3\\,e_g^0$ (leaves both $e_g$ orbitals vacant for $d^2sp^3$).',
    solutionSteps: [
      '$\\ce{[Co(NH3)6]^{3+}}$: $d^6$ low-spin $\\to d^2sp^3$, **diamagnetic**.',
      '$\\ce{[Cr(NH3)6]^{3+}}$: $\\text{Cr}^{3+}$ is $3d^3$, leaving two $3d$ orbitals empty $\\to d^2sp^3$ (inner orbital) AND **$3$ unpaired electrons** (paramagnetic)!',
      '$\\ce{[FeF6]^{3-}}$ and $\\ce{[CoF6]^{3-}}$ are weak-field $sp^3d^2$ (outer orbital).',
    ],
    ntaTrap:
      'Assuming "inner orbital = always diamagnetic". That fails for $d^1, d^2, d^3$ and low-spin $d^4, d^5$!',
    shortcut:
      '$d^3$ ($\text{Cr}^{3+}$) is always $d^2sp^3$ inner-orbital with $3$ unpaired electrons.',
    source: 'seed',
  },
  {
    id: 'chem-cc-9',
    subject: 'Chemistry',
    chapter: 'Coordination Compounds',
    bloomLevel: 3,
    archetype: 'Isomerism Type Identification',
    highWeightage: true,
    question:
      'The pair $\\ce{[Co(NH3)5(SO4)]Br}$ and $\\ce{[Co(NH3)5Br]SO4}$ exhibits which type of structural isomerism?',
    options: [
      'Linkage isomerism',
      'Ionisation isomerism',
      'Coordination isomerism',
      'Solvate isomerism',
    ],
    correctIndex: 1,
    hint1Concept:
      'Coordination Compounds — Compare what ion is released into solution by each compound.',
    hint2Formula:
      'First gives $\\text{Br}^-$ (pale yellow ppt with $\\text{AgNO}_3$); second gives $\\text{SO}_4^{2-}$ (white ppt with $\\text{BaCl}_2$).',
    solutionSteps: [
      'The counter-ion and a coordinated anionic ligand have exchanged positions across the coordination bracket.',
      'This produces different ions in aqueous solution, which is **ionisation isomerism**.',
    ],
    ntaTrap:
      'Do not confuse with **linkage** isomerism (same ion inside/outside, only donor atom changes, e.g., $\\text{NO}_2^-$ vs $\\text{ONO}^-$).',
    shortcut:
      'Swapping inside $\\leftrightarrow$ outside anion = **Ionisation** isomerism.',
    source: 'seed',
  },
  {
    id: 'chem-cc-10',
    subject: 'Chemistry',
    chapter: 'Coordination Compounds',
    bloomLevel: 4,
    archetype: 'Tetrahedral Splitting Trap',
    highWeightage: true,
    question:
      'Statement I: Nearly all tetrahedral transition-metal complexes are high-spin.\nStatement II: The crystal field splitting energy satisfies $\\Delta_t = \\dfrac{4}{9}\\Delta_o$ and is typically smaller than the pairing energy $P$.',
    options: [
      'Both Statement I and Statement II are true, and II explains I',
      'Both Statement I and Statement II are true, but II does not explain I',
      'Statement I is true, Statement II is false',
      'Statement I is false, Statement II is true',
    ],
    correctIndex: 0,
    hint1Concept:
      'Coordination Compounds — Compare the magnitude of tetrahedral splitting $\\Delta_t$ against pairing energy $P$.',
    hint2Formula:
      '$\\Delta_t = \\dfrac{4}{9}\\Delta_o < P$ (always favors high-spin).',
    solutionSteps: [
      'Tetrahedral geometry has only $4$ ligands, none pointing directly at metal $d$-orbitals.',
      'Thus $\\Delta_t = \\frac{4}{9}\\Delta_o$, which is too small to overcome pairing energy $P$.',
      'Consequently, electrons occupy the upper $t_2$ orbitals before pairing — making tetrahedral complexes high-spin.',
    ],
    ntaTrap:
      'Students often mix up the fraction as $\\frac{9}{4}$ instead of $\\frac{4}{9}$, or invert $e$ and $t_2$ energy levels in tetrahedral vs octahedral fields.',
    shortcut:
      'Tetrahedral splitting is **less than half** of octahedral ($4/9 \\approx 0.44$).',
    source: 'seed',
  },

  // === GENERAL ORGANIC CHEMISTRY (GOC) ===
  {
    id: 'chem-goc-1',
    subject: 'Chemistry',
    chapter: 'General Organic Chemistry (GOC)',
    bloomLevel: 4,
    highWeightage: true,
    question:
      'Which of the following is the **correct decreasing order of acidic strength**?',
    options: [
      '$p\\text{-nitrophenol} > o\\text{-nitrophenol} > m\\text{-nitrophenol} > \\text{phenol}$',
      '$o\\text{-nitrophenol} > p\\text{-nitrophenol} > m\\text{-nitrophenol} > \\text{phenol}$',
      '$p\\text{-nitrophenol} > m\\text{-nitrophenol} > o\\text{-nitrophenol} > \\text{phenol}$',
      '$m\\text{-nitrophenol} > p\\text{-nitrophenol} > o\\text{-nitrophenol} > \\text{phenol}$',
    ],
    correctIndex: 0,
    hint1Concept:
      'GOC — Both *ortho* and *para* $\\text{-NO}_2$ stabilize the phenoxide ion by $-M$ and $-I$, whereas *meta* only uses $-I$. Now compare H-bonding in *ortho*!',
    hint2Formula:
      'Intramolecular H-bonding in *o*-nitrophenol slightly holds back the $\\text{H}^+$, making *p* slightly more acidic.',
    solutionSteps: [
      '*o*- and *p*-nitrophenol strongly stabilize phenoxide via $-M$ effect (both beat *m*-nitrophenol, which has only $-I$).',
      'Between *o*- and *p*-, *o*-nitrophenol forms **intramolecular** hydrogen bonding between $\\text{-OH}$ and $\\text{-NO}_2$, slightly resisting deprotonation.',
      'Hence: $p > o > m > \\text{phenol}$ (classic NCERT order: $\\text{p}K_a$: $7.15 < 7.23 < 8.35 < 10.0$).',
    ],
    ntaTrap:
      'Applying the "ortho effect" indiscriminately! The ortho effect boosts **benzoic acids**, NOT **phenols** with H-bonding $\\text{-NO}_2$!',
    shortcut:
      'Nitrophenols acidity: **P-O-M-P** ($p > o > m > \\text{phenol}$).',
    source: 'seed',
  },
  {
    id: 'chem-goc-2',
    subject: 'Chemistry',
    chapter: 'General Organic Chemistry (GOC)',
    bloomLevel: 3,
    highWeightage: true,
    question:
      'In aqueous solution, which is the **correct decreasing order of basic strength** of methylamines?',
    options: [
      '$(\\text{CH}_3)_3\\text{N} > (\\text{CH}_3)_2\\text{NH} > \\text{CH}_3\\text{NH}_2 > \\text{NH}_3$',
      '$(\\text{CH}_3)_2\\text{NH} > \\text{CH}_3\\text{NH}_2 > (\\text{CH}_3)_3\\text{N} > \\text{NH}_3$',
      '$(\\text{CH}_3)_2\\text{NH} > (\\text{CH}_3)_3\\text{N} > \\text{CH}_3\\text{NH}_2 > \\text{NH}_3$',
      '$\\text{CH}_3\\text{NH}_2 > (\\text{CH}_3)_2\\text{NH} > (\\text{CH}_3)_3\\text{N} > \\text{NH}_3$',
    ],
    correctIndex: 1,
    hint1Concept:
      'GOC — In **aqueous** phase, basicity depends on the balance of $+I$ effect, steric hindrance, and **solvation (H-bonding)** of the conjugate acid.',
    hint2Formula:
      'Methyl group (small): **$2^\\circ > 1^\\circ > 3^\\circ$** (order **213**). Ethyl group (bulky): **$2^\\circ > 3^\\circ > 1^\\circ$** (order **231**).',
    solutionSteps: [
      'In gas phase, pure $+I$ gives $3^\\circ > 2^\\circ > 1^\\circ$.',
      'In **aqueous solution**, methylamines are dominated by solvation stability of $\\text{RNH}_3^+ > \\text{R}_2\\text{NH}_2^+ > \\text{R}_3\\text{NH}^+$.',
      'Combined result for $\\text{CH}_3$: **$2^\\circ > 1^\\circ > 3^\\circ > \\text{NH}_3$**.',
    ],
    ntaTrap:
      'Always verify **gas phase** vs **aqueous** AND **methyl (213)** vs **ethyl (231)**!',
    shortcut:
      '**M**ethyl = **213**, **E**thyl = **231** (in water).',
    source: 'seed',
  },

  // === CHEMICAL BONDING ===
  {
    id: 'chem-cb-1',
    subject: 'Chemistry',
    chapter: 'Chemical Bonding',
    bloomLevel: 3,
    highWeightage: true,
    question:
      'According to Molecular Orbital Theory (MOT), which of the following species is **paramagnetic** AND has a bond order of $2.5$?',
    options: ['$\\ce{N2}$', '$\\ce{O2^+}$', '$\\ce{O2^-}$', '$\\ce{C2}$'],
    correctIndex: 1,
    hint1Concept:
      'Chemical Bonding — Count total valence electrons (or total electrons) and use the quick MOT bond-order pyramid centered at $14 e^-$.',
    hint2Formula:
      '$14 e^- \\to 3.0$, $13/15 e^- \\to 2.5$, $12/16 e^- \\to 2.0$, $17 e^- \\to 1.5$.',
    solutionSteps: [
      '$\\ce{N2}$ ($14 e^-$): BO $= 3.0$, diamagnetic.',
      '$\\ce{O2^+}$ ($15 e^-$): BO $= 2.5$, $1$ unpaired $e^-$ in $\\pi^*$ (**paramagnetic**).',
      '$\\ce{O2^-}$ ($17 e^-$): BO $= 1.5$, paramagnetic.',
      '$\\ce{C2}$ ($12 e^-$): BO $= 2.0$, diamagnetic (both $\\pi$ bonds only).',
    ],
    ntaTrap:
      'Confusing $\\ce{O2^+}$ ($15 e^-$, BO $2.5$) with $\\ce{O2^-}$ ($17 e^-$, BO $1.5$). Removing an electron from $\\pi^*$ **strengthens** the $\\text{O–O}$ bond!',
    shortcut:
      'Distance from $14$: subtract $0.5$ per step. $|15 - 14| = 1 \\implies 3.0 - 0.5 = 2.5$. Odd electrons $\\Rightarrow$ ALWAYS paramagnetic.',
    source: 'seed',
  },
  {
    id: 'chem-cb-2',
    subject: 'Chemistry',
    chapter: 'Chemical Bonding',
    bloomLevel: 4,
    highWeightage: true,
    question:
      'Compare the dipole moments of $\\ce{NH3}$ and $\\ce{NF3}$ and identify the true reason:',
    options: [
      '$\\mu(\\ce{NF3}) > \\mu(\\ce{NH3})$ because $\\text{F}$ is more electronegative than $\\text{H}$',
      '$\\mu(\\ce{NH3}) > \\mu(\\ce{NF3})$ because bond dipoles add with the lone-pair dipole in $\\ce{NH3}$ but oppose it in $\\ce{NF3}$',
      '$\\mu(\\ce{NH3}) = \\mu(\\ce{NF3})$ because both are trigonal pyramidal',
      '$\\mu(\\ce{NF3}) = 0$ due to symmetrical cancellation',
    ],
    correctIndex: 1,
    hint1Concept:
      'Chemical Bonding — Draw the vector arrows for both the $\\text{N–X}$ bonds AND the lone pair pointing away from nitrogen.',
    hint2Formula:
      '$\\mu(\\ce{NH3}) = 1.47\\,\\text{D}$ vs $\\mu(\\ce{NF3}) = 0.24\\,\\text{D}$.',
    solutionSteps: [
      'In $\\ce{NH3}$, $\\text{N}$ is more electronegative than $\\text{H}$, so bond dipoles point **up** toward $\\text{N}$, reinforcing the orbital lone-pair dipole.',
      'In $\\ce{NF3}$, $\\text{F}$ is more electronegative than $\\text{N}$, so bond dipoles point **down**, opposing the lone-pair dipole.',
      'Hence $\\mu(\\ce{NH3}) \\gg \\mu(\\ce{NF3})$.',
    ],
    ntaTrap:
      'Ranking polarity solely by $\\Delta \\text{EN}$ ignores vector direction of the lone pair!',
    shortcut:
      '$\\ce{NH3}$: vectors **cooperate**. $\\ce{NF3}$: vectors **cancel** partly.',
    source: 'seed',
  },

  // === d- AND f-BLOCK ELEMENTS ===
  {
    id: 'chem-df-1',
    subject: 'Chemistry',
    chapter: 'd- and f-Block Elements',
    bloomLevel: 3,
    highWeightage: true,
    question:
      'In **acidic** medium, $1\\,\\text{mol}$ of $\\ce{KMnO4}$ oxidizes how many moles of oxalate ion $\\ce{C2O4^{2-}}$ to $\\ce{CO2}$?',
    options: ['$1.5\\,\\text{mol}$', '$2.5\\,\\text{mol}$', '$5.0\\,\\text{mol}$', '$1.0\\,\\text{mol}$'],
    correctIndex: 1,
    hint1Concept:
      'd- and f-Block — Equate total $n$-factor equivalents of $\\ce{MnO4^-}$ and $\\ce{C2O4^{2-}}$.',
    hint2Formula:
      '$n_1 M_1 = n_2 M_2$, where $\\ce{MnO4^- \\to Mn^{2+}}$ ($n=5$) and $\\ce{C2O4^{2-} \\to 2CO2}$ ($n=2$).',
    solutionSteps: [
      '$\\text{Mn}$ goes from $+7$ to $+2$: change $= 5$ electrons per $\\ce{MnO4^-}$ ($n$-factor $= 5$).',
      'Each $\\text{C}$ in $\\ce{C2O4^{2-}}$ goes from $+3$ to $+4$; there are **2 carbons**, so $n$-factor $= 2 \\times 1 = 2$.',
      'Equivalence: $1 \\times 5 = x \\times 2 \\implies x = 2.5\\,\\text{mol}$.',
    ],
    ntaTrap:
      'Forgetting that oxalate contains **2 carbon atoms** gives $n=1$ and the trap answer $5.0\\,\\text{mol}$!',
    shortcut:
      'Acidic $\\ce{KMnO4}$ reaction: $2\\ce{MnO4^-} + 5\\ce{C2O4^{2-}} \\implies 5/2 = 2.5$.',
    source: 'seed',
  },

  // === CHEMICAL THERMODYNAMICS ===
  {
    id: 'chem-th-1',
    subject: 'Chemistry',
    chapter: 'Chemical Thermodynamics',
    bloomLevel: 4,
    highWeightage: true,
    question:
      'For a reaction with $\\Delta H^\\circ = -40\\,\\text{kJ/mol}$ and $\\Delta S^\\circ = -100\\,\\text{J}\\cdot\\text{K}^{-1}\\text{mol}^{-1}$, at what temperature range will the reaction be **spontaneous**?',
    options: [
      'Always spontaneous at all temperatures',
      'Spontaneous only when $T > 400\\,\\text{K}$',
      'Spontaneous only when $T < 400\\,\\text{K}$',
      'Never spontaneous',
    ],
    correctIndex: 2,
    hint1Concept:
      'Chemical Thermodynamics — Match units of $\\Delta H$ ($\\text{kJ}$) and $\\Delta S$ ($\\text{J}$) before applying $\\Delta G < 0$.',
    hint2Formula:
      '$\\Delta G = \\Delta H - T\\Delta S < 0$.',
    solutionSteps: [
      'Convert $\\Delta H = -40{,}000\\,\\text{J/mol}$.',
      'Condition for spontaneity: $-40{,}000 - T(-100) < 0 \\implies 100T < 40{,}000 \\implies T < 400\\,\\text{K}$.',
    ],
    ntaTrap:
      'Forgetting the $\\text{kJ} \\to \\text{J}$ conversion or flipping the inequality sign when both $\\Delta H$ and $\\Delta S$ are negative.',
    shortcut:
      'Both negative ($-, -$) $\\Rightarrow$ **enthalpy-driven** $\\Rightarrow$ works best at **LOW** temperature ($T < \\Delta H/\\Delta S$).',
    source: 'seed',
  },

  // === CHEMICAL KINETICS ===
  {
    id: 'chem-ck-1',
    subject: 'Chemistry',
    chapter: 'Chemical Kinetics',
    bloomLevel: 3,
    highWeightage: true,
    question:
      'For a **first-order reaction**, if $t_{1/2}$ is $10\\,\\text{min}$, how much time is required for the reaction to reach **$87.5\\%$ completion**?',
    options: ['$20\\,\\text{min}$', '$25\\,\\text{min}$', '$30\\,\\text{min}$', '$40\\,\\text{min}$'],
    correctIndex: 2,
    hint1Concept:
      'Chemical Kinetics — Track the **remaining fraction** of reactant after successive half-lives (do NOT use the reacted % directly).',
    hint2Formula:
      '$\\dfrac{[A]_t}{[A]_0} = \\left(\\dfrac{1}{2}\\right)^n$, where $t = n \\cdot t_{1/2}$.',
    solutionSteps: [
      '$87.5\\%$ completed means $12.5\\% = \\frac{1}{8}$ of reactant **remains**.',
      '$\\frac{1}{8} = \\left(\\frac{1}{2}\\right)^3 \\implies 3$ half-lives have elapsed.',
      'Total time $t = 3 \\times 10 = 30\\,\\text{min}$.',
    ],
    ntaTrap:
      'First-order half-life ratios appear in almost every JEE shift! Note $t_{99.9\\%} \\approx 10\\,t_{1/2}$ and $t_{75\\%} = 2\\,t_{1/2}$.',
    shortcut:
      '$100 \\to 50 \\to 25 \\to 12.5\\%$ = 3 arrows = $3 \\times 10 = 30\\,\\text{min}$.',
    source: 'seed',
  },

  // === ELECTROCHEMISTRY ===
  {
    id: 'chem-ec-1',
    subject: 'Chemistry',
    chapter: 'Electrochemistry',
    bloomLevel: 3,
    highWeightage: true,
    question:
      'For the cell $\\ce{Zn | Zn^{2+}(0.1\\,M) || Cu^{2+}(0.01\\,M) | Cu}$ with $E^\\circ_{\\text{cell}} = 1.10\\,\\text{V}$ at $298\\,\\text{K}$, calculate $E_{\\text{cell}}$. (Use $\\frac{2.303RT}{F} \\approx 0.06\\,\\text{V}$.)',
    options: ['$1.13\\,\\text{V}$', '$1.07\\,\\text{V}$', '$1.16\\,\\text{V}$', '$1.04\\,\\text{V}$'],
    correctIndex: 1,
    hint1Concept:
      'Electrochemistry — Write the exact reaction quotient $Q = \\dfrac{[\\text{Product ion}]}{[\\text{Reactant ion}]}$ (anode over cathode).',
    hint2Formula:
      '$E_{\\text{cell}} = E^\\circ_{\\text{cell}} - \\dfrac{0.06}{n}\\log\\dfrac{[\\text{Zn}^{2+}]}{[\\text{Cu}^{2+}]}$.',
    solutionSteps: [
      'Net reaction: $\\ce{Zn + Cu^{2+} -> Zn^{2+} + Cu}$, with $n = 2$.',
      'Quotient $Q = \\frac{[\\text{Zn}^{2+}]}{[\\text{Cu}^{2+}]} = \\frac{0.1}{0.01} = 10 \\implies \\log Q = 1$.',
      '$E_{\\text{cell}} = 1.10 - \\frac{0.06}{2}(1) = 1.10 - 0.03 = 1.07\\,\\text{V}$.',
    ],
    ntaTrap:
      'Inverting the log ratio (putting cathode on top) gives $+0.03 \\to 1.13\\,\\text{V}$! Always remember: **$[\\text{Anode}] / [\\text{Cathode}]$**.',
    shortcut:
      'More product ($\\text{Zn}^{2+}$) than reactant ($\\text{Cu}^{2+}$) pushes equilibrium back $\\implies E_{\\text{cell}} < 1.10\\,\\text{V}$!',
    source: 'seed',
  },

  // === SOLUTIONS ===
  {
    id: 'chem-sol-1',
    subject: 'Chemistry',
    chapter: 'Solutions',
    bloomLevel: 4,
    highWeightage: true,
    question:
      'Which aqueous solution (all at $0.1\\,\\text{M}$ concentration, assuming complete dissociation) has the **highest boiling point**?',
    options: [
      '$\\ce{KCl}$',
      '$\\ce{BaCl2}$',
      '$\\ce{K4[Fe(CN)6]}$',
      '$\\text{Urea}$',
    ],
    correctIndex: 2,
    hint1Concept:
      'Solutions — Elevation in boiling point $\\Delta T_b = i K_b m$ depends directly on the van ’t Hoff factor $i$ (number of dissolved particles).',
    hint2Formula:
      'Coordination bracket $\\ce{[Fe(CN)6]^{4-}}$ does **NOT** break apart in water!',
    solutionSteps: [
      'Urea (non-electrolyte): $i = 1$.',
      '$\\ce{KCl}$: $i = 2$.',
      '$\\ce{BaCl2}$: $i = 3$.',
      '$\\ce{K4[Fe(CN)6]} \\to 4\\ce{K+} + \\ce{[Fe(CN)6]^{4-}}$: $i = 5$ (highest!).',
    ],
    ntaTrap:
      'Breaking $\\ce{[Fe(CN)6]^{4-}}$ into $6$ $\\text{CN}^-$ ions gives $i = 11$ (wrong concept, though still max). Remember coordination complexes keep their bracket intact!',
    shortcut:
      'Highest $i \\implies$ highest BP, highest $\\pi$, **lowest** FP, **lowest** vapour pressure!',
    source: 'seed',
  },

  // === HYDROCARBONS ===
  {
    id: 'chem-hc-1',
    subject: 'Chemistry',
    chapter: 'Hydrocarbons',
    bloomLevel: 4,
    highWeightage: true,
    question:
      'When 3-methylbut-1-ene reacts with aqueous $\\text{HBr}$ (no peroxide), the **major product** is:',
    options: [
      '1-bromo-3-methylbutane',
      '2-bromo-3-methylbutane',
      '2-bromo-2-methylbutane',
      '3-bromo-2-methylbutane',
    ],
    correctIndex: 2,
    hint1Concept:
      'Hydrocarbons — Electrophilic addition of $\\text{HBr}$ goes via a **carbocation intermediate**; always check for a 1,2-hydride shift!',
    hint2Formula:
      '$2^\\circ$ carbocation $\\xrightarrow{1,2\\text{-H shift}}$ more stable $3^\\circ$ carbocation.',
    solutionSteps: [
      'Protonation at C-1 gives the $2^\\circ$ carbocation $\\text{(CH}_3)_2\\text{CH–}\\overset{+}{\\text{C}}\\text{H–CH}_3$.',
      'A rapid **1,2-hydride shift** from C-3 forms the far more stable $3^\\circ$ carbocation $\\text{(CH}_3)_2\\overset{+}{\\text{C}}\\text{–CH}_2\\text{CH}_3$.',
      '$\\text{Br}^-$ attacks C-2 to give **2-bromo-2-methylbutane** as major product.',
    ],
    ntaTrap:
      'Applying Markovnikov’s rule blindly without checking rearrangement gives 2-bromo-3-methylbutane (minor product, Option B).',
    shortcut:
      'Whenever you see a $2^\\circ$ carbocation next to a branching $3^\\circ$ carbon during $\\text{HX}$ addition, shift H first!',
    source: 'seed',
  },

  // === ALDEHYDES, KETONES & CARBOXYLIC ACIDS ===
  {
    id: 'chem-ak-1',
    subject: 'Chemistry',
    chapter: 'Aldehydes, Ketones & Carboxylic Acids',
    bloomLevel: 3,
    highWeightage: true,
    question:
      'Which of the following compounds gives a **positive Iodoform test** AND a **negative Tollens’ test**?',
    options: [
      'Acetaldehyde ($\\ce{CH3CHO}$)',
      'Propanal ($\\ce{CH3CH2CHO}$)',
      'Acetophenone ($\\ce{C6H5COCH3}$)',
      'Benzaldehyde ($\\ce{C6H5CHO}$)',
    ],
    correctIndex: 2,
    hint1Concept:
      'Aldehydes & Ketones — Iodoform requires $\\text{CH}_3\\text{CO–}$ (or $\\text{CH}_3\\text{CH(OH)–}$); Tollens’ test is positive for aldehydes (not ketones).',
    hint2Formula:
      'Eliminate all aldehydes that pass Tollens’ test, then check for the $\\text{CH}_3\\text{C=O}$ unit.',
    solutionSteps: [
      'Acetaldehyde passes both Iodoform and Tollens’.',
      'Propanal passes Tollens’, fails Iodoform.',
      'Benzaldehyde passes Tollens’, fails Iodoform.',
      'Acetophenone has $\\text{CH}_3\\text{CO–}$ (**positive** Iodoform) and is a ketone (**negative** Tollens’).',
    ],
    ntaTrap:
      'Students forget that $\\ce{CH3CHO}$ is the **only aldehyde** giving a positive Iodoform test, or confuse aromatic ketones with aromatic aldehydes for Tollens’.',
    shortcut:
      'Positive Iodoform + Negative Tollens’ = **Methyl Ketone** ($\\text{R–CO–CH}_3$).',
    source: 'seed',
  },

  // === BIOMOLECULES ===
  {
    id: 'chem-bio-1',
    subject: 'Chemistry',
    chapter: 'Biomolecules',
    bloomLevel: 3,
    highWeightage: true,
    question:
      'Which of the following disaccharides is a **non-reducing sugar**?',
    options: ['Maltose', 'Lactose', 'Sucrose', 'Cellobiose'],
    correctIndex: 2,
    hint1Concept:
      'Biomolecules — A sugar is non-reducing when **both** anomeric carbons are locked inside the glycosidic linkage.',
    hint2Formula:
      'Sucrose links $\\text{C-1}$ of $\\alpha$-D-glucose with $\\text{C-2}$ of $\\beta$-D-fructose.',
    solutionSteps: [
      'In maltose, lactose, and cellobiose, one hemiacetal (reducing) group remains free.',
      'In **sucrose**, the glycosidic linkage involves both reducing groups ($\\text{C-1}$ of glucose and $\\text{C-2}$ of fructose), so it cannot mutarotate or reduce Tollens’/Fehling’s reagent.',
    ],
    ntaTrap:
      'Thinking all disaccharides are non-reducing, or forgetting that **fructose** (a ketose) IS a reducing sugar in basic medium via enediol rearrangement!',
    shortcut:
      'Only common non-reducing disaccharide in NCERT = **Sucrose** (also shows inversion of cane sugar).',
    source: 'seed',
  },
];
