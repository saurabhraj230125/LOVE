import { Question } from '../types';

export const MATHS_QUESTIONS: Question[] = [
  // === VECTORS & 3D GEOMETRY (10 Decisive Archetypes — LINES ONLY, NO PLANES!) ===
  {
    id: 'math-v3d-1',
    subject: 'Mathematics',
    chapter: 'Vectors & 3D Geometry',
    bloomLevel: 3,
    archetype: 'Shortest Distance Between Skew Lines',
    highWeightage: true,
    question:
      'Find the shortest distance between the skew lines $\\vec{r} = (\\hat{i} + 2\\hat{j} + \\hat{k}) + \\lambda(\\hat{i} - \\hat{j} + \\hat{k})$ and $\\vec{r} = (2\\hat{i} - \\hat{j} - \\hat{k}) + \\mu(2\\hat{i} + \\hat{j} + 2\\hat{k})$.',
    options: [
      '$\\dfrac{3\\sqrt{2}}{2}$',
      '$\\dfrac{2\\sqrt{2}}{3}$',
      '$\\dfrac{9}{\\sqrt{14}}$',
      '$\\dfrac{9}{\\sqrt{2}}$',
    ],
    correctIndex: 0,
    hint1Concept:
      'Vectors & 3D Lines — Compute the projection of $(\\vec{a}_2 - \\vec{a}_1)$ along the common perpendicular $\\vec{b}_1 \\times \\vec{b}_2$.',
    hint2Formula:
      '$d = \\dfrac{|(\\vec{a}_2 - \\vec{a}_1) \\cdot (\\vec{b}_1 \\times \\vec{b}_2)|}{|\\vec{b}_1 \\times \\vec{b}_2|}$.',
    solutionSteps: [
      '$\\vec{a}_2 - \\vec{a}_1 = (2-1)\\hat{i} + (-1-2)\\hat{j} + (-1-1)\\hat{k} = \\hat{i} - 3\\hat{j} - 2\\hat{k}$.',
      '$\\vec{b}_1 \\times \\vec{b}_2 = \\begin{vmatrix} \\hat{i} & \\hat{j} & \\hat{k} \\\\ 1 & -1 & 1 \\\\ 2 & 1 & 2 \\end{vmatrix} = -3\\hat{i} + 0\\hat{j} + 3\\hat{k}$.',
      '$|\\vec{b}_1 \\times \\vec{b}_2| = \\sqrt{9 + 0 + 9} = 3\\sqrt{2}$.',
      'Dot product: $|(1)(-3) + (-3)(0) + (-2)(3)| = |-3 - 6| = 9$.',
      'Shortest distance $d = \\frac{9}{3\\sqrt{2}} = \\frac{3}{\\sqrt{2}} = \\frac{3\\sqrt{2}}{2}$.',
    ],
    ntaTrap:
      'Forgetting to divide by the scalar factor $3$ in $|\\vec{b}_1 \\times \\vec{b}_2| = 3\\sqrt{2}$ gives the trap $9/\\sqrt{2}$!',
    shortcut:
      'Rationalize carefully and check signs in the middle $\\hat{j}$ cofactor of the cross product.',
    source: 'seed',
  },
  {
    id: 'math-v3d-2',
    subject: 'Mathematics',
    chapter: 'Vectors & 3D Geometry',
    bloomLevel: 3,
    archetype: 'Angle Between Vectors (Magnitude)',
    highWeightage: true,
    question:
      'If $\\vec{a}, \\vec{b}, \\vec{c}$ are unit vectors satisfying $\\vec{a} + \\vec{b} + \\vec{c} = \\vec{0}$, what is the value of $\\vec{a}\\cdot\\vec{b} + \\vec{b}\\cdot\\vec{c} + \\vec{c}\\cdot\\vec{a}$?',
    options: ['$-3$', '$-\\dfrac{3}{2}$', '$\\dfrac{3}{2}$', '$0$'],
    correctIndex: 1,
    hint1Concept:
      'Vectors — Square the magnitude of the sum vector directly.',
    hint2Formula:
      '$|\\vec{a} + \\vec{b} + \\vec{c}|^2 = |\\vec{a}|^2 + |\\vec{b}|^2 + |\\vec{c}|^2 + 2(\\vec{a}\\cdot\\vec{b} + \\vec{b}\\cdot\\vec{c} + \\vec{c}\\cdot\\vec{a})$.',
    solutionSteps: [
      'Since $\\vec{a} + \\vec{b} + \\vec{c} = \\vec{0}$, $|\\vec{a} + \\vec{b} + \\vec{c}|^2 = 0$.',
      'Unit vectors give $1 + 1 + 1 + 2(\\sum \\vec{a}\\cdot\\vec{b}) = 0$.',
      'Therefore $\\vec{a}\\cdot\\vec{b} + \\vec{b}\\cdot\\vec{c} + \\vec{c}\\cdot\\vec{a} = -\\frac{3}{2}$.',
    ],
    ntaTrap:
      'Forgetting the factor of $2$ in the cross-terms gives $-3$.',
    shortcut:
      'Equilateral triangle geometry: three unit vectors at $120^\\circ$ apart $\\implies 3 \\cos 120^\\circ = -3/2$.',
    source: 'seed',
  },
  {
    id: 'math-v3d-3',
    subject: 'Mathematics',
    chapter: 'Vectors & 3D Geometry',
    bloomLevel: 4,
    archetype: 'Foot of Perpendicular on 3D Line',
    highWeightage: true,
    question:
      'What is the distance of the point $P(1, 0, 2)$ from the line $\\dfrac{x - 1}{2} = \\dfrac{y - 1}{1} = \\dfrac{z - 1}{2}$?',
    options: ['$\\sqrt{2}$', '$\\dfrac{\\sqrt{17}}{3}$', '$\\dfrac{5}{3}$', '$\\dfrac{\\sqrt{14}}{3}$'],
    correctIndex: 1,
    hint1Concept:
      'Vectors & 3D Lines — Either take a general point $Q(1+2\\lambda, 1+\\lambda, 1+2\\lambda)$ with $\\overrightarrow{PQ} \\perp \\vec{b}$, or use cross-product distance formula.',
    hint2Formula:
      '$d = \\dfrac{|(\\vec{p} - \\vec{a}) \\times \\vec{b}|}{|\\vec{b}|}$.',
    solutionSteps: [
      'Line passes through $A(1,1,1)$ with direction $\\vec{b} = (2,1,2)$, so $|\\vec{b}| = \\sqrt{4+1+4} = 3$.',
      '$\\overrightarrow{AP} = (1-1, 0-1, 2-1) = (0, -1, 1)$.',
      '$\\overrightarrow{AP} \\times \\vec{b} = \\begin{vmatrix} \\hat{i} & \\hat{j} & \\hat{k} \\\\ 0 & -1 & 1 \\\\ 2 & 1 & 2 \\end{vmatrix} = (-2-1)\\hat{i} - (0-2)\\hat{j} + (0+2)\\hat{k} = (-3, 2, 2)$.',
      'Magnitude $|(-3,2,2)| = \\sqrt{9+4+4} = \\sqrt{17}$, so $d = \\frac{\\sqrt{17}}{3}$.',
    ],
    ntaTrap:
      'Watch the $\\hat{j}$ cofactor minus sign! Miscomputing it as $-2$ instead of $+2$ still keeps magnitude $\\sqrt{17}$ here, but destroys the foot coordinates when solving for $\\lambda$.',
    shortcut:
      'Cross-product formula $d = |\\overrightarrow{AP} \\times \\hat{b}|$ skips solving for $\\lambda$ completely.',
    source: 'seed',
  },
  {
    id: 'math-v3d-4',
    subject: 'Mathematics',
    chapter: 'Vectors & 3D Geometry',
    bloomLevel: 3,
    archetype: 'Lagrange Identity',
    highWeightage: true,
    question:
      'If $|\\vec{a}| = 3$, $|\\vec{b}| = 4$, and $|\\vec{a} \\times \\vec{b}| = 6$, what is the value of $(\\vec{a} \\cdot \\vec{b})^2$?',
    options: ['$108$', '$144$', '$36$', '$72$'],
    correctIndex: 0,
    hint1Concept:
      'Vectors — Apply Lagrange’s Identity linking dot product and cross product magnitudes.',
    hint2Formula:
      '$|\\vec{a} \\times \\vec{b}|^2 + (\\vec{a} \\cdot \\vec{b})^2 = |\\vec{a}|^2 |\\vec{b}|^2$.',
    solutionSteps: [
      '$|\\vec{a}|^2 |\\vec{b}|^2 = 3^2 \\times 4^2 = 9 \\times 16 = 144$.',
      '$|\\vec{a} \\times \\vec{b}|^2 = 6^2 = 36$.',
      '$(\\vec{a} \\cdot \\vec{b})^2 = 144 - 36 = 108$.',
    ],
    ntaTrap:
      'Taking square root unnecessarily or forgetting to square $|\\vec{a}|$ and $|\\vec{b}|$.',
    shortcut:
      'Right-triangle trick: $\\sin\\theta = 6/12 = 1/2 \\implies \\cos^2\\theta = 3/4 \\implies (\\vec{a}\\cdot\\vec{b})^2 = 144 \\times \\frac{3}{4} = 108$.',
    source: 'seed',
  },
  {
    id: 'math-v3d-5',
    subject: 'Mathematics',
    chapter: 'Vectors & 3D Geometry',
    bloomLevel: 3,
    archetype: 'Direction Cosines Identity',
    highWeightage: true,
    question:
      'If a line in 3D makes angles $\\alpha, \\beta, \\gamma$ with the positive $x, y, z$ axes respectively, what is the value of $\\cos 2\\alpha + \\cos 2\\beta + \\cos 2\\gamma$?',
    options: ['$1$', '$-1$', '$2$', '$-2$'],
    correctIndex: 1,
    hint1Concept:
      '3D Geometry — Convert $\\cos 2\\theta$ into $\\cos^2\\theta$ and apply $\\sum l^2 = 1$.',
    hint2Formula:
      '$\\cos^2\\alpha + \\cos^2\\beta + \\cos^2\\gamma = 1$, and $\\cos 2\\theta = 2\\cos^2\\theta - 1$.',
    solutionSteps: [
      '$\\sum \\cos 2\\alpha = 2(\\cos^2\\alpha + \\cos^2\\beta + \\cos^2\\gamma) - 3$.',
      'Substitute $\\sum \\cos^2\\alpha = 1$: $2(1) - 3 = -1$.',
    ],
    ntaTrap:
      'Confusing $\\sum \\sin^2\\alpha = 2$, $\\sum \\cos^2\\alpha = 1$, and $\\sum \\cos 2\\alpha = -1$.',
    shortcut:
      'Plug a valid line along the $x$-axis ($\\alpha = 0^\\circ, \\beta = 90^\\circ, \\gamma = 90^\\circ$): $\\cos 0 + \\cos 180 + \\cos 180 = 1 - 1 - 1 = -1$!',
    source: 'seed',
  },
  {
    id: 'math-v3d-6',
    subject: 'Mathematics',
    chapter: 'Vectors & 3D Geometry',
    bloomLevel: 4,
    archetype: 'Distance Between Parallel 3D Lines',
    highWeightage: true,
    question:
      'Find the distance between the parallel lines $\\vec{r} = (\\hat{i} + 2\\hat{j} - 4\\hat{k}) + \\lambda(2\\hat{i} + 3\\hat{j} + 6\\hat{k})$ and $\\vec{r} = (3\\hat{i} + 3\\hat{j} - 5\\hat{k}) + \\mu(2\\hat{i} + 3\\hat{j} + 6\\hat{k})$.',
    options: ['$\\dfrac{\\sqrt{293}}{7}$', '$\\dfrac{\\sqrt{290}}{7}$', '$\\dfrac{17}{7}$', '$\\sqrt{6}$'],
    correctIndex: 0,
    hint1Concept:
      '3D Lines — For **parallel** lines, $\\vec{b}_1 \\times \\vec{b}_2 = \\vec{0}$, so you MUST use the point-to-line distance formula.',
    hint2Formula:
      '$d = \\dfrac{|(\\vec{a}_2 - \\vec{a}_1) \\times \\vec{b}|}{|\\vec{b}|}$.',
    solutionSteps: [
      '$\\vec{a}_2 - \\vec{a}_1 = (2, 1, -1)$ and $\\vec{b} = (2, 3, 6)$, with $|\\vec{b}| = \\sqrt{4+9+36} = 7$.',
      'Cross product: $(2,1,-1) \\times (2,3,6) = (6+3)\\hat{i} - (12+2)\\hat{j} + (6-2)\\hat{k} = (9, -14, 4)$.',
      'Magnitude: $\\sqrt{81 + 196 + 16} = \\sqrt{293}$.',
      'Thus $d = \\frac{\\sqrt{293}}{7}$.',
    ],
    ntaTrap:
      'Applying the skew-line formula gives $0/0$! Also always check if the two direction vectors are scalar multiples before starting.',
    shortcut:
      'Classic NCERT parallel-lines numbers: $(2,3,6)$ has neat magnitude $7$.',
    source: 'seed',
  },
  {
    id: 'math-v3d-7',
    subject: 'Mathematics',
    chapter: 'Vectors & 3D Geometry',
    bloomLevel: 3,
    archetype: 'Projection of Vector',
    highWeightage: true,
    question:
      'If the scalar projection of $\\vec{a} = \\lambda\\hat{i} + \\hat{j} + 4\\hat{k}$ on $\\vec{b} = 2\\hat{i} + 6\\hat{j} + 3\\hat{k}$ is $4$ units, what is the value of $\\lambda$?',
    options: ['$3$', '$5$', '$7$', '$11$'],
    correctIndex: 1,
    hint1Concept:
      'Vectors — Scalar projection of $\\vec{a}$ on $\\vec{b}$ divides the dot product by the magnitude of $\\vec{b}$ (the target vector).',
    hint2Formula:
      '$\\text{Proj}_{\\vec{b}} \\vec{a} = \\dfrac{\\vec{a} \\cdot \\vec{b}}{|\\vec{b}|}$.',
    solutionSteps: [
      '$|\\vec{b}| = \\sqrt{4 + 36 + 9} = \\sqrt{49} = 7$.',
      '$\\vec{a} \\cdot \\vec{b} = 2\\lambda + 6 + 12 = 2\\lambda + 18$.',
      'Set $\\frac{2\\lambda + 18}{7} = 4 \\implies 2\\lambda + 18 = 28 \\implies 2\\lambda = 10 \\implies \\lambda = 5$.',
    ],
    ntaTrap:
      'Dividing by $|\\vec{a}|$ instead of $|\\vec{b}|$! Remember: "projection **on** $\\vec{b}$" means $\\vec{b}$ goes in the denominator.',
    shortcut:
      'Target magnitude is $7$, projection is $4$, so dot product must be $28$. $2\\lambda + 18 = 28 \\implies \\lambda = 5$.',
    source: 'seed',
  },
  {
    id: 'math-v3d-8',
    subject: 'Mathematics',
    chapter: 'Vectors & 3D Geometry',
    bloomLevel: 4,
    archetype: 'Image of Point in 3D Line',
    highWeightage: true,
    question:
      'If $Q(x_1, y_1, z_1)$ is the image of $P(1, 6, 3)$ in the line $\\dfrac{x}{1} = \\dfrac{y - 1}{2} = \\dfrac{z - 2}{3}$, what is $x_1 + y_1 + z_1$?',
    options: ['$10$', '$6$', '$8$', '$12$'],
    correctIndex: 2,
    hint1Concept:
      '3D Lines — First find the foot of the perpendicular $M$ on the line, then use midpoint formula $Q = 2M - P$.',
    hint2Formula:
      'Let $M = (\\lambda, 1+2\\lambda, 2+3\\lambda)$; solve $\\overrightarrow{PM} \\cdot (1, 2, 3) = 0$.',
    solutionSteps: [
      '$\\overrightarrow{PM} = (\\lambda - 1, 2\\lambda - 5, 3\\lambda - 1)$.',
      'Perpendicularity: $1(\\lambda - 1) + 2(2\\lambda - 5) + 3(3\\lambda - 1) = 0$.',
      '$14\\lambda - 14 = 0 \\implies \\lambda = 1$.',
      'Foot $M = (1, 3, 5)$.',
      'Image $Q = 2M - P = (2-1, 6-6, 10-3) = (1, 0, 7)$.',
      'Sum: $1 + 0 + 7 = 8$!',
    ],
    ntaTrap:
      'Returning the sum of the **foot** $M$ ($1+3+5 = 9$) or mis-adding $2M-P$. Always read carefully: **foot** vs **image**!',
    shortcut:
      'Double-check midpoint: $(P + Q)/2 = ((1+1)/2, (6+0)/2, (3+7)/2) = (1,3,5)$, which satisfies the line!',
    source: 'seed',
  },
  {
    id: 'math-v3d-9',
    subject: 'Mathematics',
    chapter: 'Vectors & 3D Geometry',
    bloomLevel: 3,
    archetype: 'Perpendicular Lines Parameter',
    highWeightage: true,
    question:
      'The lines $\\dfrac{x - 1}{-3} = \\dfrac{y - 2}{2k} = \\dfrac{z - 3}{2}$ and $\\dfrac{x - 1}{3k} = \\dfrac{y - 1}{1} = \\dfrac{z - 6}{-5}$ are mutually perpendicular. Find $k$.',
    options: ['$-\\dfrac{10}{7}$', '$\\dfrac{10}{7}$', '$-\\dfrac{7}{10}$', '$\\dfrac{5}{3}$'],
    correctIndex: 0,
    hint1Concept:
      '3D Lines — Two lines are perpendicular when the dot product of their direction ratios is zero.',
    hint2Formula:
      '$a_1 a_2 + b_1 b_2 + c_1 c_2 = 0$.',
    solutionSteps: [
      'Direction ratios: $(-3, 2k, 2)$ and $(3k, 1, -5)$.',
      'Dot product $= (-3)(3k) + (2k)(1) + (2)(-5) = 0$.',
      '$-9k + 2k - 10 = 0 \\implies -7k = 10 \\implies k = -\\frac{10}{7}$.',
    ],
    ntaTrap:
      'Before reading DRs from Cartesian form, always ensure coefficients of $x, y, z$ in the numerators are $+1$!',
    shortcut:
      'Sum terms directly: $-7k - 10 = 0 \\implies k = -10/7$.',
    source: 'seed',
  },
  {
    id: 'math-v3d-10',
    subject: 'Mathematics',
    chapter: 'Vectors & 3D Geometry',
    bloomLevel: 4,
    archetype: 'Area of Triangle via Cross Product',
    highWeightage: true,
    question:
      'What is the area of the triangle with adjacent sides represented by $\\vec{a} = 3\\hat{i} + \\hat{j} + 2\\hat{k}$ and $\\vec{b} = \\hat{i} - \\hat{j} + \\hat{k}$?',
    options: ['$\\sqrt{29}$', '$\\dfrac{\\sqrt{29}}{2}$', '$\\dfrac{\\sqrt{26}}{2}$', '$\\sqrt{26}$'],
    correctIndex: 2,
    hint1Concept:
      'Vectors — Do not forget the $\\frac{1}{2}$ factor for a **triangle** (parallelogram has no $\\frac{1}{2}$).',
    hint2Formula:
      '$\\text{Area} = \\dfrac{1}{2}|\\vec{a} \\times \\vec{b}|$.',
    solutionSteps: [
      '$\\vec{a} \\times \\vec{b} = \\begin{vmatrix} \\hat{i} & \\hat{j} & \\hat{k} \\\\ 3 & 1 & 2 \\\\ 1 & -1 & 1 \\end{vmatrix} = (1+2)\\hat{i} - (3-2)\\hat{j} + (-3-1)\\hat{k} = 3\\hat{i} - \\hat{j} - 4\\hat{k}$.',
      'Magnitude $|3\\hat{i} - \\hat{j} - 4\\hat{k}| = \\sqrt{9 + 1 + 16} = \\sqrt{26}$.',
      'Area $= \\frac{1}{2}\\sqrt{26}$.',
    ],
    ntaTrap:
      'Forgetting the $\\frac{1}{2}$ gives the area of the **parallelogram** ($\\sqrt{26}$).',
    shortcut:
      'Double-check $\\vec{a} \\cdot (\\vec{a} \\times \\vec{b}) = 9 - 1 - 8 = 0$ (orthogonal check!).',
    source: 'seed',
  },

  // === MATRICES & DETERMINANTS ===
  {
    id: 'math-md-1',
    subject: 'Mathematics',
    chapter: 'Matrices & Determinants',
    bloomLevel: 4,
    highWeightage: true,
    question:
      'Let $A$ be a $3 \\times 3$ matrix such that $|A| = 4$. What is the value of $|2\\,\\text{adj}(3A)|$?',
    options: ['$2^3 \\cdot 3^{12} \\cdot 4^2$', '$2 \\cdot 3^6 \\cdot 4^2$', '$2^3 \\cdot 3^6 \\cdot 4^2$', '$2^3 \\cdot 3^{18} \\cdot 4^2$'],
    correctIndex: 2,
    hint1Concept:
      'Matrices & Determinants — Peel off constants and adjoint **one layer at a time** from the outside in using order $n = 3$.',
    hint2Formula:
      '$|kM| = k^n |M|$ and $|\\text{adj}(M)| = |M|^{n-1}$.',
    solutionSteps: [
      'Pull out $2$ from a $3 \\times 3$ matrix: $|2\\,\\text{adj}(3A)| = 2^3 |\\text{adj}(3A)|$.',
      'Apply adjoint rule ($n-1 = 2$): $= 2^3 (|3A|)^2$.',
      'Pull out $3$ from $|3A|$: $|3A| = 3^3 |A| = 3^3 \\cdot 4$.',
      'Square it: $(3^3 \\cdot 4)^2 = 3^6 \\cdot 4^2$! Total $= 2^3 \\cdot 3^6 \\cdot 4^2$.',
    ],
    ntaTrap:
      'Multiplying exponents carelessly ($3^{12}$ instead of $3^6$) is the #1 trap on determinant power questions!',
    shortcut:
      'Work outside-in: $2 \\to 2^3$, $\\text{adj} \\to (\\cdot)^2$, $3 \\to (3^3)^2 = 3^6$, $|A| \\to 4^2$.',
    source: 'seed',
  },
  {
    id: 'math-md-2',
    subject: 'Mathematics',
    chapter: 'Matrices & Determinants',
    bloomLevel: 3,
    highWeightage: true,
    question:
      'If $A$ is a **skew-symmetric** matrix of order $3$, which statement is **ALWAYS** true?',
    options: [
      '$|A| = 1$',
      '$|A| = 0$',
      '$\\text{trace}(A) = 3$',
      '$A^2$ is skew-symmetric',
    ],
    correctIndex: 1,
    hint1Concept:
      'Matrices — Use $A^T = -A$ and take the determinant of both sides for odd order $n = 3$.',
    hint2Formula:
      '$|A| = |A^T| = |-A| = (-1)^n |A|$.',
    solutionSteps: [
      'For skew-symmetric matrix, $A^T = -A$.',
      'Determinant: $|A| = |A^T| = |-A| = (-1)^3 |A| = -|A|$.',
      'Thus $2|A| = 0 \\implies |A| = 0$.',
      '(Also, diagonal entries are all $0$, so trace $= 0$, and $A^2$ is **symmetric**.)',
    ],
    ntaTrap:
      'This holds ONLY for **odd** order ($3 \\times 3, 5 \\times 5$). Even-order skew-symmetric matrices have determinant equal to a **perfect square** (can be nonzero)!',
    shortcut:
      'Odd skew-symmetric $\\implies \\det = 0$ always.',
    source: 'seed',
  },

  // === DEFINITE & INDEFINITE INTEGRATION ===
  {
    id: 'math-int-1',
    subject: 'Mathematics',
    chapter: 'Definite & Indefinite Integration',
    bloomLevel: 3,
    highWeightage: true,
    question:
      'Evaluate $I = \\displaystyle\\int_0^{\\pi/2} \\dfrac{\\sin^{3/2} x}{\\sin^{3/2} x + \\cos^{3/2} x}\\,dx$.',
    options: ['$\\dfrac{\\pi}{2}$', '$\\dfrac{\\pi}{4}$', '$\\dfrac{\\pi}{6}$', '$\\dfrac{\\pi}{8}$'],
    correctIndex: 1,
    hint1Concept:
      'Definite Integration — Apply King’s Property ($x \\to a + b - x$) and add the original and transformed integrals.',
    hint2Formula:
      '$\\displaystyle\\int_a^b \\dfrac{f(x)}{f(x) + f(a+b-x)}\\,dx = \\dfrac{b - a}{2}$.',
    solutionSteps: [
      'Replace $x$ with $\\frac{\\pi}{2} - x$: $\\sin$ swaps with $\\cos$.',
      'Adding $I + I$ yields $2I = \\int_0^{\\pi/2} 1\\,dx = \\frac{\\pi}{2}$.',
      'Hence $I = \\frac{\\pi}{4}$.',
    ],
    ntaTrap:
      'Forgetting to divide by $2$ gives $\\pi/2$. Notice the exponent ($3/2$, $7$, $\\sqrt{2}$) doesn’t change the answer at all!',
    shortcut:
      'Recognize King pattern: answer is literally $(\\text{upper} - \\text{lower}) / 2 = \\pi/4$.',
    source: 'seed',
  },
  {
    id: 'math-int-2',
    subject: 'Mathematics',
    chapter: 'Definite & Indefinite Integration',
    bloomLevel: 4,
    highWeightage: true,
    question:
      'Evaluate $\\displaystyle\\int_{-\\pi/2}^{\\pi/2} (x^3 + x\\cos x + \\tan^5 x + 1)\\,dx$.',
    options: ['$0$', '$\\pi$', '$2\\pi$', '$\\dfrac{\\pi}{2}$'],
    correctIndex: 1,
    hint1Concept:
      'Definite Integration — Split terms over a symmetric interval $[-a, a]$ into **odd** vs **even** functions.',
    hint2Formula:
      '$f(-x) = -f(x) \\implies \\int_{-a}^a f(x)\\,dx = 0$.',
    solutionSteps: [
      '$x^3$ is odd ($0$).',
      '$x \\cos x$ is odd $\\times$ even = **odd** ($0$).',
      '$\\tan^5 x$ is odd ($0$).',
      'Only $1$ survives: $\\int_{-\\pi/2}^{\\pi/2} 1\\,dx = \\frac{\\pi}{2} - (-\\frac{\\pi}{2}) = \\pi$.',
    ],
    ntaTrap:
      'Seeing $\\tan^5 x$ on $[-\\pi/2, \\pi/2]$ scares students, or picking $0$ forgets the constant $+1$ at the end!',
    shortcut:
      'Cross out all odd terms visually; integrate only $1$ over total width $\\pi$.',
    source: 'seed',
  },

  // === DIFFERENTIAL EQUATIONS ===
  {
    id: 'math-de-1',
    subject: 'Mathematics',
    chapter: 'Differential Equations',
    bloomLevel: 3,
    highWeightage: true,
    question:
      'The **integrating factor** (IF) of the linear differential equation $x \\dfrac{dy}{dx} + 2y = x^2$ ($x > 0$) is:',
    options: ['$x$', '$x^2$', '$2x$', '$e^{2x}$'],
    correctIndex: 1,
    hint1Concept:
      'Differential Equations — First divide through by $x$ to convert into standard form $\\dfrac{dy}{dx} + P(x)y = Q(x)$.',
    hint2Formula:
      '$\\text{IF} = e^{\\int P(x)\\,dx}$.',
    solutionSteps: [
      'Divide by $x$: $\\frac{dy}{dx} + \\frac{2}{x}y = x$.',
      'Here $P(x) = \\frac{2}{x}$.',
      '$\\text{IF} = e^{\\int (2/x)\\,dx} = e^{2\\ln x} = e^{\\ln x^2} = x^2$.',
    ],
    ntaTrap:
      'Reading $P(x) = 2$ without dividing by the leading $x$ gives $e^{2x}$ — a classic NTA blunder!',
    shortcut:
      'Always make the coefficient of $\\frac{dy}{dx}$ strictly $1$ before computing IF.',
    source: 'seed',
  },

  // === SEQUENCES & SERIES (NO AGP / Special Sums) ===
  {
    id: 'math-ss-1',
    subject: 'Mathematics',
    chapter: 'Sequences & Series',
    bloomLevel: 3,
    highWeightage: true,
    question:
      'If $x > 0$, what is the **minimum value** of $4x + \\dfrac{9}{x}$?',
    options: ['$6$', '$12$', '$13$', '$18$'],
    correctIndex: 1,
    hint1Concept:
      'Sequences & Series — For positive real numbers, apply the AM–GM inequality.',
    hint2Formula:
      '$\\dfrac{a + b}{2} \\ge \\sqrt{ab}$ for $a, b > 0$.',
    solutionSteps: [
      'Since $x > 0$, both $4x$ and $9/x$ are positive.',
      '$\\frac{4x + 9/x}{2} \\ge \\sqrt{4x \\cdot \\frac{9}{x}} = \\sqrt{36} = 6$.',
      'Hence $4x + \\frac{9}{x} \\ge 12$, attained when $4x = 9/x \\implies x = 3/2$.',
    ],
    ntaTrap:
      'Forgetting to multiply $\\sqrt{36} = 6$ by $2$ gives Option A ($6$)!',
    shortcut:
      'Minimum of $ax + b/x$ ($x > 0$) is $2\\sqrt{ab} = 2\\sqrt{36} = 12$.',
    source: 'seed',
  },

  // === QUADRATIC & COMPLEX NUMBERS ===
  {
    id: 'math-qc-1',
    subject: 'Mathematics',
    chapter: 'Quadratic Equations & Complex Numbers',
    bloomLevel: 3,
    highWeightage: true,
    question:
      'If $\\omega$ is a non-real cube root of unity, what is the value of $(1 - \\omega + \\omega^2)^5 + (1 + \\omega - \\omega^2)^5$?',
    options: ['$0$', '$32$', '$-32$', '$64$'],
    correctIndex: 1,
    hint1Concept:
      'Complex Numbers — Use the fundamental identity $1 + \\omega + \\omega^2 = 0$ to collapse each bracket into a single term.',
    hint2Formula:
      '$1 + \\omega^2 = -\\omega$, $1 + \\omega = -\\omega^2$, and $\\omega^3 = 1$.',
    solutionSteps: [
      'First bracket: $(1 + \\omega^2) - \\omega = -\\omega - \\omega = -2\\omega$.',
      'Second bracket: $(1 + \\omega) - \\omega^2 = -\\omega^2 - \\omega^2 = -2\\omega^2$.',
      'Raise to 5th power: $(-2)^5 \\omega^5 + (-2)^5 \\omega^{10} = -32(\\omega^2 + \\omega)$.',
      'Since $\\omega + \\omega^2 = -1$: $-32(-1) = +32$.',
    ],
    ntaTrap:
      'Sign mistake on $(-2)^5 = -32$ times $(\\omega + \\omega^2) = -1$ gives $-32$ instead of $+32$!',
    shortcut:
      '$(-2)^5 = -32$; $\\omega^2 + \\omega = -1$; negative $\\times$ negative $= +32$.',
    source: 'seed',
  },

  // === PROBABILITY (NO Bernoulli / Binomial) ===
  {
    id: 'math-prob-1',
    subject: 'Mathematics',
    chapter: 'Probability',
    bloomLevel: 4,
    highWeightage: true,
    question:
      'Bag A contains $2$ red and $3$ black balls; Bag B contains $4$ red and $1$ black ball. One bag is chosen at random and a ball drawn is found to be **red**. What is the probability it came from **Bag B**?',
    options: ['$\\dfrac{1}{3}$', '$\\dfrac{2}{3}$', '$\\dfrac{4}{5}$', '$\\dfrac{2}{5}$'],
    correctIndex: 1,
    hint1Concept:
      'Probability — Use **Bayes’ Theorem** (reverse conditional probability).',
    hint2Formula:
      '$P(B \\mid R) = \\dfrac{P(B) P(R \\mid B)}{P(A) P(R \\mid A) + P(B) P(R \\mid B)}$.',
    solutionSteps: [
      '$P(A) = P(B) = \\frac{1}{2}$ (cancels out in numerator and denominator!).',
      '$P(R \\mid A) = \\frac{2}{5}$ and $P(R \\mid B) = \\frac{4}{5}$.',
      '$P(B \\mid R) = \\frac{4/5}{2/5 + 4/5} = \\frac{4}{6} = \\frac{2}{3}$.',
    ],
    ntaTrap:
      'Returning the forward probability $P(R \\mid B) = \\frac{4}{5}$ skips normalizing over both bags.',
    shortcut:
      'Equal bag chances & equal total balls $\\implies$ just take red ratio: $4 / (2 + 4) = 2/3$.',
    source: 'seed',
  },

  // === STATISTICS ===
  {
    id: 'math-stat-1',
    subject: 'Mathematics',
    chapter: 'Statistics',
    bloomLevel: 3,
    highWeightage: true,
    question:
      'The variance of $10$ observations is $4$. If every observation is multiplied by $3$ and then increased by $5$, what is the **new variance**?',
    options: ['$12$', '$36$', '$41$', '$17$'],
    correctIndex: 1,
    hint1Concept:
      'Statistics — Variance is **independent of change of origin** ($+5$) and scales by **$k^2$** under change of scale ($\\times 3$).',
    hint2Formula:
      '$\\text{Var}(aX + b) = a^2\\,\\text{Var}(X)$.',
    solutionSteps: [
      'Adding $5$ shifts all points identically without changing spread ($+0$ effect on variance).',
      'Multiplying by $3$ scales standard deviation by $3$, so variance scales by $3^2 = 9$.',
      'New variance $= 9 \\times 4 = 36$.',
    ],
    ntaTrap:
      'Students either add $+5$ (getting $41$) or multiply by $3$ instead of $3^2$ (getting $12$). Both are classic traps!',
    shortcut:
      'Ignore "$+5$" completely. Multiply old variance by $3^2 = 9$.',
    source: 'seed',
  },

  // === STRAIGHT LINES & CIRCLES ===
  {
    id: 'math-slc-1',
    subject: 'Mathematics',
    chapter: 'Straight Lines & Circles',
    bloomLevel: 4,
    highWeightage: true,
    question:
      'For what value of $\\lambda$ do the circles $x^2 + y^2 + 4x + 6y - 3 = 0$ and $x^2 + y^2 + 2x + 2y + \\lambda = 0$ intersect **orthogonally**?',
    options: ['$-13$', '$13$', '$7$', '$-7$'],
    correctIndex: 1,
    hint1Concept:
      'Circles — Apply the standard orthogonality condition using centers $(-g, -f)$ and constant $c$.',
    hint2Formula:
      '$2(g_1 g_2 + f_1 f_2) = c_1 + c_2$.',
    solutionSteps: [
      'Circle 1: $g_1 = 2,\\ f_1 = 3,\\ c_1 = -3$.',
      'Circle 2: $g_2 = 1,\\ f_2 = 1,\\ c_2 = \\lambda$.',
      'Orthogonality: $2(2 \\cdot 1 + 3 \\cdot 1) = -3 + \\lambda$.',
      '$2(5) = -3 + \\lambda \\implies 10 = -3 + \\lambda \\implies \\lambda = 13$!',
    ],
    ntaTrap:
      'Forgetting the factor of $2$ in $2(g_1 g_2 + f_1 f_2)$ or pulling $g, f$ without dividing coefficients of $x, y$ by $2$.',
    shortcut:
      'Check Pythagoras: $d^2 = (2-1)^2+(3-1)^2 = 5$. $r_1^2 = 16$, $r_2^2 = 2 - \\lambda$. $r_1^2+r_2^2 = d^2 \\implies 18 - \\lambda = 5 \\implies \\lambda = 13$.',
    source: 'seed',
  },
];
