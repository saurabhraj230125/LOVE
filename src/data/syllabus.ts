import { ChapterMeta, Subject } from '../types';

export const EXAM_DATE_ISO = '2027-01-20T09:00:00+05:30';

export const CHAPTER_LIST: ChapterMeta[] = [
  // PHYSICS (High-Weightage Priority Pool)
  {
    name: 'Current Electricity',
    subject: 'Physics',
    highWeightage: true,
    classLevel: 12,
    roiNote: '2-3 Qs every shift: Wheatstone, RC steady-state, bulb power & shunt',
  },
  {
    name: 'Electrostatics & Capacitance',
    subject: 'Physics',
    highWeightage: true,
    classLevel: 12,
    roiNote: '2-3 Qs: Gauss law, dipole torque, dielectric slab insertion',
  },
  {
    name: 'Modern Physics',
    subject: 'Physics',
    highWeightage: true,
    classLevel: 12,
    roiNote: '3 Qs (highest ROI!): Photoelectric, Bohr spectra, mass defect',
  },
  {
    name: 'Ray & Wave Optics',
    subject: 'Physics',
    highWeightage: true,
    classLevel: 12,
    roiNote: '2 Qs: Lens maker, prism minimum deviation, YDSE fringes',
  },
  {
    name: 'KTG & Thermodynamics',
    subject: 'Physics',
    highWeightage: true,
    classLevel: 11,
    roiNote: '2 Qs: PV graphs, degree of freedom, adiabatic slope (NO Carnot)',
  },
  {
    name: 'Magnetic Effects & EMI',
    subject: 'Physics',
    highWeightage: true,
    classLevel: 12,
    roiNote: '2 Qs: Biot-Savart loops, motional EMF, Lenz law, LR circuits',
  },
  {
    name: 'Laws of Motion & Kinematics',
    subject: 'Physics',
    highWeightage: true,
    classLevel: 11,
    roiNote: '2 Qs: Relative motion, projectile, wedge friction, pseudo force',
  },
  {
    name: 'Semiconductors & Logic Gates',
    subject: 'Physics',
    highWeightage: true,
    classLevel: 12,
    roiNote: '1-2 guaranteed Qs: Zener diode, Boolean gates (NO transistors)',
  },
  {
    name: 'Units, Dimensions & Errors',
    subject: 'Physics',
    highWeightage: true,
    classLevel: 11,
    roiNote: '1-2 free Qs: % error propagation, Vernier/screw gauge, dims',
  },
  // Secondary Physics (25% pool)
  {
    name: 'Work, Energy & Rotational Motion',
    subject: 'Physics',
    highWeightage: false,
    classLevel: 11,
    roiNote: 'Rolling friction, angular momentum conservation, MOI shift',
  },
  {
    name: 'Gravitation & SHM',
    subject: 'Physics',
    highWeightage: false,
    classLevel: 11,
    roiNote: 'Escape velocity, Kepler T²∝R³, spring combinations (NO geostationary)',
  },

  // CHEMISTRY (High-Weightage Priority Pool)
  {
    name: 'General Organic Chemistry (GOC)',
    subject: 'Chemistry',
    highWeightage: true,
    classLevel: 11,
    roiNote: '2-3 Qs: Acidity/basicity order, aromaticity, carbocation stability',
  },
  {
    name: 'Coordination Compounds',
    subject: 'Chemistry',
    highWeightage: true,
    classLevel: 12,
    roiNote: '2-3 guaranteed Qs: CFT splitting, hybridisation, spin-only moment',
  },
  {
    name: 'Chemical Bonding',
    subject: 'Chemistry',
    highWeightage: true,
    classLevel: 11,
    roiNote: '2 Qs: VSEPR shapes, MOT bond order, dipole moment traps',
  },
  {
    name: 'd- and f-Block Elements',
    subject: 'Chemistry',
    highWeightage: true,
    classLevel: 12,
    roiNote: '1-2 NCERT Qs: KMnO₄/K₂Cr₂O₇ reactions, lanthanoid contraction',
  },
  {
    name: 'Chemical Thermodynamics',
    subject: 'Chemistry',
    highWeightage: true,
    classLevel: 11,
    roiNote: '1-2 Qs: ΔG = ΔH − TΔS, Hess law, reversible/irreversible work',
  },
  {
    name: 'Chemical Kinetics',
    subject: 'Chemistry',
    highWeightage: true,
    classLevel: 12,
    roiNote: '1-2 Qs: 1st order half-life ratio, Arrhenius slope & Ea',
  },
  {
    name: 'Electrochemistry',
    subject: 'Chemistry',
    highWeightage: true,
    classLevel: 12,
    roiNote: '2 Qs: Nernst equation, Kohlrausch law, Faraday electrolysis',
  },
  {
    name: 'Solutions',
    subject: 'Chemistry',
    highWeightage: true,
    classLevel: 12,
    roiNote: '1-2 Qs: van ’t Hoff factor i, Raoult law, osmotic pressure',
  },
  {
    name: 'Hydrocarbons',
    subject: 'Chemistry',
    highWeightage: true,
    classLevel: 11,
    roiNote: '1-2 Qs: Ozonolysis, syn/anti addition, Markovnikov rearrangement',
  },
  {
    name: 'Aldehydes, Ketones & Carboxylic Acids',
    subject: 'Chemistry',
    highWeightage: true,
    classLevel: 12,
    roiNote: '2 Qs: Aldol, Cannizzaro, Tollens/Fehling, iodoform traps',
  },
  {
    name: 'Biomolecules',
    subject: 'Chemistry',
    highWeightage: true,
    classLevel: 12,
    roiNote: '1 guaranteed NCERT Q: Glucose tests, glycosidic linkage, vitamins',
  },

  // MATHEMATICS (High-Weightage Priority Pool)
  {
    name: 'Vectors & 3D Geometry',
    subject: 'Mathematics',
    highWeightage: true,
    classLevel: 12,
    roiNote: '3 Qs (Lines only — NO Planes!): Shortest distance, image of point',
  },
  {
    name: 'Matrices & Determinants',
    subject: 'Mathematics',
    highWeightage: true,
    classLevel: 12,
    roiNote: '2-3 Qs: Adjoint properties, Cayley-Hamilton, Cramer system',
  },
  {
    name: 'Definite & Indefinite Integration',
    subject: 'Mathematics',
    highWeightage: true,
    classLevel: 12,
    roiNote: '2-3 Qs: King property, Leibniz rule, periodic/even-odd traps',
  },
  {
    name: 'Differential Equations',
    subject: 'Mathematics',
    highWeightage: true,
    classLevel: 12,
    roiNote: '1-2 scoring Qs: Linear DE integrating factor, variable separable',
  },
  {
    name: 'Sequences & Series',
    subject: 'Mathematics',
    highWeightage: true,
    classLevel: 11,
    roiNote: '1-2 Qs: AP/GP properties, AM-GM inequality (NO AGP/special sums)',
  },
  {
    name: 'Quadratic Equations & Complex Numbers',
    subject: 'Mathematics',
    highWeightage: true,
    classLevel: 11,
    roiNote: '2 Qs: Newton sum, cube roots of unity, Argand locus',
  },
  {
    name: 'Probability',
    subject: 'Mathematics',
    highWeightage: true,
    classLevel: 12,
    roiNote: '1-2 Qs: Bayes theorem, conditional prob (NO Bernoulli/Binomial)',
  },
  {
    name: 'Statistics',
    subject: 'Mathematics',
    highWeightage: true,
    classLevel: 11,
    roiNote: '1 guaranteed Q: Mean/variance shift, wrong observation fix',
  },
  {
    name: 'Straight Lines & Circles',
    subject: 'Mathematics',
    highWeightage: true,
    classLevel: 11,
    roiNote: '2 Qs: Foot of perpendicular, family of circles, orthogonal cut',
  },
];

export const HIGH_WEIGHTAGE_CHAPTERS = CHAPTER_LIST.filter((c) => c.highWeightage);

export const CHAPTERS_BY_SUBJECT: Record<Subject, ChapterMeta[]> = {
  Physics: CHAPTER_LIST.filter((c) => c.subject === 'Physics'),
  Chemistry: CHAPTER_LIST.filter((c) => c.subject === 'Chemistry'),
  Mathematics: CHAPTER_LIST.filter((c) => c.subject === 'Mathematics'),
};

export const DELETED_SYLLABUS_BLACKLIST: Record<Subject, string[]> = {
  Physics: [
    'Communication Systems',
    'Transistors (amplifier/switch/BJT)',
    'Potentiometer',
    'Resistor Colour Codes',
    'Carnot Engine',
    'Doppler Effect',
    'Radioactivity decay law (alpha/beta/gamma)',
    'Geostationary Satellites',
    'Reynolds Number',
    "Newton's Law of Cooling",
    'Resolving Power',
    "Earth's Magnetism / Hysteresis",
    'Quality Factor (Q-factor)',
  ],
  Chemistry: [
    'States of Matter (Gases/Liquids)',
    'Solid State',
    'Surface Chemistry',
    'Hydrogen',
    's-Block Elements',
    'Metallurgy (Isolation of Metals)',
    'Polymers',
    'Environmental Chemistry',
    'Chemistry in Everyday Life',
    'Group-wise p-Block compound preparations (borax, diborane, etc.)',
  ],
  Mathematics: [
    'Planes in 3D Geometry',
    'Coplanar Lines',
    'Scalar/Vector Triple Product (STP/VTP)',
    'Mathematical Reasoning',
    'Mathematical Induction',
    "Rolle's / Lagrange's MVT",
    'Bernoulli Trials / Binomial Distribution',
    'Heights & Distances',
    'AGP & Special Series sums (S_n, S_n^2, S_n^3)',
    'Tangent condition y = mx + c for conics',
    'Elementary Row/Col Transformations',
  ],
};

// Lowercase keyword detectors for runtime safety guard on AI outputs
const BLACKLIST_KEYWORDS = [
  'communication system',
  'transistor',
  'common emitter',
  'potentiometer',
  'colour code',
  'color code',
  'carnot',
  'doppler effect',
  'radioactive decay',
  'half-life of uranium',
  'decay constant',
  'geostationary',
  'reynolds number',
  "newton's law of cooling",
  'resolving power',
  'hysteresis',
  'angle of dip',
  'earth magnetism',
  'quality factor',
  'solid state',
  'bragg',
  'unit cell',
  'fcc lattice',
  'surface chemistry',
  'freundlich',
  'adsorption isotherm',
  'metallurgy',
  'froth flotation',
  'blast furnace',
  'ellingham',
  'polymer',
  'nylon-6',
  'bakelite',
  'teflon',
  'environmental chemistry',
  'smog',
  'chemistry in everyday life',
  'analgesic',
  'borax',
  'diborane',
  'plane in 3d',
  'equation of the plane',
  'equation of plane',
  'coplanar lines',
  'scalar triple product',
  'vector triple product',
  'mathematical reasoning',
  'tautology',
  'mathematical induction',
  "rolle's theorem",
  'lagrange mean value',
  'bernoulli trial',
  'binomial distribution',
  'heights and distances',
  'angle of elevation',
  'agp',
  'arithmetico-geometric',
  'elementary row transformation',
];

export function violatesDeletedSyllabus(text: string): string | null {
  const lower = text.toLowerCase();
  for (const kw of BLACKLIST_KEYWORDS) {
    if (lower.includes(kw)) {
      return kw;
    }
  }
  return null;
}

export function getBlacklistPromptBlock(): string {
  return [
    'HARD BLACKLIST — NTA JEE Main 2027 Deleted Syllabus (ZERO TOLERANCE, NEVER include):',
    `- Physics: ${DELETED_SYLLABUS_BLACKLIST.Physics.join('; ')}`,
    `- Chemistry: ${DELETED_SYLLABUS_BLACKLIST.Chemistry.join('; ')}`,
    `- Mathematics: ${DELETED_SYLLABUS_BLACKLIST.Mathematics.join('; ')}`,
  ].join('\n');
}
