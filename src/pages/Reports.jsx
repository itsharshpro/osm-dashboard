import { useState, useMemo } from 'react';
import { getExams, getAnswerSheets, getEvaluators, getCandidates, getStats, getEvaluatorProgress, getSubjectWiseResults, getCourseWiseResults } from '../data/mockData';
import DataTable from '../components/ui/DataTable';
import { ClipboardList, Download, FileBarChart, Users, UserCheck, BookOpen, TrendingUp, Award } from 'lucide-react';

const reportTypes = [
    { id: 'exam-summary', label: 'Exam Summary', icon: FileBarChart, description: 'Overview of all exams with evaluation status' },
    { id: 'evaluator-performance', label: 'Evaluator Performance', icon: UserCheck, description: 'Performance metrics for each evaluator' },
    { id: 'candidate-transcript', label: 'Candidate Transcripts', icon: Users, description: 'Individual candidate marks across exams' },
    { id: 'subject-analysis', label: 'Subject Analysis', icon: BookOpen, description: 'Subject-wise performance analysis' },
    { id: 'pass-fail', label: 'Pass/Fail Summary', icon: Award, description: 'Pass/fail statistics across courses' },
    { id: 'progress-report', label: 'Evaluation Progress', icon: TrendingUp, description: 'Current evaluation progress report' },
];

const statusStyle = {
    active: { bg: '#ECFDF5', text: '#059669', border: '#A7F3D0' },
    completed: { bg: '#EEF2FF', text: '#6366F1', border: '#C7D2FE' },
    draft: { bg: '#F8FAFC', text: '#64748B', border: '#E2E8F0' },
};

export default function Reports() {
    const [selectedReport, setSelectedReport] = useState(null);
    const [generated, setGenerated] = useState(false);
    const exams = getExams();
    const stats = getStats();

    const handleGenerate = (id) => { setSelectedReport(id); setGenerated(true); };

    const renderReport = () => {
        if (!generated || !selectedReport) return null;
        switch (selectedReport) {
            case 'exam-summary':
                return <DataTable columns={[
                    { header: 'Exam', accessor: 'subject', render: r => <div><p className="text-sm font-semibold">{r.subject}</p><p className="text-[10px] text-text-muted">{r.course}</p></div> },
                    { header: 'Date', accessor: 'date', render: r => <span className="text-xs">{r.date}</span> },
                    { header: 'Status', accessor: 'status', render: r => { const s = statusStyle[r.status] || statusStyle.draft; return <span className="lux-badge" style={{ background: s.bg, color: s.text, border: `1px solid ${s.border}` }}>{r.status}</span>; } },
                    { header: 'Candidates', accessor: 'candidateCount' },
                    { header: 'Evaluated', accessor: 'evaluatedCount' },
                    { header: 'Progress', accessor: 'evaluatedCount', render: r => { const pct = r.candidateCount > 0 ? Math.round((r.evaluatedCount / r.candidateCount) * 100) : 0; return <span className="font-bold">{pct}%</span>; } },
                ]} data={exams} />;
            case 'evaluator-performance':
                return <DataTable columns={[
                    { header: 'Evaluator', accessor: 'name' },
                    { header: 'Specialization', accessor: 'specialization', render: r => <span className="text-xs">{r.specialization}</span> },
                    { header: 'Assigned', accessor: 'assigned', render: r => <span className="font-bold">{r.assigned}</span> },
                    { header: 'Evaluated', accessor: 'evaluated', render: r => <span className="font-bold text-accent-emerald">{r.evaluated}</span> },
                    { header: 'Pending', accessor: 'pending', render: r => <span className="font-bold text-accent-rose">{r.pending}</span> },
                    {
                        header: 'Completion', accessor: 'percentage', render: r => (
                            <div className="flex items-center gap-2"><div className="w-14 lux-progress h-[5px]"><div className="lux-progress-bar" style={{ width: `${r.percentage}%` }} /></div><span className="text-xs font-bold">{r.percentage}%</span></div>
                        )
                    },
                ]} data={getEvaluatorProgress()} />;
            case 'candidate-transcript':
                const sheets = getAnswerSheets().filter(s => s.status === 'evaluated');
                const map = {};
                sheets.forEach(s => { if (!map[s.candidateId]) map[s.candidateId] = { candidateName: s.candidateName, rollNo: s.rollNo, exams: 0, totalMarks: 0, totalObtained: 0 }; map[s.candidateId].exams++; map[s.candidateId].totalMarks += s.totalMarks; map[s.candidateId].totalObtained += (s.marks || 0); });
                const tData = Object.values(map).map(c => ({ ...c, id: c.rollNo, percentage: c.totalMarks > 0 ? Math.round((c.totalObtained / c.totalMarks) * 100) : 0 }));
                return <DataTable columns={[
                    { header: 'Roll No', accessor: 'rollNo', render: r => <span className="font-mono text-xs font-bold">{r.rollNo}</span> },
                    { header: 'Name', accessor: 'candidateName' },
                    { header: 'Exams', accessor: 'exams', render: r => <span className="font-bold">{r.exams}</span> },
                    { header: 'Obtained', accessor: 'totalObtained', render: r => <span className="font-bold">{r.totalObtained}/{r.totalMarks}</span> },
                    { header: '%', accessor: 'percentage', render: r => <span className="font-bold">{r.percentage}%</span> },
                ]} data={tData} pageSize={12} />;
            case 'subject-analysis':
                return <DataTable columns={[
                    { header: 'Subject', accessor: 'subject' },
                    { header: 'Students', accessor: 'count' },
                    { header: 'Avg', accessor: 'average', render: r => <span className="font-bold">{r.average}</span> },
                    { header: 'Passed', accessor: 'passed', render: r => <span className="text-accent-emerald font-bold">{r.passed}</span> },
                    { header: 'Failed', accessor: 'failed', render: r => <span className="text-accent-rose font-bold">{r.failed}</span> },
                    { header: 'Pass Rate', accessor: 'passRate', render: r => <span className="font-bold">{r.passRate}%</span> },
                ]} data={getSubjectWiseResults()} />;
            case 'pass-fail':
                return <DataTable columns={[
                    { header: 'Course', accessor: 'course' },
                    { header: 'Students', accessor: 'totalStudents', render: r => <span className="font-bold">{r.totalStudents}</span> },
                    { header: 'Passed', accessor: 'passed', render: r => <span className="text-accent-emerald font-bold">{r.passed}</span> },
                    { header: 'Failed', accessor: 'failed', render: r => <span className="text-accent-rose font-bold">{r.failed}</span> },
                    { header: 'Pass Rate', accessor: 'passRate', render: r => <span className="font-bold">{r.passRate}%</span> },
                ]} data={getCourseWiseResults()} />;
            case 'progress-report':
                return (
                    <div className="space-y-5">
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                            {[
                                { label: 'Total Sheets', value: stats.totalSheets },
                                { label: 'Evaluated', value: stats.evaluatedSheets },
                                { label: 'In Progress', value: stats.inProgressSheets },
                                { label: 'Pending', value: stats.pendingSheets },
                            ].map(s => (
                                <div key={s.label} className="lux-card p-4 text-center">
                                    <p className="text-2xl font-extrabold text-primary">{s.value}</p>
                                    <p className="text-[10px] text-text-muted mt-1 uppercase tracking-wider font-bold">{s.label}</p>
                                </div>
                            ))}
                        </div>
                        <div>
                            <div className="flex justify-between text-xs mb-2">
                                <span className="font-medium text-text-secondary">Overall Progress</span>
                                <span className="font-extrabold text-primary">{stats.evaluationPercentage}%</span>
                            </div>
                            <div className="lux-progress h-3">
                                <div className="lux-progress-bar" style={{ width: `${stats.evaluationPercentage}%` }} />
                            </div>
                        </div>
                    </div>
                );
            default: return null;
        }
    };

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {reportTypes.map(r => (
                    <div key={r.id} onClick={() => handleGenerate(r.id)}
                        className={`lux-card lux-card-interactive p-5 ${selectedReport === r.id ? 'ring-2 ring-primary ring-offset-2' : ''}`}>
                        <div className="flex items-start gap-3.5">
                            <div className="w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0"
                                style={{ background: '#EEF2FF', border: '1.5px solid #C7D2FE', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.8)' }}>
                                <r.icon className="w-5 h-5 text-primary" />
                            </div>
                            <div>
                                <p className="text-sm font-bold text-text-primary">{r.label}</p>
                                <p className="text-[11px] text-text-muted mt-0.5 leading-relaxed">{r.description}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {generated && selectedReport && (
                <div className="lux-card p-5 animate-fade-up">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-sm font-bold text-text-primary">{reportTypes.find(r => r.id === selectedReport)?.label}</h3>
                        <button className="lux-btn-ghost px-3 py-2 text-xs flex items-center gap-1.5">
                            <Download className="w-3.5 h-3.5" /> Download
                        </button>
                    </div>
                    {renderReport()}
                </div>
            )}
        </div>
    );
}
