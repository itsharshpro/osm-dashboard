// ============================================================
// OSM Dashboard - In-Memory Mock Data Store
// ============================================================
import { format, subDays, addDays, subHours } from 'date-fns';

// --- Helper to generate IDs ---
let idCounter = 10000;
const genId = () => `ID-${++idCounter}`;

// --- USERS ---
export const users = [
    { id: 'U001', name: 'Admin User', email: 'admin@osm.com', password: 'admin123', role: 'admin', avatar: 'AU' },
    { id: 'U002', name: 'Priya Sharma', email: 'client@osm.com', password: 'client123', role: 'client', avatar: 'PS', organization: 'Delhi University' },
    { id: 'U003', name: 'Evaluator User', email: 'eval@osm.com', password: 'eval123', role: 'evaluator', avatar: 'EU' },
];

// --- COURSES & SUBJECTS ---
const courses = [
    'B.Tech Computer Science', 'B.Tech Electronics', 'B.Tech Mechanical',
    'B.Sc Mathematics', 'B.Sc Physics', 'B.Com Honours',
    'BBA', 'MBA', 'M.Tech CSE', 'MCA'
];

const subjects = [
    'Data Structures & Algorithms', 'Operating Systems', 'Database Management Systems',
    'Computer Networks', 'Machine Learning', 'Digital Signal Processing',
    'Engineering Mathematics - III', 'Thermodynamics', 'Microprocessors',
    'Business Statistics', 'Financial Accounting', 'Marketing Management',
    'Organic Chemistry', 'Quantum Mechanics', 'Linear Algebra',
    'Web Technologies', 'Software Engineering', 'Compiler Design',
    'Discrete Mathematics', 'Artificial Intelligence'
];

const semesters = ['Semester 1', 'Semester 2', 'Semester 3', 'Semester 4', 'Semester 5', 'Semester 6', 'Semester 7', 'Semester 8'];

const firstNames = ['Aarav', 'Vivaan', 'Aditya', 'Vihaan', 'Arjun', 'Sai', 'Reyansh', 'Ayaan', 'Krishna', 'Ishaan', 'Ananya', 'Diya', 'Myra', 'Sara', 'Aanya', 'Aadhya', 'Aarohi', 'Anvi', 'Prisha', 'Riya', 'Kabir', 'Shaurya', 'Atharv', 'Advait', 'Dhruv', 'Arnav', 'Rudra', 'Kavya', 'Ira', 'Anika', 'Harsh', 'Yash', 'Nisha', 'Pooja', 'Priya', 'Rahul', 'Vikas', 'Sneha', 'Neha', 'Rohan'];
const lastNames = ['Sharma', 'Verma', 'Patel', 'Kumar', 'Singh', 'Gupta', 'Joshi', 'Mishra', 'Reddy', 'Nair', 'Chauhan', 'Yadav', 'Mehta', 'Shah', 'Malhotra', 'Kapoor', 'Bansal', 'Agarwal', 'Tiwari', 'Pandey'];

const evalSpecializations = ['Mathematics', 'Computer Science', 'Physics', 'Chemistry', 'Commerce', 'Electronics', 'Mechanical', 'English', 'Management', 'Statistics'];

// --- EVALUATORS ---
export let evaluators = [];
for (let i = 0; i < 20; i++) {
    const fn = firstNames[(i * 7 + 3) % firstNames.length];
    const ln = lastNames[(i * 3 + 1) % lastNames.length];
    evaluators.push({
        id: `EV-${String(i + 1).padStart(3, '0')}`,
        name: `${fn} ${ln}`,
        email: `${fn.toLowerCase()}.${ln.toLowerCase()}@osm.com`,
        password: `eval${i + 1}`,
        phone: `98${String(10000000 + i * 4321).slice(0, 8)}`,
        specialization: evalSpecializations[i % evalSpecializations.length],
        assignedExams: [],
        totalEvaluated: Math.floor(Math.random() * 200) + 20,
        status: i < 16 ? 'active' : 'inactive',
        joinedDate: format(subDays(new Date(), Math.floor(Math.random() * 365) + 30), 'yyyy-MM-dd'),
    });
}

// --- EXAMS ---
const examStatuses = ['active', 'completed', 'upcoming', 'draft'];
export let exams = [];
for (let i = 0; i < 18; i++) {
    const subj = subjects[i % subjects.length];
    const course = courses[i % courses.length];
    const sem = semesters[i % semesters.length];
    const status = examStatuses[i % examStatuses.length];
    const daysOffset = status === 'completed' ? -(Math.floor(Math.random() * 30) + 5) :
        status === 'active' ? -(Math.floor(Math.random() * 5)) :
            status === 'upcoming' ? (Math.floor(Math.random() * 20) + 5) : 0;
    const examDate = format(addDays(new Date(), daysOffset), 'yyyy-MM-dd');

    exams.push({
        id: `EX-${String(i + 1).padStart(3, '0')}`,
        name: `${subj} - ${sem} Examination`,
        subject: subj,
        course,
        semester: sem,
        date: examDate,
        status,
        totalMarks: [50, 75, 100][i % 3],
        passingMarks: [20, 30, 40][i % 3],
        duration: [60, 90, 120, 180][i % 4],
        totalQuestions: [25, 30, 40, 50][i % 4],
        questionPaperUploaded: status !== 'draft',
        questionPaperName: status !== 'draft' ? `${subj.replace(/\s/g, '_')}_QP.pdf` : null,
        createdAt: format(subDays(new Date(), Math.floor(Math.random() * 60) + 10), 'yyyy-MM-dd'),
        assignedEvaluators: [],
        candidateCount: 0,
        evaluatedCount: 0,
    });
}

// --- CANDIDATES ---
export let candidates = [];
for (let i = 0; i < 550; i++) {
    const fn = firstNames[i % firstNames.length];
    const ln = lastNames[(i * 3 + 2) % lastNames.length];
    const course = courses[i % courses.length];
    const sem = semesters[i % semesters.length];
    candidates.push({
        id: `CAN-${String(i + 1).padStart(4, '0')}`,
        name: `${fn} ${ln}`,
        rollNo: `${course.substring(0, 3).toUpperCase()}${String(2024000 + i)}`,
        email: `${fn.toLowerCase()}${i}@university.edu`,
        phone: `91${String(7000000000 + i * 12345).slice(0, 10)}`,
        course,
        semester: sem,
        examIds: [],
        enrollmentDate: format(subDays(new Date(), Math.floor(Math.random() * 200) + 100), 'yyyy-MM-dd'),
    });
}

// Assign candidates to exams
exams.forEach((exam, ei) => {
    const start = (ei * 30) % candidates.length;
    const count = 25 + Math.floor(Math.random() * 15);
    for (let j = 0; j < count; j++) {
        const ci = (start + j) % candidates.length;
        if (!candidates[ci].examIds.includes(exam.id)) {
            candidates[ci].examIds.push(exam.id);
        }
    }
    exam.candidateCount = candidates.filter(c => c.examIds.includes(exam.id)).length;
});

// --- ANSWER SHEETS ---
export let answerSheets = [];
let sheetIdx = 0;
exams.forEach(exam => {
    if (exam.status === 'draft' || exam.status === 'upcoming') return;
    const examCandidates = candidates.filter(c => c.examIds.includes(exam.id));
    const assignedEvals = evaluators.slice(0, 4 + (parseInt(exam.id.split('-')[1]) % 4));
    exam.assignedEvaluators = assignedEvals.map(e => e.id);
    assignedEvals.forEach(ev => {
        if (!ev.assignedExams.includes(exam.id)) ev.assignedExams.push(exam.id);
    });

    examCandidates.forEach((cand, ci) => {
        const evIdx = ci % assignedEvals.length;
        const isEvaluated = exam.status === 'completed' || (exam.status === 'active' && Math.random() > 0.35);
        const totalQ = exam.totalQuestions;
        const questionWiseMarks = [];
        let totalObtained = 0;
        for (let q = 0; q < totalQ; q++) {
            const maxForQ = Math.ceil(exam.totalMarks / totalQ);
            const mark = isEvaluated ? Math.floor(Math.random() * (maxForQ + 1)) : null;
            questionWiseMarks.push({ questionNo: q + 1, maxMarks: maxForQ, marksObtained: mark });
            if (mark !== null) totalObtained += mark;
        }

        answerSheets.push({
            id: `AS-${String(++sheetIdx).padStart(5, '0')}`,
            examId: exam.id,
            candidateId: cand.id,
            candidateName: cand.name,
            rollNo: cand.rollNo,
            evaluatorId: assignedEvals[evIdx].id,
            evaluatorName: assignedEvals[evIdx].name,
            status: isEvaluated ? 'evaluated' : (Math.random() > 0.5 ? 'in-progress' : 'pending'),
            marks: isEvaluated ? Math.min(totalObtained, exam.totalMarks) : null,
            totalMarks: exam.totalMarks,
            questionWiseMarks,
            uploadedAt: format(subDays(new Date(), Math.floor(Math.random() * 20) + 1), 'yyyy-MM-dd'),
            evaluatedAt: isEvaluated ? format(subDays(new Date(), Math.floor(Math.random() * 10)), 'yyyy-MM-dd') : null,
        });
    });
    exam.evaluatedCount = answerSheets.filter(s => s.examId === exam.id && s.status === 'evaluated').length;
});

// --- TIMETABLE / SHIFTS ---
export let shifts = [];
for (let i = 0; i < 35; i++) {
    const exam = exams[i % exams.length];
    const daysOffset = -10 + i * 2;
    shifts.push({
        id: `SH-${String(i + 1).padStart(3, '0')}`,
        examId: exam.id,
        examName: exam.name,
        subject: exam.subject,
        date: format(addDays(new Date(), daysOffset), 'yyyy-MM-dd'),
        startTime: ['09:00', '10:00', '14:00', '15:00'][i % 4],
        endTime: ['12:00', '13:00', '17:00', '18:00'][i % 4],
        room: `Room ${100 + (i % 15)}`,
        venue: ['Block A', 'Block B', 'Block C', 'Main Hall'][i % 4],
    });
}

// --- RECENT ACTIVITY ---
export const recentActivity = [];
for (let i = 0; i < 25; i++) {
    const types = ['evaluation', 'upload', 'assignment', 'exam_created', 'candidate_added'];
    const type = types[i % types.length];
    const evaluator = evaluators[i % evaluators.length];
    const exam = exams[i % exams.length];
    recentActivity.push({
        id: `ACT-${i + 1}`,
        type,
        message: type === 'evaluation' ? `${evaluator.name} evaluated 5 sheets for ${exam.subject}` :
            type === 'upload' ? `Answer sheets uploaded for ${exam.subject}` :
                type === 'assignment' ? `${evaluator.name} assigned to ${exam.subject}` :
                    type === 'exam_created' ? `New exam created: ${exam.subject}` :
                        `15 candidates added to ${exam.subject}`,
        timestamp: subHours(new Date(), i * 3 + Math.floor(Math.random() * 5)),
        icon: type,
    });
}

// ============================================================
// CRUD Functions
// ============================================================

export function getExams() { return [...exams]; }
export function getExamById(id) { return exams.find(e => e.id === id); }

export function addExam(data) {
    const newExam = {
        id: genId(),
        ...data,
        status: data.status || 'draft',
        questionPaperUploaded: false,
        questionPaperName: null,
        createdAt: format(new Date(), 'yyyy-MM-dd'),
        assignedEvaluators: [],
        candidateCount: 0,
        evaluatedCount: 0,
    };
    exams = [newExam, ...exams];
    return newExam;
}

export function updateExam(id, data) {
    exams = exams.map(e => e.id === id ? { ...e, ...data } : e);
    return exams.find(e => e.id === id);
}

export function deleteExam(id) {
    exams = exams.filter(e => e.id !== id);
    answerSheets = answerSheets.filter(s => s.examId !== id);
}

export function getCandidates() { return [...candidates]; }
export function getCandidateById(id) { return candidates.find(c => c.id === id); }

export function addCandidate(data) {
    const newCandidate = {
        id: genId(),
        ...data,
        examIds: data.examIds || [],
        enrollmentDate: format(new Date(), 'yyyy-MM-dd'),
    };
    candidates = [newCandidate, ...candidates];
    return newCandidate;
}

export function addCandidatesToExam(examId, candidateIds) {
    candidateIds.forEach(cid => {
        const c = candidates.find(c => c.id === cid);
        if (c && !c.examIds.includes(examId)) {
            c.examIds.push(examId);
        }
    });
    const exam = exams.find(e => e.id === examId);
    if (exam) {
        exam.candidateCount = candidates.filter(c => c.examIds.includes(examId)).length;
    }
}

export function bulkAddCandidates(newCandidates) {
    const added = newCandidates.map(c => ({
        id: genId(),
        ...c,
        examIds: c.examIds || [],
        enrollmentDate: format(new Date(), 'yyyy-MM-dd'),
    }));
    candidates = [...added, ...candidates];
    return added;
}

export function updateCandidate(id, data) {
    candidates = candidates.map(c => c.id === id ? { ...c, ...data } : c);
}

export function deleteCandidate(id) {
    candidates = candidates.filter(c => c.id !== id);
}

export function getEvaluators() { return [...evaluators]; }
export function getEvaluatorById(id) { return evaluators.find(e => e.id === id); }

export function addEvaluator(data) {
    const newEval = {
        id: genId(),
        ...data,
        assignedExams: [],
        totalEvaluated: 0,
        status: 'active',
        joinedDate: format(new Date(), 'yyyy-MM-dd'),
    };
    evaluators = [newEval, ...evaluators];
    return newEval;
}

export function updateEvaluator(id, data) {
    evaluators = evaluators.map(e => e.id === id ? { ...e, ...data } : e);
}

export function deleteEvaluator(id) {
    evaluators = evaluators.filter(e => e.id !== id);
}

export function getAnswerSheets(examId) {
    return examId ? answerSheets.filter(s => s.examId === examId) : [...answerSheets];
}

export function assignEvaluatorsToExam(examId, evaluatorIds, mode = 'auto') {
    const exam = exams.find(e => e.id === examId);
    if (!exam) return;
    exam.assignedEvaluators = [...new Set([...exam.assignedEvaluators, ...evaluatorIds])];
    evaluatorIds.forEach(eid => {
        const ev = evaluators.find(e => e.id === eid);
        if (ev && !ev.assignedExams.includes(examId)) ev.assignedExams.push(examId);
    });

    if (mode === 'auto') {
        const sheets = answerSheets.filter(s => s.examId === examId);
        sheets.forEach((sheet, i) => {
            const evId = evaluatorIds[i % evaluatorIds.length];
            sheet.evaluatorId = evId;
            sheet.evaluatorName = evaluators.find(e => e.id === evId)?.name || '';
        });
    }
}

export function uploadAnswerSheets(examId, count = 10) {
    const examCandidates = candidates.filter(c => c.examIds.includes(examId));
    const exam = exams.find(e => e.id === examId);
    if (!exam) return [];
    const existing = answerSheets.filter(s => s.examId === examId).map(s => s.candidateId);
    const toAdd = examCandidates.filter(c => !existing.includes(c.id)).slice(0, count);
    const newSheets = toAdd.map(cand => ({
        id: genId(),
        examId,
        candidateId: cand.id,
        candidateName: cand.name,
        rollNo: cand.rollNo,
        evaluatorId: null,
        evaluatorName: null,
        status: 'pending',
        marks: null,
        totalMarks: exam.totalMarks,
        questionWiseMarks: [],
        uploadedAt: format(new Date(), 'yyyy-MM-dd'),
        evaluatedAt: null,
    }));
    answerSheets = [...answerSheets, ...newSheets];
    return newSheets;
}

export function getShifts() { return [...shifts]; }

export function getStats() {
    const totalExams = exams.length;
    const activeExams = exams.filter(e => e.status === 'active').length;
    const totalCandidates = candidates.length;
    const totalEvaluators = evaluators.filter(e => e.status === 'active').length;
    const totalSheets = answerSheets.length;
    const evaluatedSheets = answerSheets.filter(s => s.status === 'evaluated').length;
    const pendingSheets = answerSheets.filter(s => s.status === 'pending').length;
    const inProgressSheets = answerSheets.filter(s => s.status === 'in-progress').length;

    return {
        totalExams, activeExams, totalCandidates, totalEvaluators,
        totalSheets, evaluatedSheets, pendingSheets, inProgressSheets,
        evaluationPercentage: totalSheets > 0 ? Math.round((evaluatedSheets / totalSheets) * 100) : 0,
    };
}

export function getEvaluatorProgress() {
    return evaluators.filter(e => e.status === 'active').map(ev => {
        const assigned = answerSheets.filter(s => s.evaluatorId === ev.id);
        const evaluated = assigned.filter(s => s.status === 'evaluated');
        return {
            id: ev.id,
            name: ev.name,
            specialization: ev.specialization,
            assigned: assigned.length,
            evaluated: evaluated.length,
            pending: assigned.length - evaluated.length,
            percentage: assigned.length > 0 ? Math.round((evaluated.length / assigned.length) * 100) : 0,
        };
    }).sort((a, b) => b.evaluated - a.evaluated);
}

export function getSubjectWiseResults() {
    const subjectMap = {};
    exams.forEach(exam => {
        if (!subjectMap[exam.subject]) {
            subjectMap[exam.subject] = { subject: exam.subject, totalMarks: 0, totalObtained: 0, count: 0, passed: 0, failed: 0 };
        }
        const sheets = answerSheets.filter(s => s.examId === exam.id && s.status === 'evaluated');
        sheets.forEach(s => {
            subjectMap[exam.subject].totalMarks += s.totalMarks;
            subjectMap[exam.subject].totalObtained += (s.marks || 0);
            subjectMap[exam.subject].count++;
            if ((s.marks || 0) >= exam.passingMarks) subjectMap[exam.subject].passed++;
            else subjectMap[exam.subject].failed++;
        });
    });
    return Object.values(subjectMap).map(s => ({
        ...s,
        average: s.count > 0 ? Math.round(s.totalObtained / s.count) : 0,
        passRate: s.count > 0 ? Math.round((s.passed / s.count) * 100) : 0,
    }));
}

export function getCourseWiseResults() {
    const courseMap = {};
    exams.forEach(exam => {
        if (!courseMap[exam.course]) {
            courseMap[exam.course] = { course: exam.course, totalStudents: 0, avgMarks: 0, passed: 0, failed: 0, exams: 0 };
        }
        courseMap[exam.course].exams++;
        const sheets = answerSheets.filter(s => s.examId === exam.id && s.status === 'evaluated');
        sheets.forEach(s => {
            courseMap[exam.course].totalStudents++;
            courseMap[exam.course].avgMarks += (s.marks || 0);
            if ((s.marks || 0) >= exam.passingMarks) courseMap[exam.course].passed++;
            else courseMap[exam.course].failed++;
        });
    });
    return Object.values(courseMap).map(c => ({
        ...c,
        avgMarks: c.totalStudents > 0 ? Math.round(c.avgMarks / c.totalStudents) : 0,
        passRate: c.totalStudents > 0 ? Math.round((c.passed / c.totalStudents) * 100) : 0,
    }));
}

export function getSemesterWiseResults() {
    const semMap = {};
    exams.forEach(exam => {
        if (!semMap[exam.semester]) {
            semMap[exam.semester] = { semester: exam.semester, totalStudents: 0, avgMarks: 0, passed: 0, failed: 0 };
        }
        const sheets = answerSheets.filter(s => s.examId === exam.id && s.status === 'evaluated');
        sheets.forEach(s => {
            semMap[exam.semester].totalStudents++;
            semMap[exam.semester].avgMarks += (s.marks || 0);
            if ((s.marks || 0) >= exam.passingMarks) semMap[exam.semester].passed++;
            else semMap[exam.semester].failed++;
        });
    });
    return Object.values(semMap).map(s => ({
        ...s,
        avgMarks: s.totalStudents > 0 ? Math.round(s.avgMarks / s.totalStudents) : 0,
        passRate: s.totalStudents > 0 ? Math.round((s.passed / s.totalStudents) * 100) : 0,
    }));
}

export function getMarksDistribution(examId = null) {
    const sheets = examId
        ? answerSheets.filter(s => s.examId === examId && s.status === 'evaluated')
        : answerSheets.filter(s => s.status === 'evaluated');

    const ranges = [
        { range: '0-10%', min: 0, max: 10, count: 0 },
        { range: '11-20%', min: 11, max: 20, count: 0 },
        { range: '21-30%', min: 21, max: 30, count: 0 },
        { range: '31-40%', min: 31, max: 40, count: 0 },
        { range: '41-50%', min: 41, max: 50, count: 0 },
        { range: '51-60%', min: 51, max: 60, count: 0 },
        { range: '61-70%', min: 61, max: 70, count: 0 },
        { range: '71-80%', min: 71, max: 80, count: 0 },
        { range: '81-90%', min: 81, max: 90, count: 0 },
        { range: '91-100%', min: 91, max: 100, count: 0 },
    ];

    sheets.forEach(s => {
        const pct = Math.round((s.marks / s.totalMarks) * 100);
        const bucket = ranges.find(r => pct >= r.min && pct <= r.max);
        if (bucket) bucket.count++;
    });

    return ranges;
}
