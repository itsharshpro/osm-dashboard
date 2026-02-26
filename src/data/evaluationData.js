// ============================================================
// Evaluation Data — PDFs, Prefilled Marks & AI Feedback
// ============================================================

// --- Science PDF Tabs (3 documents) ---
export const scienceDocTabs = [
    { id: 'answersheet', label: 'Answer Sheet', pdf: '/science_answersheet.pdf' },
    { id: 'questionpaper', label: 'Question Paper', pdf: '/science_qp.pdf' },
    { id: 'aireport', label: 'AI Report', pdf: '/science.pdf' },
];

// --- Question → Page mappings for each science doc ---
export const sciencePageMap = {
    answersheet: {
        17: 1, 18: 1, 19: 1, 20: 1, 21: 1, 22: 1, 23: 1, 24: 1, 25: 1,
        26: 2, 27: 2,
        28: 3, 29: 3,
        30: 5, 31: 5, 32: 5, 33: 5, 34: 5,
        35: 6,
        36: 7,
        37: 8,
        38: 9,
        39: 10,
    },
    questionpaper: {
        17: 1, 18: 1, 19: 1, 20: 1,
        21: 2, 22: 2, 23: 2, 24: 2,
        25: 3, 26: 3, 27: 3, 28: 3, 29: 3,
        30: 4, 31: 4, 32: 4, 33: 4, 34: 4, 35: 4,
        36: 5, 37: 5, 38: 5, 39: 5,
    },
    aireport: {
        17: 2, 18: 3, 19: 4, 20: 5, 21: 6, 22: 8, 23: 9, 24: 10,
        25: 11, 26: 13, 27: 14, 28: 18, 29: 20,
        30: 23, 31: 24, 32: 25, 33: 26, 34: 29,
        35: 32, 36: 34, 37: 37, 38: 40, 39: 44,
    },
};

// --- Subject list ---
export const subjects = [
    { id: 'science', name: 'Science', pdf: '/science.pdf', totalMarks: 80, totalQuestions: 23 },
    { id: 'maths', name: 'Maths', pdf: '/maths.pdf', totalMarks: 80, totalQuestions: 20 },
    { id: 'hindi', name: 'Hindi', pdf: '/hindi.pdf', totalMarks: 80, totalQuestions: 20 },
    { id: 'marathi', name: 'Marathi', pdf: '/marathi.pdf', totalMarks: 80, totalQuestions: 20 },
    { id: 'sanskrit', name: 'Sanskrit', pdf: '/sanskrit.pdf', totalMarks: 80, totalQuestions: 20 },
];

// Science paper: Q17–Q39, prefilled marks & AI evaluation
export const scienceMarks = [
    { questionNo: 17, maxMarks: 1, marksObtained: 1, status: 'correct', confidence: 95 },
    { questionNo: 18, maxMarks: 1, marksObtained: 0, status: 'incorrect', confidence: 90 },
    { questionNo: 19, maxMarks: 1, marksObtained: 1, status: 'correct', confidence: 90 },
    { questionNo: 20, maxMarks: 1, marksObtained: 1, status: 'correct', confidence: 95 },
    { questionNo: 21, maxMarks: 1, marksObtained: 1, status: 'correct', confidence: 95 },
    { questionNo: 22, maxMarks: 1, marksObtained: 1, status: 'correct', confidence: 95 },
    { questionNo: 23, maxMarks: 1, marksObtained: 1, status: 'correct', confidence: 90 },
    { questionNo: 24, maxMarks: 1, marksObtained: 0, status: 'incorrect', confidence: 85 },
    { questionNo: 25, maxMarks: 3, marksObtained: 2, status: 'partial', confidence: 80 },
    { questionNo: 26, maxMarks: 3, marksObtained: 1, status: 'partial', confidence: 75 },
    { questionNo: 27, maxMarks: 5, marksObtained: 3, status: 'partial', confidence: 80 },
    { questionNo: 28, maxMarks: 5, marksObtained: 2, status: 'partial', confidence: 75 },
    { questionNo: 29, maxMarks: 5, marksObtained: 3, status: 'partial', confidence: 85 },
    { questionNo: 30, maxMarks: 1, marksObtained: 1, status: 'correct', confidence: 90 },
    { questionNo: 31, maxMarks: 1, marksObtained: 0, status: 'incorrect', confidence: 95 },
    { questionNo: 32, maxMarks: 1, marksObtained: 0, status: 'incorrect', confidence: 85 },
    { questionNo: 33, maxMarks: 3, marksObtained: 3, status: 'correct', confidence: 90 },
    { questionNo: 34, maxMarks: 3, marksObtained: 3, status: 'correct', confidence: 90 },
    { questionNo: 35, maxMarks: 5, marksObtained: 2, status: 'partial', confidence: 75 },
    { questionNo: 36, maxMarks: 5, marksObtained: 5, status: 'correct', confidence: 95 },
    { questionNo: 37, maxMarks: 5, marksObtained: 2, status: 'partial', confidence: 70 },
    { questionNo: 38, maxMarks: 5, marksObtained: 3, status: 'partial', confidence: 80 },
    { questionNo: 39, maxMarks: 5, marksObtained: 0, status: 'incorrect', confidence: 85 },
];

// AI Evaluation feedback for Science (Q17–Q39)
export const scienceAIEvaluation = [
    {
        questionNo: 17, status: 'correct', statusIcon: '✓', confidence: 95,
        studentAnswer: '(c) Both (A) and (B) takes place.',
        modelAnswer: 'Correct option: (C) Both (A) and (B) take place.',
        aiEvaluation: 'Student correctly identified that both gas evolution and temperature increase occur during the reaction.',
        parts: null, flagged: false,
    },
    {
        questionNo: 18, status: 'incorrect', statusIcon: '✗', confidence: 90,
        studentAnswer: '(a) Dissolution of NaOH in water',
        modelAnswer: 'Correct option: (A) Reaction of water with quick lime.',
        aiEvaluation: 'Student\'s answer does not match any provided option in the question paper. While dissolution of NaOH is exothermic, the correct option per the question is reaction of water with quick lime.',
        parts: null, flagged: false,
    },
    {
        questionNo: 19, status: 'correct', statusIcon: '✓', confidence: 90,
        studentAnswer: '(v) Hydrogen gas',
        modelAnswer: 'Correct option: (B) Hydrogen gas. Equation: Zn + H₂SO₄ → ZnSO₄ + H₂',
        aiEvaluation: 'Student correctly identified hydrogen gas and provided the correct chemical equation, despite using label (v) instead of (B).',
        parts: null, flagged: false,
    },
    {
        questionNo: 20, status: 'correct', statusIcon: '✓', confidence: 95,
        studentAnswer: '(b) Baking Soda [mild non-corrosive base]',
        modelAnswer: 'Correct option: (B) Baking soda (NaHCO₃).',
        aiEvaluation: 'Correctly identified baking soda as the mild, non-corrosive base used as antacid.',
        parts: null, flagged: false,
    },
    {
        questionNo: 21, status: 'correct', statusIcon: '✓', confidence: 95,
        studentAnswer: '(c) Hydronium',
        modelAnswer: 'Correct option: (C) Hydronium ions (H₃O⁺).',
        aiEvaluation: 'Correctly identified hydronium ions as produced by acids in water.',
        parts: null, flagged: false,
    },
    {
        questionNo: 22, status: 'correct', statusIcon: '✓', confidence: 95,
        studentAnswer: '(d) Oxalic acid.',
        modelAnswer: 'Correct option: (D) Oxalic acid.',
        aiEvaluation: 'Correctly identified oxalic acid as present in tomatoes.',
        parts: null, flagged: false,
    },
    {
        questionNo: 23, status: 'correct', statusIcon: '✓', confidence: 90,
        studentAnswer: '(v) Sulphur',
        modelAnswer: 'Correct option: (B) Sulphur.',
        aiEvaluation: 'Correctly identified sulphur as a non-metal, despite using label (v) instead of (B).',
        parts: null, flagged: false,
    },
    {
        questionNo: 24, status: 'incorrect', statusIcon: '✗', confidence: 85,
        studentAnswer: '(v) Both A and R are true, but R is not correct explanation of A.',
        modelAnswer: 'Correct option: (C) (A) is true, (R) is false.',
        aiEvaluation: 'Student selected incorrect option. The correct answer is (C) as per the model answer key.',
        parts: null, flagged: false,
    },
    {
        questionNo: 25, status: 'partial', statusIcon: '◐', confidence: 80,
        studentAnswer: 'Cu(s) + AgNO₃(l) → CuNO₃(aq) + Ag. The coin will have fragments of silver forming a silvery coating. Colour of solution changes to blue.',
        modelAnswer: '(i) Silver gets deposited on copper coin, solution turns blue due to Cu(NO₃)₂. (ii) Balanced equation: Cu + 2AgNO₃ → Cu(NO₃)₂ + 2Ag',
        aiEvaluation: 'Part (i) is correct regarding observations. Part (ii) has stoichiometric errors — the product should be Cu(NO₃)₂, not CuNO₃, and the equation needs balancing with coefficient 2 for AgNO₃ and Ag.',
        parts: [
            { part: 'i', status: 'correct', comment: 'Correctly described silver deposition and blue color change' },
            { part: 'ii', status: 'incorrect', comment: 'Equation is unbalanced and incorrectly shows CuNO₃ instead of Cu(NO₃)₂. Coefficients are missing.' },
        ],
        flagged: false,
    },
    {
        questionNo: 26, status: 'partial', statusIcon: '◐', confidence: 75,
        studentAnswer: '(a) Cu & Ag, (b) Al, Zn, Fe, (c) Ag & Au',
        modelAnswer: '(i) Copper/Aluminium, (ii) Aluminium/Stainless steel, (iii) Gold/Silver/Platinum',
        aiEvaluation: 'Only part (iii) is fully correct. For (i), silver is economically impractical for transmission lines. For (ii), iron and zinc are not standard materials for cooking utensils.',
        parts: [
            { part: 'i', status: 'incorrect', comment: 'Silver is incorrect for transmission due to cost; aluminium is the main alternative' },
            { part: 'ii', status: 'incorrect', comment: 'Zn and Fe are not typically used for cooking utensils; should be aluminium or stainless steel alloy' },
            { part: 'iii', status: 'correct', comment: 'Silver and gold are correct for jewellery' },
        ],
        flagged: false,
    },
    {
        questionNo: 27, status: 'partial', statusIcon: '◐', confidence: 80,
        studentAnswer: '(i) Acid in lemon dissolves basic copper carbonate via neutralisation. (ii) Economic viability and easier reduction. (iii) Ductile, good conductor, cheap.',
        modelAnswer: '(i) Acids dissolve basic copper carbonate layer. (ii) Oxides easier to reduce than sulphides. (iii) Low resistivity and ductile.',
        aiEvaluation: 'Parts (i) and (iii) are correct. Part (ii) lacks the specific chemical reasoning that oxides are more easily reduced to metals than sulphides.',
        parts: [
            { part: 'i', status: 'correct', comment: 'Correct explanation of neutralization reaction' },
            { part: 'ii', status: 'incorrect', comment: 'Explanation is vague; primary reason is that oxides are easier to reduce than sulphides, not just economic viability' },
            { part: 'iii', status: 'correct', comment: 'Correctly identified ductility and conductivity' },
        ],
        flagged: false,
    },
    {
        questionNo: 28, status: 'partial', statusIcon: '◐', confidence: 75,
        studentAnswer: '(i) Milk of Magnesia tablets. (ii) Acid + Metal Carbonate → Salt (unbalanced). (iii) Answered about acids and H⁺ ions instead of uses of bases.',
        modelAnswer: '(i) Baking soda/Milk of magnesia. (ii) H₂SO₄ + 2NaHCO₃ → Na₂SO₄ + 2CO₂↑ + 2H₂O. (iii) Uses: soaps, antacids, paper industries.',
        aiEvaluation: 'Part (i) correct. Part (ii) requires balancing coefficients. Part (iii) is completely off-topic, discussing acids instead of bases.',
        parts: [
            { part: 'i', status: 'correct', comment: 'Milk of magnesia is a correct answer' },
            { part: 'ii', status: 'incorrect', comment: 'Equation is unbalanced; missing coefficient 2 for NaHCO₃, CO₂ and H₂O' },
            { part: 'iii', status: 'incorrect', comment: 'Student answered about properties of acids instead of uses of bases' },
        ],
        flagged: false,
    },
    {
        questionNo: 29, status: 'partial', statusIcon: '◐', confidence: 85,
        studentAnswer: '(i) Hydrocarbons are C-H bonds, saturated/unsaturated types. (ii) Comparison table of saturated vs unsaturated. (iii) Structures for alcohol, aldehyde, ketone, carboxylic acid.',
        modelAnswer: '(i) Compounds of only C and H, examples methane/ethane. (ii) Saturated: single bonds; Unsaturated: double/triple bonds. (iii) Alcohol: -OH, Aldehyde: -CHO, Ketone: >C=O, Carboxylic: -COOH.',
        aiEvaluation: 'Part (i) missing examples. Parts (ii) and (iii) are complete and accurate.',
        parts: [
            { part: 'i', status: 'incorrect', comment: 'Definition acceptable but missing specific examples as requested' },
            { part: 'ii', status: 'correct', comment: 'Comprehensive comparison table covering all key points' },
            { part: 'iii', status: 'correct', comment: 'Correctly identified all four functional groups with formulas' },
        ],
        flagged: false,
    },
    {
        questionNo: 30, status: 'correct', statusIcon: '✓', confidence: 90,
        studentAnswer: 'Very near to focus [formed at infinity]',
        modelAnswer: 'Image is formed at infinity (highly enlarged, real and inverted).',
        aiEvaluation: 'Student correctly identified that image is formed at infinity when object is at focus of concave mirror.',
        parts: null, flagged: false,
    },
    {
        questionNo: 31, status: 'incorrect', statusIcon: '✗', confidence: 95,
        studentAnswer: 'Iris',
        modelAnswer: 'Retina.',
        aiEvaluation: 'Incorrect. Iris controls pupil size; Retina acts as the screen where image is formed.',
        parts: null, flagged: false,
    },
    {
        questionNo: 32, status: 'incorrect', statusIcon: '✗', confidence: 85,
        studentAnswer: 'A is true but R is false. (Option C)',
        modelAnswer: 'Correct option: (B) Both (A) and (R) are true, but (R) is not the correct explanation of (A).',
        aiEvaluation: 'Incorrect option selected. While myopia is corrected by concave lens, the reason provided in the question is actually true, making option (B) correct, not (C).',
        parts: null, flagged: false,
    },
    {
        questionNo: 33, status: 'correct', statusIcon: '✓', confidence: 90,
        studentAnswer: 'Convex mirror. Case 1: Behind mirror, at F, virtual & erect, highly diminished. Case 2: Behind mirror, virtual & erect, diminished.',
        modelAnswer: 'Convex mirror.',
        aiEvaluation: 'Correct identification of convex mirror. Diagrams present showing proper ray diagrams for convex mirror cases.',
        parts: null, flagged: true, flagReason: 'Diagram present — verify ray diagram accuracy',
    },
    {
        questionNo: 34, status: 'correct', statusIcon: '✓', confidence: 90,
        studentAnswer: '(i) Two 9Ω parallel (4.5Ω) in series with 9Ω = 13.5Ω. (ii) Two 9Ω series (18Ω) parallel with 9Ω = 6Ω.',
        modelAnswer: '(i) 13.5Ω: Two 9Ω in parallel gives 4.5Ω, then series with 9Ω gives 13.5Ω. (ii) 6Ω: Two 9Ω in series gives 18Ω, then parallel with 9Ω gives 6Ω.',
        aiEvaluation: 'Both calculations are correct. Student has provided circuit diagrams for both configurations.',
        parts: [
            { part: 'i', status: 'correct', comment: 'Correct combination and calculation' },
            { part: 'ii', status: 'correct', comment: 'Correct combination and calculation' },
        ],
        flagged: true, flagReason: 'Circuit diagrams present — verify connections match calculations',
    },
    {
        questionNo: 35, status: 'partial', statusIcon: '◐', confidence: 75,
        studentAnswer: '(i) Myopia [Near Sightedness]. (ii) Elongation of eyeball, increased curvature, increased focal length. (iii) Concave lens.',
        modelAnswer: '(i) Myopia. (ii) Elongated eyeball, excessive curvature. (iii) Concave lens with diagram.',
        aiEvaluation: 'Part (i) correct. Part (ii) contains an error regarding focal length — myopia involves decreased focal length, not increased. Part (iii) identifies correct lens type but lacks the required diagram.',
        parts: [
            { part: 'i', status: 'correct', comment: 'Correctly identified myopia' },
            { part: 'ii', status: 'incorrect', comment: 'Increased focal length is incorrect — myopia involves decreased focal length or increased curvature' },
            { part: 'iii', status: 'incorrect', comment: 'Correct lens type but diagram missing (only placeholder shown)' },
        ],
        flagged: false,
    },
    {
        questionNo: 36, status: 'correct', statusIcon: '✓', confidence: 95,
        studentAnswer: '(i) 5A, (ii) 33 kWh, (iii) ₹165',
        modelAnswer: '(i) 5A, (ii) 33 kWh, (iii) ₹165',
        aiEvaluation: 'All calculations are correct. Student properly converted watts to kilowatts and calculated total energy consumption and cost accurately.',
        parts: [
            { part: 'i', status: 'correct', comment: 'Correct current calculation using P=VI' },
            { part: 'ii', status: 'correct', comment: 'Correct energy calculation: 1.1kW × 30h = 33kWh' },
            { part: 'iii', status: 'correct', comment: 'Correct cost calculation: 33 × 5 = ₹165' },
        ],
        flagged: false,
    },
    {
        questionNo: 37, status: 'partial', statusIcon: '◐', confidence: 70,
        studentAnswer: 'A solenoid is a coil of insulated copper wire producing magnetic field with current. Soft iron core given adequate current produces magnetic field.',
        modelAnswer: 'A solenoid is a long coil of insulated wire with uniform magnetic field inside. Soft iron core increases magnetic field strength (electromagnet).',
        aiEvaluation: 'Definition is acceptable but explanation of soft iron core is weak (incorrectly states it produces magnetic field when given current, rather than enhancing existing field). Diagrams present for review.',
        parts: null, flagged: true, flagReason: 'Diagrams present — verify magnetic field line patterns and solenoid construction. Explanation of soft iron core is incomplete.',
    },
    {
        questionNo: 38, status: 'partial', statusIcon: '◐', confidence: 80,
        studentAnswer: '(a) Solar furnaces, shaving mirrors, torches. (b) R=2f=30cm. (c) Wrong values used (R=100cm, f=-50cm).',
        modelAnswer: '(a) Shaving mirror, dentist mirror, torch reflectors. (b) 30cm. (c) v ≈ -17.65cm, real inverted diminished image.',
        aiEvaluation: 'Parts (a) and (b) correct. Part (c) contains fundamental errors in applying the mirror formula and identifying object position. Student incorrectly changed the given parameters.',
        parts: [
            { part: 'a', status: 'correct', comment: 'Correct uses listed' },
            { part: 'b', status: 'correct', comment: 'Correct calculation R=2f=30cm' },
            { part: 'c', status: 'incorrect', comment: 'Major errors: incorrectly assumed object at C (R=100cm), used wrong focal length (f=-50cm instead of -15cm). Correct calculation should use mirror formula with u=-100cm, f=-15cm.' },
        ],
        flagged: true, flagReason: 'Ray diagram present for part (b) — verify accuracy',
    },
    {
        questionNo: 39, status: 'incorrect', statusIcon: '✗', confidence: 85,
        studentAnswer: '(i) R∝ρ, R∝l, R∝1/A. (ii) R=ρl/A formula stated. (iii) Length ≈ 6285cm using diameter as radius.',
        modelAnswer: '(i) Length, area, resistivity, temperature. (ii) Derivation R=ρl/A. (iii) l ≈ 0.157m (15.7cm).',
        aiEvaluation: 'Part (i) incomplete (temperature missing). Part (ii) lacks derivation. Part (iii) has serious unit conversion errors and used diameter as radius, resulting in answer off by factor of 400.',
        parts: [
            { part: 'i', status: 'incorrect', comment: 'Missing temperature as a factor' },
            { part: 'ii', status: 'incorrect', comment: 'Only stated formula without derivation steps' },
            { part: 'iii', status: 'incorrect', comment: 'Calculation error: used diameter (0.01cm) as radius without converting units properly. Correct answer is approximately 15.7 cm, not 6285 cm.' },
        ],
        flagged: false,
    },
];

// Generate empty marks for non-science subjects
export function generateEmptyMarks(totalQuestions) {
    return Array.from({ length: totalQuestions }, (_, i) => ({
        questionNo: i + 1,
        maxMarks: i < 8 ? 1 : i < 14 ? 3 : 5,
        marksObtained: 0,
        status: null,
        confidence: null,
    }));
}
