import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getExams, getAnswerSheets, getEvaluators, getCandidates, updateExam, uploadAnswerSheets, assignEvaluatorsToExam } from '../../data/mockData';
import DataTable from '../../components/ui/DataTable';
import StatsCard from '../../components/ui/StatsCard';
import Modal from '../../components/ui/Modal';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import { ArrowLeft, FileText, Users, CheckCircle, Clock, Upload, UserPlus, Eye } from 'lucide-react';

const COLORS = ['#6366F1', '#10B981', '#F59E0B', '#F43F5E', '#0EA5E9', '#8B5CF6'];

const chartTooltip = {
    borderRadius: 14, border: '1px solid #E2E8F0',
    boxShadow: '0 4px 16px rgba(0,0,0,0.08)', background: '#FFFFFF',
};

export default function ExamDetail() {
    const { examId } = useParams();
    const navigate = useNavigate();
    const exam = getExams().find(e => e.id === examId);
    const [tab, setTab] = useState('overview');
    const [showUpload, setShowUpload] = useState(false);
    const [showAssign, setShowAssign] = useState(false);
    const [showAddCandidate, setShowAddCandidate] = useState(false);

    const sheets = useMemo(() => getAnswerSheets(examId), [examId]);
    const allEvaluators = getEvaluators();
    const allCandidates = getCandidates();

    if (!exam) return <div className="p-8 text-center text-text-muted">Exam not found</div>;

    const evaluated = sheets.filter(s => s.status === 'evaluated');
    const pending = sheets.filter(s => s.status === 'pending');
    const inProgress = sheets.filter(s => s.status === 'in-progress');
    const pct = sheets.length > 0 ? Math.round((evaluated.length / sheets.length) * 100) : 0;

    const marksDistribution = useMemo(() => {
        const ranges = ['0-20', '21-40', '41-60', '61-80', '81-100'];
        return ranges.map(range => {
            const [min, max] = range.split('-').map(Number);
            const count = evaluated.filter(s => {
                const p = (s.marks / s.totalMarks) * 100;
                return p >= min && p <= max;
            }).length;
            return { range, count };
        });
    }, [evaluated]);

    const tabs = ['overview', 'candidates', 'sheets', 'evaluators', 'statistics'];

    const statusStyle = {
        evaluated: { bg: '#ECFDF5', text: '#059669', border: '#A7F3D0' },
        'in-progress': { bg: '#FFF7ED', text: '#EA580C', border: '#FED7AA' },
        pending: { bg: '#FFF1F2', text: '#E11D48', border: '#FECDD3' },
    };

    return (
        <div className="space-y-5">
            {/* Back Button */}
            <button onClick={() => navigate('/exams')}
                className="lux-btn-ghost px-3 py-2 text-xs flex items-center gap-1.5">
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Exams
            </button>

            {/* Header */}
            <div className="lux-card p-6">
                <div className="flex items-start justify-between">
                    <div>
                        <h2 className="text-xl font-extrabold text-text-primary tracking-tight">{exam.subject}</h2>
                        <p className="text-sm text-text-muted mt-1">{exam.course} • {exam.semester} • {exam.date}</p>
                    </div>
                    <span className="lux-badge" style={{
                        background: statusStyle[exam.status]?.bg || '#F8FAFC',
                        color: statusStyle[exam.status]?.text || '#64748B',
                        border: `1px solid ${statusStyle[exam.status]?.border || '#E2E8F0'}`,
                    }}>
                        {exam.status}
                    </span>
                </div>
                <div className="mt-5">
                    <div className="flex items-center justify-between text-xs mb-2">
                        <span className="text-text-muted">Evaluation Progress</span>
                        <span className="font-bold text-primary">{pct}%</span>
                    </div>
                    <div className="lux-progress h-2.5">
                        <div className="lux-progress-bar" style={{ width: `${pct}%` }} />
                    </div>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <StatsCard icon={FileText} label="Total Sheets" value={sheets.length} color="purple" />
                <StatsCard icon={CheckCircle} label="Evaluated" value={evaluated.length} color="emerald" />
                <StatsCard icon={Clock} label="In Progress" value={inProgress.length} color="amber" />
                <StatsCard icon={Users} label="Pending" value={pending.length} color="rose" />
            </div>

            {/* Tabs */}
            <div className="lux-segmented">
                {tabs.map(t => (
                    <button key={t} onClick={() => setTab(t)} className={t === tab ? 'active' : ''}>
                        {t.charAt(0).toUpperCase() + t.slice(1)}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            <div className="animate-fade-up">
                {tab === 'overview' && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                        <div className="lux-card p-6">
                            <h3 className="text-sm font-bold text-text-primary mb-4">Exam Details</h3>
                            <div className="space-y-3">
                                {[
                                    ['Subject', exam.subject],
                                    ['Course', exam.course],
                                    ['Semester', exam.semester],
                                    ['Date', exam.date],
                                    ['Total Marks', exam.totalMarks],
                                    ['Passing Marks', exam.passingMarks],
                                ].map(([label, val]) => (
                                    <div key={label} className="flex items-center justify-between py-2 border-b border-border-light last:border-0">
                                        <span className="text-xs text-text-muted">{label}</span>
                                        <span className="text-sm font-semibold text-text-primary">{val}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="lux-card p-6">
                            <h3 className="text-sm font-bold text-text-primary mb-4">Marks Distribution</h3>
                            <ResponsiveContainer width="100%" height={220}>
                                <BarChart data={marksDistribution}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                                    <XAxis dataKey="range" tick={{ fontSize: 10, fill: '#94A3B8' }} />
                                    <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} />
                                    <Tooltip contentStyle={chartTooltip} />
                                    <Bar dataKey="count" radius={[8, 8, 0, 0]} barSize={28}>
                                        {marksDistribution.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                )}

                {tab === 'candidates' && (
                    <div className="lux-card p-5">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-sm font-bold text-text-primary">{exam.candidateCount} Candidates</h3>
                            <button onClick={() => setShowAddCandidate(true)} className="lux-btn px-3 py-2 text-xs flex items-center gap-1.5">
                                <UserPlus className="w-3.5 h-3.5" /> Add
                            </button>
                        </div>
                        <DataTable
                            columns={[
                                {
                                    header: 'Candidate', accessor: 'candidateName', render: r => (
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-8 h-8 rounded-xl flex items-center justify-center text-[10px] font-bold text-white"
                                                style={{ background: '#6366F1' }}>
                                                {r.candidateName?.split(' ').map(n => n[0]).join('').slice(0, 2)}
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-text-primary">{r.candidateName}</p>
                                                <p className="text-[10px] text-text-muted">{r.rollNo}</p>
                                            </div>
                                        </div>
                                    )
                                },
                                {
                                    header: 'Status', accessor: 'status', render: r => {
                                        const s = statusStyle[r.status] || statusStyle.pending;
                                        return <span className="lux-badge" style={{ background: s.bg, color: s.text, border: `1px solid ${s.border}` }}>{r.status}</span>;
                                    }
                                },
                                {
                                    header: 'Marks', accessor: 'marks', render: r =>
                                        r.status === 'evaluated' ? <span className="font-bold text-sm">{r.marks}/{r.totalMarks}</span> : <span className="text-text-muted text-xs">—</span>
                                },
                            ]}
                            data={sheets}
                        />
                    </div>
                )}

                {tab === 'sheets' && (
                    <div className="lux-card p-5">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-sm font-bold text-text-primary">Answer Sheets</h3>
                            <button onClick={() => setShowUpload(true)} className="lux-btn px-3 py-2 text-xs flex items-center gap-1.5">
                                <Upload className="w-3.5 h-3.5" /> Upload
                            </button>
                        </div>
                        <DataTable
                            columns={[
                                { header: 'Roll No', accessor: 'rollNo', render: r => <span className="font-mono text-xs font-semibold">{r.rollNo}</span> },
                                { header: 'Name', accessor: 'candidateName' },
                                {
                                    header: 'Status', accessor: 'status', render: r => {
                                        const s = statusStyle[r.status] || statusStyle.pending;
                                        return <span className="lux-badge" style={{ background: s.bg, color: s.text, border: `1px solid ${s.border}` }}>{r.status}</span>;
                                    }
                                },
                                { header: 'Evaluator', accessor: 'evaluatorName', render: r => r.evaluatorName || <span className="text-text-muted text-xs">Not assigned</span> },
                                {
                                    header: 'Marks', accessor: 'marks', render: r =>
                                        r.status === 'evaluated' ? <span className="font-bold">{r.marks}/{r.totalMarks}</span> : <span className="text-text-muted text-xs">—</span>
                                },
                            ]}
                            data={sheets}
                        />
                    </div>
                )}

                {tab === 'evaluators' && (
                    <div className="lux-card p-5">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-sm font-bold text-text-primary">Assigned Evaluators</h3>
                            <button onClick={() => setShowAssign(true)} className="lux-btn px-3 py-2 text-xs flex items-center gap-1.5">
                                <UserPlus className="w-3.5 h-3.5" /> Assign
                            </button>
                        </div>
                        <DataTable
                            columns={[
                                {
                                    header: 'Evaluator', accessor: 'name', render: r => (
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-8 h-8 rounded-xl flex items-center justify-center text-[10px] font-bold text-white"
                                                style={{ background: '#6366F1' }}>
                                                {r.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-text-primary">{r.name}</p>
                                                <p className="text-[10px] text-text-muted">{r.specialization}</p>
                                            </div>
                                        </div>
                                    )
                                },
                                { header: 'Email', accessor: 'email', render: r => <span className="text-xs">{r.email}</span> },
                                { header: 'Total Evaluated', accessor: 'totalEvaluated', render: r => <span className="font-bold">{r.totalEvaluated}</span> },
                            ]}
                            data={allEvaluators.filter(ev => exam.evaluatorIds?.includes(ev.id))}
                        />
                    </div>
                )}

                {tab === 'statistics' && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                        <div className="lux-card p-6">
                            <h3 className="text-sm font-bold text-text-primary mb-4">Marks Distribution</h3>
                            <ResponsiveContainer width="100%" height={250}>
                                <BarChart data={marksDistribution}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                                    <XAxis dataKey="range" tick={{ fontSize: 10, fill: '#94A3B8' }} />
                                    <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} />
                                    <Tooltip contentStyle={chartTooltip} />
                                    <Bar dataKey="count" radius={[8, 8, 0, 0]} barSize={28}>
                                        {marksDistribution.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="lux-card p-6">
                            <h3 className="text-sm font-bold text-text-primary mb-5">Quick Stats</h3>
                            <div className="space-y-4">
                                {[
                                    { label: 'Average Marks', value: evaluated.length > 0 ? Math.round(evaluated.reduce((a, s) => a + (s.marks || 0), 0) / evaluated.length) : 0 },
                                    { label: 'Highest', value: evaluated.length > 0 ? Math.max(...evaluated.map(s => s.marks || 0)) : 0 },
                                    { label: 'Lowest', value: evaluated.length > 0 ? Math.min(...evaluated.map(s => s.marks || 0)) : 0 },
                                    { label: 'Pass Rate', value: `${evaluated.length > 0 ? Math.round(evaluated.filter(s => s.marks >= exam.passingMarks).length / evaluated.length * 100) : 0}%` },
                                ].map(s => (
                                    <div key={s.label} className="flex items-center justify-between py-3 border-b border-border-light last:border-0">
                                        <span className="text-sm text-text-muted">{s.label}</span>
                                        <span className="text-lg font-extrabold text-text-primary">{s.value}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Upload Modal */}
            <Modal isOpen={showUpload} onClose={() => setShowUpload(false)} title="Upload Answer Sheets">
                <div className="text-center py-8">
                    <div className="w-20 h-20 mx-auto rounded-3xl border-2 border-dashed border-border flex items-center justify-center mb-4"
                        style={{ background: '#F8FAFC' }}>
                        <Upload className="w-8 h-8 text-text-muted" />
                    </div>
                    <p className="text-sm text-text-secondary mb-1">Drop files here or click to browse</p>
                    <p className="text-xs text-text-muted">Supports PDF, JPG, PNG</p>
                    <div className="flex justify-center gap-3 mt-6">
                        <button onClick={() => setShowUpload(false)} className="lux-btn-ghost px-4 py-2.5 text-sm">Cancel</button>
                        <button onClick={() => { uploadAnswerSheets(examId); setShowUpload(false); }} className="lux-btn px-4 py-2.5 text-sm">Upload</button>
                    </div>
                </div>
            </Modal>

            {/* Assign Modal */}
            <Modal isOpen={showAssign} onClose={() => setShowAssign(false)} title="Assign Evaluator">
                <div className="space-y-2 max-h-[300px] overflow-y-auto">
                    {allEvaluators.map(ev => (
                        <button key={ev.id} onClick={() => { assignEvaluatorsToExam(examId, [ev.id]); setShowAssign(false); }}
                            className="w-full flex items-center gap-3 p-3 rounded-2xl hover:bg-canvas transition-colors duration-150 text-left">
                            <div className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold text-white"
                                style={{ background: '#6366F1' }}>
                                {ev.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                            </div>
                            <div>
                                <p className="text-sm font-medium text-text-primary">{ev.name}</p>
                                <p className="text-[10px] text-text-muted">{ev.specialization}</p>
                            </div>
                        </button>
                    ))}
                </div>
            </Modal>

            {/* Add Candidate Modal */}
            <Modal isOpen={showAddCandidate} onClose={() => setShowAddCandidate(false)} title="Add Candidate">
                <div className="space-y-2 max-h-[300px] overflow-y-auto">
                    {allCandidates.filter(c => !sheets.find(s => s.candidateId === c.id)).slice(0, 20).map(c => (
                        <button key={c.id} onClick={() => { uploadAnswerSheets(examId, 1); setShowAddCandidate(false); }}
                            className="w-full flex items-center gap-3 p-3 rounded-2xl hover:bg-canvas transition-colors duration-150 text-left">
                            <div className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold text-white"
                                style={{ background: `hsl(${c.name.charCodeAt(0) * 7}, 60%, 55%)` }}>
                                {c.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                            </div>
                            <div>
                                <p className="text-sm font-medium text-text-primary">{c.name}</p>
                                <p className="text-[10px] text-text-muted">{c.rollNo} • {c.course}</p>
                            </div>
                        </button>
                    ))}
                </div>
            </Modal>
        </div>
    );
}
