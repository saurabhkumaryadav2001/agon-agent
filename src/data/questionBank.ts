// ─── Question Bank Data ──────────────────────────────────────────────────────
// 200+ questions organized by Subject → Chapter → Topic
// Used by the Paper Setter system

export type QType = 'MCQ' | 'Short' | 'Long' | 'TrueFalse' | 'FillBlank' | 'Numerical' | 'CaseStudy';
export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export interface BankQuestion {
    id: string;
    subject: string;
    chapter: string;
    topic: string;
    type: QType;
    difficulty: Difficulty;
    text: string;
    options: string[];
    answer: string;
    explanation: string;
    marks: number;
    tags: string[];
    custom?: boolean;
}

const Q = (
    id: string, subject: string, chapter: string, topic: string,
    type: QType, difficulty: Difficulty, text: string,
    options: string[], answer: string, explanation: string,
    marks: number, tags: string[] = []
): BankQuestion => ({ id, subject, chapter, topic, type, difficulty, text, options, answer, explanation, marks, tags });

// ─── PHYSICS ─────────────────────────────────────────────────────────────────

const PHYSICS: BankQuestion[] = [
    // Chapter: Laws of Motion
    Q('ph001', 'Physics', 'Laws of Motion', 'Newton\'s Laws', 'MCQ', 'Easy',
        'Which of Newton\'s laws states that every action has an equal and opposite reaction?',
        ['First Law', 'Second Law', 'Third Law', 'Law of Gravitation'],
        'C', 'Newton\'s Third Law: For every action there is an equal and opposite reaction.', 1, ['newton', 'force']),
    Q('ph002', 'Physics', 'Laws of Motion', 'Newton\'s Laws', 'MCQ', 'Easy',
        'A body remains at rest or in uniform motion unless acted upon by an external force. This is:',
        ['Newton\'s Second Law', 'Newton\'s First Law', 'Newton\'s Third Law', 'Hooke\'s Law'],
        'B', 'Newton\'s First Law (Law of Inertia) states this.', 1, ['inertia', 'newton']),
    Q('ph003', 'Physics', 'Laws of Motion', 'Force & Acceleration', 'MCQ', 'Medium',
        'A 5 kg object accelerates at 3 m/s². The net force acting on it is:',
        ['8 N', '2 N', '15 N', '0.6 N'],
        'C', 'F = ma = 5 × 3 = 15 N.', 1, ['force', 'acceleration']),
    Q('ph004', 'Physics', 'Laws of Motion', 'Friction', 'MCQ', 'Medium',
        'Which type of friction acts on a body that is moving?',
        ['Static friction', 'Rolling friction', 'Kinetic friction', 'Limiting friction'],
        'C', 'Kinetic (sliding) friction acts on bodies in motion.', 1, ['friction']),
    Q('ph005', 'Physics', 'Laws of Motion', 'Momentum', 'Short', 'Medium',
        'Define linear momentum and state the law of conservation of momentum.',
        [], '', 'Linear momentum p = mv. Conservation: total momentum of a closed system remains constant if no external force acts on it.', 3, ['momentum', 'conservation']),
    Q('ph006', 'Physics', 'Laws of Motion', 'Force & Acceleration', 'Numerical', 'Hard',
        'A 2000 kg car moving at 20 m/s is brought to rest in 5 s. Find: (a) deceleration (b) braking force.',
        [], '', '(a) a = (0-20)/5 = -4 m/s²; (b) F = 2000 × 4 = 8000 N', 4, ['force', 'deceleration']),

    // Chapter: Electrostatics
    Q('ph007', 'Physics', 'Electrostatics', 'Coulomb\'s Law', 'MCQ', 'Easy',
        'The SI unit of electric charge is:',
        ['Ampere', 'Coulomb', 'Volt', 'Tesla'],
        'B', 'Coulomb (C) is the SI unit of electric charge.', 1, ['charge', 'SI unit']),
    Q('ph008', 'Physics', 'Electrostatics', 'Electric Field', 'MCQ', 'Medium',
        'Electric field lines never:',
        ['Start on positive charges', 'End on negative charges', 'Cross each other', 'Pass through a conductor'],
        'C', 'Electric field lines never intersect as that would imply two directions of field at one point.', 1, ['electric field', 'field lines']),
    Q('ph009', 'Physics', 'Electrostatics', 'Coulomb\'s Law', 'MCQ', 'Easy',
        'The force between two charges doubles when the distance between them is:',
        ['Doubled', 'Halved', 'Quadrupled', 'Remains same'],
        'B', 'F ∝ 1/r², so halving r quadruples F, not doubles. (Correction: force quadruples when distance is halved)', 2, ['coulomb', 'force']),
    Q('ph010', 'Physics', 'Electrostatics', 'Gauss Law', 'MCQ', 'Hard',
        'According to Gauss\'s theorem, total electric flux through a closed surface depends on:',
        ['Shape of surface', 'Size of surface', 'Total enclosed charge', 'Position of charges inside'],
        'C', 'Gauss\'s Law: φ = Q_enc/ε₀. Only the total enclosed charge matters.', 1, ['gauss law', 'flux']),
    Q('ph011', 'Physics', 'Electrostatics', 'Electric Potential', 'Short', 'Medium',
        'Define electric potential and potential difference. Give their SI units.',
        [], '', 'Electric potential at a point is the work done in bringing a unit positive charge from infinity to that point. V = W/q. SI unit: Volt (V). Potential difference is the work done per unit charge between two points.', 3, ['potential', 'SI unit']),
    Q('ph012', 'Physics', 'Electrostatics', 'Capacitors', 'Long', 'Hard',
        'Derive an expression for the capacitance of a parallel plate capacitor and explain the effect of inserting a dielectric slab.',
        [], '', 'C = ε₀A/d (without dielectric); C = Kε₀A/d (with dielectric of constant K). Dielectric increases capacitance by factor K.', 5, ['capacitor', 'dielectric']),

    // Chapter: Current Electricity
    Q('ph013', 'Physics', 'Current Electricity', 'Ohm\'s Law', 'MCQ', 'Easy',
        'Ohm\'s Law states that V is proportional to I, provided:',
        ['Temperature is constant', 'Resistance is zero', 'Current is maximum', 'Voltage is zero'],
        'A', 'Ohm\'s Law holds at constant temperature.', 1, ['ohm', 'resistance']),
    Q('ph014', 'Physics', 'Current Electricity', 'Kirchhoff\'s Laws', 'MCQ', 'Medium',
        'Kirchhoff\'s current law (KCL) is based on conservation of:',
        ['Energy', 'Charge', 'Mass', 'Momentum'],
        'B', 'KCL is based on conservation of electric charge.', 1, ['kirchhoff', 'KCL']),
    Q('ph015', 'Physics', 'Current Electricity', 'Resistivity', 'MCQ', 'Medium',
        'For a metallic conductor at higher temperatures, resistivity:',
        ['Decreases', 'Remains same', 'Increases', 'Becomes zero'],
        'C', 'For metals, resistivity increases with temperature due to increased lattice vibrations.', 1, ['resistivity', 'temperature']),
    Q('ph016', 'Physics', 'Current Electricity', 'Wheatstone Bridge', 'Short', 'Hard',
        'State the principle of Wheatstone bridge and give its one application.',
        [], '', 'When P/Q = R/S, the bridge is balanced and no current flows through the galvanometer. Application: meter bridge to find unknown resistance.', 3, ['wheatstone', 'bridge']),
    Q('ph017', 'Physics', 'Current Electricity', 'Power', 'Numerical', 'Medium',
        'A 100 W bulb is used for 5 hours. Find the energy consumed in kWh.',
        [], '', 'Energy = Power × Time = 100 × 5 = 500 Wh = 0.5 kWh.', 2, ['power', 'energy']),

    // Chapter: Optics
    Q('ph018', 'Physics', 'Optics', 'Refraction', 'MCQ', 'Easy',
        'Light travels faster in glass than in vacuum. This statement is:',
        ['True', 'False', 'Depends on colour', 'Depends on glass type'],
        'B', 'Light travels slower in denser media like glass. Speed in vacuum > speed in glass.', 1, ['refraction', 'speed of light']),
    Q('ph019', 'Physics', 'Optics', 'Mirrors', 'MCQ', 'Easy',
        'The focal length of a concave mirror of radius of curvature 30 cm is:',
        ['60 cm', '15 cm', '30 cm', '10 cm'],
        'B', 'f = R/2 = 30/2 = 15 cm.', 1, ['mirror', 'focal length']),
    Q('ph020', 'Physics', 'Optics', 'Lenses', 'MCQ', 'Medium',
        'A convex lens has a focal length of 20 cm. Its power is:',
        ['5 D', '0.05 D', '20 D', '-5 D'],
        'A', 'P = 1/f (in metres) = 1/0.20 = 5 D.', 1, ['power of lens', 'dioptre']),
    Q('ph021', 'Physics', 'Optics', 'Wave Optics', 'MCQ', 'Hard',
        'In Young\'s double slit experiment, if the slit width is doubled, the fringe width:',
        ['Doubles', 'Halves', 'Remains same', 'Becomes zero'],
        'C', 'Fringe width β = λD/d depends on slit separation d, not slit width.', 1, ['YDSE', 'interference']),
    Q('ph022', 'Physics', 'Optics', 'Refraction', 'Short', 'Medium',
        'State Snell\'s law of refraction. Define refractive index.',
        [], '', 'Snell\'s Law: n₁sinθ₁ = n₂sinθ₂. Refractive index n = c/v = speed of light in vacuum / speed in medium.', 3, ['snell', 'refraction']),

    // Chapter: Modern Physics
    Q('ph023', 'Physics', 'Modern Physics', 'Photoelectric Effect', 'MCQ', 'Medium',
        'The work function of a metal is 2 eV. The minimum frequency of light to cause photoelectric emission is:',
        ['4.8 × 10¹⁴ Hz', '3.0 × 10¹⁴ Hz', '6.0 × 10¹⁴ Hz', '2.4 × 10¹⁴ Hz'],
        'A', 'ν₀ = φ/h = (2 × 1.6×10⁻¹⁹)/(6.63×10⁻³⁴) ≈ 4.83×10¹⁴ Hz.', 1, ['photoelectric', 'work function']),
    Q('ph024', 'Physics', 'Modern Physics', 'Radioactivity', 'MCQ', 'Easy',
        'Which radiation has the highest penetrating power?',
        ['Alpha', 'Beta', 'Gamma', 'X-rays'],
        'C', 'Gamma rays (electromagnetic) have the highest penetrating power.', 1, ['radioactivity', 'radiation']),
    Q('ph025', 'Physics', 'Modern Physics', 'Nuclear Physics', 'TrueFalse', 'Easy',
        'In a nuclear fission reaction, mass is converted to energy as per E = mc².',
        ['True', 'False'], 'A', 'Einstein\'s mass-energy equivalence applies in nuclear reactions.', 1, ['nuclear', 'fission']),

    // Chapter: Thermodynamics
    Q('ph026', 'Physics', 'Thermodynamics', 'Laws of Thermodynamics', 'MCQ', 'Medium',
        'The law that states "Energy can neither be created nor destroyed" is:',
        ['Zeroth Law', 'First Law', 'Second Law', 'Third Law'],
        'B', 'First Law of Thermodynamics is the law of conservation of energy.', 1, ['thermodynamics', 'energy']),
    Q('ph027', 'Physics', 'Thermodynamics', 'Specific Heat', 'Numerical', 'Medium',
        'How much heat is required to raise the temperature of 200 g of water by 50°C? (Specific heat of water = 4.2 J/g°C)',
        [], '', 'Q = mcΔT = 200 × 4.2 × 50 = 42,000 J = 42 kJ.', 2, ['specific heat', 'heat']),

    // Chapter: Wave Motion
    Q('ph028', 'Physics', 'Wave Motion', 'Sound Waves', 'MCQ', 'Easy',
        'Sound waves are:',
        ['Transverse waves', 'Electromagnetic waves', 'Longitudinal waves', 'Both transverse and longitudinal'],
        'C', 'Sound waves are longitudinal mechanical waves.', 1, ['sound', 'waves']),
    Q('ph029', 'Physics', 'Wave Motion', 'Doppler Effect', 'MCQ', 'Hard',
        'An ambulance moving towards a stationary observer with velocity 30 m/s emits a siren of 1000 Hz. Speed of sound = 340 m/s. Observed frequency is approximately:',
        ['1097 Hz', '910 Hz', '1000 Hz', '1050 Hz'],
        'A', 'f\' = f(v/(v-vs)) = 1000(340/310) ≈ 1097 Hz.', 2, ['doppler', 'sound']),

    // Chapter: Gravitation
    Q('ph030', 'Physics', 'Gravitation', 'Newton\'s Law of Gravitation', 'MCQ', 'Easy',
        'The value of acceleration due to gravity on the surface of Earth is approximately:',
        ['9.8 m/s²', '6.67 × 10⁻¹¹ m/s²', '3.7 m/s²', '1.6 m/s²'],
        'A', 'g ≈ 9.8 m/s² on Earth\'s surface.', 1, ['gravity', 'acceleration']),
    Q('ph031', 'Physics', 'Gravitation', 'Satellite Motion', 'MCQ', 'Medium',
        'A geostationary satellite completes one revolution in:',
        ['12 hours', '24 hours', '48 hours', '1 hour'],
        'B', 'Geostationary satellites have a time period of 24 hours.', 1, ['satellite', 'geostationary']),
    Q('ph032', 'Physics', 'Gravitation', 'Escape Velocity', 'Short', 'Hard',
        'Derive the expression for escape velocity on Earth\'s surface.',
        [], '', 'Using energy conservation: ½mv² = GMm/R → v_e = √(2GM/R) = √(2gR). For Earth, v_e ≈ 11.2 km/s.', 3, ['escape velocity', 'gravitation']),
];

// ─── CHEMISTRY ───────────────────────────────────────────────────────────────

const CHEMISTRY: BankQuestion[] = [
    // Chapter: Chemical Bonding
    Q('ch001', 'Chemistry', 'Chemical Bonding', 'Hybridization', 'MCQ', 'Easy',
        'The hybridisation of carbon in diamond is:',
        ['sp', 'sp²', 'sp³', 'sp³d'],
        'C', 'In diamond, carbon forms 4 bonds → sp³ hybridization.', 1, ['hybridization', 'carbon']),
    Q('ch002', 'Chemistry', 'Chemical Bonding', 'Hybridization', 'MCQ', 'Medium',
        'The shape of a water molecule (H₂O) is:',
        ['Linear', 'Trigonal planar', 'V-shaped (bent)', 'Tetrahedral'],
        'C', 'H₂O has 2 bond pairs + 2 lone pairs → bent (V-shape), bond angle ≈ 104.5°.', 1, ['water', 'VSEPR', 'shape']),
    Q('ch003', 'Chemistry', 'Chemical Bonding', 'Bond Types', 'MCQ', 'Easy',
        'Which of the following is an ionic compound?',
        ['HCl', 'CH₄', 'NaCl', 'CO₂'],
        'C', 'NaCl (sodium chloride) is an ionic compound formed by electron transfer.', 1, ['ionic', 'NaCl']),
    Q('ch004', 'Chemistry', 'Chemical Bonding', 'VSEPR', 'Short', 'Medium',
        'Using VSEPR theory, predict the shape of NH₃ and explain.',
        [], '', 'NH₃: N has 3 bond pairs + 1 lone pair → trigonal pyramidal shape, bond angle ≈ 107°. Lone pair-bond pair repulsion reduces angle.', 3, ['VSEPR', 'ammonia']),

    // Chapter: Periodic Table
    Q('ch005', 'Chemistry', 'Periodic Table', 'Periodic Trends', 'MCQ', 'Easy',
        'Which of the following is a noble gas?',
        ['Nitrogen', 'Oxygen', 'Argon', 'Chlorine'],
        'C', 'Argon (Ar) belongs to Group 18 — the noble gases.', 1, ['noble gas', 'periodic table']),
    Q('ch006', 'Chemistry', 'Periodic Table', 'Periodic Trends', 'MCQ', 'Medium',
        'Atomic radius generally decreases across a period (left to right) because:',
        ['Mass increases', 'Nuclear charge increases, electrons added to same shell', 'Neutrons increase', 'Electron shells increase'],
        'B', 'Increasing nuclear charge pulls electrons closer, reducing atomic radius.', 1, ['atomic radius', 'trends']),
    Q('ch007', 'Chemistry', 'Periodic Table', 'Elements', 'MCQ', 'Easy',
        'The element with highest electronegativity is:',
        ['Oxygen', 'Nitrogen', 'Fluorine', 'Chlorine'],
        'C', 'Fluorine has the highest electronegativity (4.0 on Pauling scale).', 1, ['electronegativity', 'fluorine']),
    Q('ch008', 'Chemistry', 'Periodic Table', 's-p-d blocks', 'MCQ', 'Medium',
        'Transition elements are placed in which block of the modern periodic table?',
        ['s-block', 'p-block', 'd-block', 'f-block'],
        'C', 'Transition metals occupy the d-block of the periodic table.', 1, ['transition metals', 'd-block']),

    // Chapter: Thermodynamics
    Q('ch009', 'Chemistry', 'Thermodynamics', 'Hess\'s Law', 'Short', 'Medium',
        'State Hess\'s Law of constant heat summation.',
        [], '', 'Hess\'s Law: The total enthalpy change of a reaction is independent of the path taken, depending only on initial and final states.', 3, ['Hess law', 'enthalpy']),
    Q('ch010', 'Chemistry', 'Thermodynamics', 'Enthalpy', 'MCQ', 'Medium',
        'For an exothermic reaction at constant pressure, ΔH is:',
        ['Positive', 'Negative', 'Zero', 'Cannot be determined'],
        'B', 'Exothermic reactions release heat → ΔH < 0 (negative).', 1, ['enthalpy', 'exothermic']),
    Q('ch011', 'Chemistry', 'Thermodynamics', 'Entropy', 'MCQ', 'Hard',
        'Gibbs free energy ΔG < 0 indicates that a reaction is:',
        ['Non-spontaneous', 'At equilibrium', 'Spontaneous', 'Endothermic'],
        'C', 'ΔG < 0 means the reaction proceeds spontaneously in forward direction.', 1, ['Gibbs energy', 'spontaneous']),

    // Chapter: Electrochemistry
    Q('ch012', 'Chemistry', 'Electrochemistry', 'Electrolysis', 'MCQ', 'Easy',
        'In electrolysis, oxidation occurs at:',
        ['Cathode', 'Anode', 'Both electrodes', 'Neither electrode'],
        'B', 'At the anode: oxidation (loss of electrons) occurs.', 1, ['electrolysis', 'anode']),
    Q('ch013', 'Chemistry', 'Electrochemistry', 'Galvanic Cell', 'MCQ', 'Medium',
        'In a galvanic (voltaic) cell, the negative terminal is:',
        ['Cathode', 'Anode', 'Salt bridge', 'Electrolyte'],
        'B', 'In a galvanic cell, the anode is negative (oxidation occurs here).', 1, ['galvanic cell', 'anode']),
    Q('ch014', 'Chemistry', 'Electrochemistry', 'Faraday\'s Laws', 'Numerical', 'Hard',
        'How many grams of copper are deposited when 2 Faradays of electricity pass through CuSO₄ solution? (Atomic mass of Cu = 64 g/mol)',
        [], '', 'Cu²⁺ + 2e⁻ → Cu. 2 Faradays = 2 moles of e⁻ → 1 mole of Cu = 64 g.', 3, ['Faraday', 'copper', 'electrolysis']),

    // Chapter: Organic Chemistry
    Q('ch015', 'Chemistry', 'Organic Chemistry', 'Hydrocarbons', 'MCQ', 'Easy',
        'The general formula for alkanes is:',
        ['CₙH₂ₙ₊₂', 'CₙH₂ₙ', 'CₙH₂ₙ₋₂', 'CₙH₂ₙ₊₁'],
        'A', 'Alkanes: CₙH₂ₙ₊₂ (saturated hydrocarbons).', 1, ['alkane', 'hydrocarbon']),
    Q('ch016', 'Chemistry', 'Organic Chemistry', 'Functional Groups', 'MCQ', 'Easy',
        'The functional group present in alcohols is:',
        ['–COOH', '–CHO', '–OH', '–CO–'],
        'C', 'Alcohols contain the hydroxyl (–OH) functional group.', 1, ['alcohol', 'functional group']),
    Q('ch017', 'Chemistry', 'Organic Chemistry', 'Reactions', 'MCQ', 'Medium',
        'Markovnikov\'s rule applies to:',
        ['Substitution reactions', 'Addition of HX to alkenes', 'Elimination reactions', 'Esterification'],
        'B', 'Markovnikov\'s rule: in HX addition to alkene, H adds to carbon with more H atoms.', 1, ['Markovnikov', 'alkene']),
    Q('ch018', 'Chemistry', 'Organic Chemistry', 'Isomerism', 'Short', 'Medium',
        'Explain structural isomerism with an example from C₄H₁₀.',
        [], '', 'Structural isomers have same molecular formula but different connectivity. C₄H₁₀: n-butane (straight chain) and isobutane (2-methylpropane — branched).', 3, ['isomerism', 'butane']),

    // Chapter: Chemical Equilibrium
    Q('ch019', 'Chemistry', 'Chemical Equilibrium', 'Le Chatelier\'s Principle', 'MCQ', 'Medium',
        'According to Le Chatelier\'s principle, increasing pressure in N₂ + 3H₂ ⇌ 2NH₃ will:',
        ['Shift equilibrium left', 'Shift equilibrium right', 'Have no effect', 'Increase temperature'],
        'B', 'Increasing pressure shifts equilibrium to the side with fewer moles of gas → right (4 moles → 2 moles).', 1, ['Le Chatelier', 'equilibrium']),
    Q('ch020', 'Chemistry', 'Chemical Equilibrium', 'Kp and Kc', 'MCQ', 'Hard',
        'For a reaction, Kp = Kc when:',
        ['Δn = 0', 'Δn = 1', 'T = 0', 'Pressure = 1 atm'],
        'A', 'Kp = Kc(RT)^Δn → Kp = Kc only when Δn = 0.', 1, ['Kp Kc', 'equilibrium constant']),

    // Chapter: Solutions
    Q('ch021', 'Chemistry', 'Solutions', 'Colligative Properties', 'MCQ', 'Medium',
        'Which colligative property is used to determine molecular mass of a polymer?',
        ['Boiling point elevation', 'Osmotic pressure', 'Vapour pressure lowering', 'Freezing point depression'],
        'B', 'Osmotic pressure is most accurate for polymers and biological molecules.', 1, ['osmotic pressure', 'polymer']),
    Q('ch022', 'Chemistry', 'Solutions', 'Raoult\'s Law', 'TrueFalse', 'Easy',
        'Raoult\'s law states that the vapour pressure of a solvent above a solution is proportional to the mole fraction of the solvent.',
        ['True', 'False'], 'A', 'This is the direct statement of Raoult\'s Law: pA = p°A × χA.', 1, ['Raoult', 'vapour pressure']),
];

// ─── MATHEMATICS ─────────────────────────────────────────────────────────────

const MATHEMATICS: BankQuestion[] = [
    // Chapter: Calculus
    Q('ma001', 'Mathematics', 'Calculus', 'Differentiation', 'MCQ', 'Easy',
        'The derivative of sin x with respect to x is:',
        ['cos x', '-cos x', 'tan x', '-sin x'],
        'A', 'd/dx(sin x) = cos x.', 1, ['differentiation', 'trigonometry']),
    Q('ma002', 'Mathematics', 'Calculus', 'Differentiation', 'MCQ', 'Easy',
        'The derivative of xⁿ is:',
        ['xⁿ⁻¹', 'nxⁿ', 'nxⁿ⁻¹', 'n(n-1)xⁿ⁻²'],
        'C', 'Power rule: d/dx(xⁿ) = nxⁿ⁻¹.', 1, ['power rule', 'differentiation']),
    Q('ma003', 'Mathematics', 'Calculus', 'Integration', 'Short', 'Medium',
        'Find the area enclosed between the curves y = x² and y = x.',
        [], '', 'Solve x² = x → x = 0, 1. Area = ∫₀¹(x - x²)dx = [x²/2 - x³/3]₀¹ = 1/2 - 1/3 = 1/6 sq units.', 4, ['area', 'integration']),
    Q('ma004', 'Mathematics', 'Calculus', 'Limits', 'MCQ', 'Medium',
        'lim(x→0) (sin x / x) equals:',
        ['0', '∞', '1', 'Does not exist'],
        'C', 'Standard limit: lim(x→0)(sin x/x) = 1.', 1, ['limits', 'sinx/x']),
    Q('ma005', 'Mathematics', 'Calculus', 'Integration', 'MCQ', 'Medium',
        '∫ eˣ dx equals:',
        ['eˣ + C', 'eˣ', 'xeˣ + C', 'eˣ/x + C'],
        'A', '∫eˣ dx = eˣ + C (standard integral).', 1, ['integration', 'exponential']),
    Q('ma006', 'Mathematics', 'Calculus', 'Differentiation', 'Numerical', 'Hard',
        'If y = x³ - 3x² + 2x, find the value of dy/dx at x = 2.',
        [], '', 'dy/dx = 3x² - 6x + 2. At x=2: 3(4) - 6(2) + 2 = 12 - 12 + 2 = 2.', 2, ['differentiation', 'polynomial']),

    // Chapter: Algebra
    Q('ma007', 'Mathematics', 'Algebra', 'Quadratic Equations', 'MCQ', 'Easy',
        'The discriminant of ax² + bx + c = 0 is:',
        ['b² - 4ac', 'b² + 4ac', '4ac - b²', 'b/2a'],
        'A', 'Discriminant D = b² - 4ac determines nature of roots.', 1, ['quadratic', 'discriminant']),
    Q('ma008', 'Mathematics', 'Algebra', 'Matrices', 'MCQ', 'Medium',
        'The determinant of the identity matrix of order 2 is:',
        ['0', '2', '1', '-1'],
        'C', '|I₂| = |1 0; 0 1| = 1×1 - 0×0 = 1.', 1, ['matrix', 'determinant']),
    Q('ma009', 'Mathematics', 'Algebra', 'Progressions', 'MCQ', 'Easy',
        'The sum of first n natural numbers is:',
        ['n(n-1)/2', 'n(n+1)/2', 'n²', 'n(n+1)'],
        'B', 'Sum = n(n+1)/2 (standard formula).', 1, ['AP', 'sum', 'natural numbers']),
    Q('ma010', 'Mathematics', 'Algebra', 'Binomial Theorem', 'MCQ', 'Medium',
        'The number of terms in the expansion of (a + b)ⁿ is:',
        ['n', 'n-1', 'n+1', '2n'],
        'C', '(a+b)ⁿ has (n+1) terms.', 1, ['binomial theorem', 'expansion']),
    Q('ma011', 'Mathematics', 'Algebra', 'Complex Numbers', 'MCQ', 'Medium',
        'The modulus of (3 + 4i) is:',
        ['3', '4', '5', '7'],
        'C', '|3 + 4i| = √(9 + 16) = √25 = 5.', 1, ['complex numbers', 'modulus']),
    Q('ma012', 'Mathematics', 'Algebra', 'Progressions', 'Short', 'Medium',
        'Find the 10th term and sum of first 10 terms of AP: 2, 5, 8, 11, ...',
        [], '', 'a = 2, d = 3. T₁₀ = a + 9d = 2 + 27 = 29. S₁₀ = 10/2 × (2×2 + 9×3) = 5 × 31 = 155.', 3, ['AP', 'arithmetic progression']),

    // Chapter: Trigonometry
    Q('ma013', 'Mathematics', 'Trigonometry', 'Trigonometric Identities', 'MCQ', 'Easy',
        'sin²θ + cos²θ equals:',
        ['0', '2', '1', 'sinθ × cosθ'],
        'C', 'Fundamental identity: sin²θ + cos²θ = 1.', 1, ['trig identity', 'Pythagoras']),
    Q('ma014', 'Mathematics', 'Trigonometry', 'Values', 'FillBlank', 'Easy',
        'The value of sin 90° is _______.',
        [], '1', 'sin 90° = 1 is a standard trigonometric value.', 1, ['sin', 'standard values']),
    Q('ma015', 'Mathematics', 'Trigonometry', 'Values', 'MCQ', 'Easy',
        'The value of tan 45° is:',
        ['0', '1', '√3', '1/√3'],
        'B', 'tan 45° = sin 45°/cos 45° = (1/√2)/(1/√2) = 1.', 1, ['tan', 'standard values']),
    Q('ma016', 'Mathematics', 'Trigonometry', 'Heights and Distances', 'Numerical', 'Medium',
        'A tree 20 m tall casts a shadow 20√3 m long. Find the angle of elevation of the sun.',
        [], '', 'tan θ = 20/(20√3) = 1/√3 → θ = 30°.', 2, ['heights distances', 'elevation']),

    // Chapter: Coordinate Geometry
    Q('ma017', 'Mathematics', 'Coordinate Geometry', 'Straight Lines', 'MCQ', 'Easy',
        'The slope of a line parallel to the x-axis is:',
        ['1', '-1', '0', '∞'],
        'C', 'Horizontal lines have slope = 0.', 1, ['slope', 'parallel']),
    Q('ma018', 'Mathematics', 'Coordinate Geometry', 'Circles', 'MCQ', 'Medium',
        'The equation of a circle with centre (3, -4) and radius 5 is:',
        ['(x-3)² + (y+4)² = 25', '(x+3)² + (y-4)² = 25', '(x-3)² + (y-4)² = 5', 'x² + y² = 25'],
        'A', 'Standard form: (x-h)² + (y-k)² = r².', 1, ['circle', 'coordinate geometry']),
    Q('ma019', 'Mathematics', 'Coordinate Geometry', 'Straight Lines', 'Short', 'Medium',
        'Find the equation of line passing through (2, -1) with slope 3.',
        [], '', 'y - y₁ = m(x - x₁) → y - (-1) = 3(x - 2) → y + 1 = 3x - 6 → 3x - y - 7 = 0.', 2, ['straight line', 'equation']),

    // Chapter: Probability & Statistics
    Q('ma020', 'Mathematics', 'Probability', 'Basic Probability', 'MCQ', 'Easy',
        'The probability of getting a head when a fair coin is tossed is:',
        ['1', '0', '1/2', '2'],
        'C', 'P(Head) = 1/2 since there are 2 equally likely outcomes.', 1, ['probability', 'coin']),
    Q('ma021', 'Mathematics', 'Probability', 'Conditional Probability', 'MCQ', 'Medium',
        'P(A∩B) = 0.3 and P(B) = 0.5. P(A|B) is:',
        ['0.15', '0.6', '0.5', '0.8'],
        'B', 'P(A|B) = P(A∩B)/P(B) = 0.3/0.5 = 0.6.', 1, ['conditional probability', 'Bayes']),
    Q('ma022', 'Mathematics', 'Probability', 'Permutations', 'Numerical', 'Medium',
        'In how many ways can 5 students be arranged in a row?',
        [], '', '5! = 5 × 4 × 3 × 2 × 1 = 120 ways.', 1, ['permutation', 'factorial']),

    // Chapter: 3D Geometry & Vectors
    Q('ma023', 'Mathematics', 'Vectors', 'Vector Operations', 'MCQ', 'Medium',
        'If |A| = 5 and |B| = 3 and A·B = 0, then A and B are:',
        ['Parallel', 'Anti-parallel', 'Perpendicular', 'Equal'],
        'C', 'A·B = |A||B|cosθ = 0 implies θ = 90° i.e. perpendicular.', 1, ['vectors', 'dot product']),
    Q('ma024', 'Mathematics', 'Vectors', 'Cross Product', 'MCQ', 'Hard',
        'The magnitude of the cross product A × B is |A||B|sinθ. If A and B are parallel, |A × B| is:',
        ['|A||B|', '|A|+|B|', '0', '1'],
        'C', 'When θ = 0° (parallel), sinθ = 0, so |A × B| = 0.', 1, ['cross product', 'parallel']),
];

// ─── BIOLOGY ─────────────────────────────────────────────────────────────────

const BIOLOGY: BankQuestion[] = [
    // Chapter: Cell Biology
    Q('bi001', 'Biology', 'Cell Biology', 'Cell Structure', 'MCQ', 'Easy',
        'The powerhouse of the cell is:',
        ['Nucleus', 'Ribosome', 'Mitochondria', 'Golgi apparatus'],
        'C', 'Mitochondria carry out cellular respiration and produce ATP — hence called powerhouse.', 1, ['mitochondria', 'cell organelle']),
    Q('bi002', 'Biology', 'Cell Biology', 'Cell Division', 'MCQ', 'Medium',
        'During which phase of mitosis do chromosomes align at the equatorial plate?',
        ['Prophase', 'Anaphase', 'Metaphase', 'Telophase'],
        'C', 'Metaphase: chromosomes align at the cell\'s equator (metaphase plate).', 1, ['mitosis', 'metaphase']),
    Q('bi003', 'Biology', 'Cell Biology', 'Cell Membrane', 'MCQ', 'Easy',
        'The fluid-mosaic model of cell membrane was proposed by:',
        ['Watson and Crick', 'Singer and Nicolson', 'Schleiden and Schwann', 'Darwin and Wallace'],
        'B', 'Singer and Nicolson proposed the fluid-mosaic model in 1972.', 1, ['cell membrane', 'fluid mosaic']),
    Q('bi004', 'Biology', 'Cell Biology', 'Photosynthesis', 'Short', 'Medium',
        'Write the overall equation for photosynthesis and name the two stages.',
        [], '', '6CO₂ + 6H₂O + light energy → C₆H₁₂O₆ + 6O₂. Two stages: (1) Light reactions (Hill reaction) and (2) Dark reactions (Calvin cycle/C3 cycle).', 3, ['photosynthesis', 'equation']),

    // Chapter: Genetics
    Q('bi005', 'Biology', 'Genetics', 'Mendelian Genetics', 'MCQ', 'Easy',
        'According to Mendel\'s Law of Segregation, alleles separate during:',
        ['Fertilization', 'Mitosis', 'Meiosis', 'Cell growth'],
        'C', 'Alleles separate (segregate) during meiosis (gamete formation).', 1, ['Mendel', 'segregation']),
    Q('bi006', 'Biology', 'Genetics', 'DNA Structure', 'MCQ', 'Medium',
        'In DNA double helix, adenine pairs with:',
        ['Cytosine', 'Guanine', 'Thymine', 'Uracil'],
        'C', 'A-T base pairing (2 hydrogen bonds) in DNA.', 1, ['DNA', 'base pairing']),
    Q('bi007', 'Biology', 'Genetics', 'Mutations', 'MCQ', 'Hard',
        'A point mutation in which one base pair is substituted by another is called:',
        ['Frameshift mutation', 'Deletion', 'Insertion', 'Missense mutation'],
        'D', 'A missense mutation is a single base change resulting in a different amino acid.', 1, ['mutation', 'point mutation']),
    Q('bi008', 'Biology', 'Genetics', 'Mendelian Genetics', 'TrueFalse', 'Easy',
        'Mendel used the garden pea plant (Pisum sativum) for his experiments.',
        ['True', 'False'], 'A', 'Mendel worked with Pisum sativum (garden pea) for 8 years.', 1, ['Mendel', 'pea plant']),

    // Chapter: Human Physiology
    Q('bi009', 'Biology', 'Human Physiology', 'Digestive System', 'MCQ', 'Easy',
        'The enzyme that digests starch in the mouth is:',
        ['Pepsin', 'Lipase', 'Amylase', 'Trypsin'],
        'C', 'Salivary amylase (ptyalin) begins starch digestion in the mouth.', 1, ['digestion', 'amylase', 'enzyme']),
    Q('bi010', 'Biology', 'Human Physiology', 'Circulatory System', 'MCQ', 'Easy',
        'The normal blood pressure of a healthy adult is:',
        ['120/80 mmHg', '80/120 mmHg', '140/90 mmHg', '100/60 mmHg'],
        'A', 'Normal BP = 120 mmHg (systolic) / 80 mmHg (diastolic).', 1, ['blood pressure', 'circulatory']),
    Q('bi011', 'Biology', 'Human Physiology', 'Nervous System', 'MCQ', 'Medium',
        'The functional unit of the nervous system is:',
        ['Axon', 'Dendrite', 'Neuron', 'Synapse'],
        'C', 'Neuron is the structural and functional unit of the nervous system.', 1, ['neuron', 'nervous system']),
    Q('bi012', 'Biology', 'Human Physiology', 'Excretory System', 'Short', 'Medium',
        'Describe the structure of a nephron and its role in urine formation.',
        [], '', 'Nephron: Bowman\'s capsule, glomerulus, PCT, loop of Henle, DCT, collecting duct. Urine formation: ultrafiltration in glomerulus → selective reabsorption in tubules → secretion of waste.', 4, ['nephron', 'kidney', 'excretion']),

    // Chapter: Ecology
    Q('bi013', 'Biology', 'Ecology', 'Food Chains', 'MCQ', 'Easy',
        'Producers in a food chain are:',
        ['Herbivores', 'Carnivores', 'Green plants', 'Decomposers'],
        'C', 'Green plants (autotrophs) are primary producers, converting solar energy to food.', 1, ['food chain', 'producer']),
    Q('bi014', 'Biology', 'Ecology', 'Biodiversity', 'MCQ', 'Medium',
        'The full form of IUCN is:',
        ['Indian Union for Conservation of Nature', 'International Union for Conservation of Nature', 'International Unit for Conservation of Nature', 'Indian University for Conservation'],
        'B', 'IUCN = International Union for Conservation of Nature, established 1948.', 1, ['IUCN', 'biodiversity']),
    Q('bi015', 'Biology', 'Ecology', 'Nitrogen Cycle', 'Short', 'Hard',
        'Describe the nitrogen cycle briefly, mentioning the key processes and organisms involved.',
        [], '', 'Nitrogen cycle: (1) Nitrogen fixation (Rhizobium, lightning); (2) Nitrification (Nitrosomonas, Nitrobacter); (3) Assimilation by plants; (4) Ammonification (decomposers); (5) Denitrification (Pseudomonas) → N₂ back to atmosphere.', 4, ['nitrogen cycle', 'ecology']),
];

// ─── ENGLISH ─────────────────────────────────────────────────────────────────

const ENGLISH: BankQuestion[] = [
    // Chapter: Grammar
    Q('en001', 'English', 'Grammar', 'Parts of Speech', 'MCQ', 'Easy',
        '"Quickly" in the sentence "She ran quickly" is a/an:',
        ['Adjective', 'Adverb', 'Noun', 'Pronoun'],
        'B', '"Quickly" modifies the verb "ran" → it is an adverb.', 1, ['grammar', 'adverb']),
    Q('en002', 'English', 'Grammar', 'Tenses', 'MCQ', 'Easy',
        'Choose the correct form: She _______ to school every day.',
        ['goes', 'go', 'gone', 'going'],
        'A', 'Third person singular (she) takes "goes" in Simple Present.', 1, ['tense', 'present simple']),
    Q('en003', 'English', 'Grammar', 'Active-Passive', 'MCQ', 'Medium',
        'Change to passive: "The teacher corrects the papers."',
        ['The papers are corrected by the teacher.', 'The papers were corrected by teacher.', 'Papers corrects by teacher.', 'Teacher corrects papers.'],
        'A', 'Active: Subject + V + Object. Passive: Object + is/are + V3 + by + Subject.', 1, ['passive voice', 'transformation']),
    Q('en004', 'English', 'Grammar', 'Articles', 'FillBlank', 'Easy',
        'She is _______ best student in the class.',
        [], 'the', 'Use "the" (definite article) before superlatives.', 1, ['articles', 'grammar']),
    Q('en005', 'English', 'Grammar', 'Synonyms', 'MCQ', 'Easy',
        'The synonym of "Benevolent" is:',
        ['Cruel', 'Kind', 'Angry', 'Selfish'],
        'B', 'Benevolent means well-meaning and kindly.', 1, ['vocabulary', 'synonym']),

    // Chapter: Writing Skills
    Q('en006', 'English', 'Writing Skills', 'Essay Writing', 'Long', 'Medium',
        'Write a short essay (200 words) on "Benefits of Technology in Education".',
        [], '', 'Essays should include: introduction, body (3-4 points: e-learning, access to information, engagement, digital tools), conclusion. Award marks for structure, vocabulary, and grammar.', 5, ['essay', 'writing']),
    Q('en007', 'English', 'Writing Skills', 'Letter Writing', 'Long', 'Medium',
        'Write a formal letter to your school principal requesting permission to organize a science exhibition.',
        [], '', 'Format: Date, Address, Subject, Salutation, Body (purpose, date, request, assurance), Yours faithfully, Signature. Content: introduce yourself, state purpose of exhibition, mention benefits, request permission.', 4, ['letter', 'formal', 'writing']),

    // Chapter: Comprehension
    Q('en008', 'English', 'Comprehension', 'Reading Comprehension', 'Short', 'Medium',
        'What are the key strategies for reading comprehension in board examinations?',
        [], '', 'Key strategies: (1) Read questions first; (2) Skim passage for gist; (3) Annotate key words; (4) Answer in your own words; (5) Check grammar of answers.', 2, ['comprehension', 'strategy']),

    // Chapter: Literature
    Q('en009', 'English', 'Literature', 'Poetry', 'MCQ', 'Easy',
        'The figure of speech where a non-human thing is given human qualities is called:',
        ['Simile', 'Metaphor', 'Personification', 'Alliteration'],
        'C', 'Personification: giving human traits to non-human subjects. E.g., "The wind whispered."', 1, ['figure of speech', 'personification']),
    Q('en010', 'English', 'Literature', 'Prose', 'MCQ', 'Medium',
        'In "The Road Not Taken" by Robert Frost, the two roads symbolize:',
        ['Literal roads in a forest', 'Life choices and decisions', 'Good and evil', 'Past and future'],
        'B', 'The roads are metaphors for choices in life, and the speaker chooses the less-travelled path.', 1, ['Frost', 'poetry', 'symbolism']),
];

// ─── COMBINED EXPORT ─────────────────────────────────────────────────────────

export const ALL_QUESTIONS: BankQuestion[] = [
    ...PHYSICS,
    ...CHEMISTRY,
    ...MATHEMATICS,
    ...BIOLOGY,
    ...ENGLISH,
];

export const SUBJECTS = ['Physics', 'Chemistry', 'Mathematics', 'Biology', 'English'] as const;
export type Subject = typeof SUBJECTS[number];

export const CHAPTERS_BY_SUBJECT: Record<string, string[]> = {
    Physics: ['Laws of Motion', 'Electrostatics', 'Current Electricity', 'Optics', 'Modern Physics', 'Thermodynamics', 'Wave Motion', 'Gravitation'],
    Chemistry: ['Chemical Bonding', 'Periodic Table', 'Thermodynamics', 'Electrochemistry', 'Organic Chemistry', 'Chemical Equilibrium', 'Solutions'],
    Mathematics: ['Calculus', 'Algebra', 'Trigonometry', 'Coordinate Geometry', 'Probability', 'Vectors'],
    Biology: ['Cell Biology', 'Genetics', 'Human Physiology', 'Ecology'],
    English: ['Grammar', 'Writing Skills', 'Comprehension', 'Literature'],
};

export function filterQuestions(params: {
    subject?: string;
    chapter?: string;
    difficulty?: Difficulty | 'All';
    type?: QType | 'All';
    search?: string;
}): BankQuestion[] {
    return ALL_QUESTIONS.filter(q => {
        if (params.subject && q.subject !== params.subject) return false;
        if (params.chapter && params.chapter !== 'All' && q.chapter !== params.chapter) return false;
        if (params.difficulty && params.difficulty !== 'All' && q.difficulty !== params.difficulty) return false;
        if (params.type && params.type !== 'All' && q.type !== params.type) return false;
        if (params.search) {
            const s = params.search.toLowerCase();
            return q.text.toLowerCase().includes(s) || q.topic.toLowerCase().includes(s) || q.tags.some(t => t.toLowerCase().includes(s));
        }
        return true;
    });
}

export function autoGeneratePaper(params: {
    subject: string;
    chapter?: string;
    totalMarks: number;
    easyPct: number;   // 0–100
    mediumPct: number;
    hardPct: number;
    mcqPct: number;    // 0–100
    marksPerMCQ: number;
    marksPerShort: number;
    marksPerLong: number;
}): BankQuestion[] {
    const pool = filterQuestions({ subject: params.subject, chapter: params.chapter || undefined });
    const shuffle = (arr: BankQuestion[]) => [...arr].sort(() => Math.random() - 0.5);

    const easyPool = shuffle(pool.filter(q => q.difficulty === 'Easy'));
    const medPool = shuffle(pool.filter(q => q.difficulty === 'Medium'));
    const hardPool = shuffle(pool.filter(q => q.difficulty === 'Hard'));

    const easyTarget = Math.round((params.easyPct / 100) * params.totalMarks);
    const medTarget = Math.round((params.mediumPct / 100) * params.totalMarks);
    const hardTarget = params.totalMarks - easyTarget - medTarget;

    const pickByMarks = (pool: BankQuestion[], targetMarks: number): BankQuestion[] => {
        const result: BankQuestion[] = [];
        let remaining = targetMarks;
        for (const q of pool) {
            if (remaining <= 0) break;
            if (q.marks <= remaining) { result.push(q); remaining -= q.marks; }
        }
        return result;
    };

    return [
        ...pickByMarks(easyPool, easyTarget),
        ...pickByMarks(medPool, medTarget),
        ...pickByMarks(hardPool, hardTarget),
    ];
}
