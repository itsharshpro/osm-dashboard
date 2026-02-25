import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getExams, getAnswerSheets, getEvaluators, getCandidates, updateExam, uploadAnswerSheets, assignEvaluatorsToExam, addSubjectToExam, deleteSubject, SHIFTS } from '../../data/mockData';
import DataTable from '../../components/ui/DataTable';
import StatsCard from '../../components/ui/StatsCard';
import Modal from '../../components/ui/Modal';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import { ArrowLeft, FileText, Users, CheckCircle, Clock, Upload, UserPlus, Eye, Plus, Trash2, BookOpen, Shield, QrCode, EyeOff } from 'lucide-react';

const COLORS = ['#6366F1', '#10B981', '#F59E0B', '#F43F5E', '#0EA5E9', '#8B5CF6'];

const chartTooltip = {
    borderRadius: 14, border: '1px solid #E2E8F0',
    boxShadow: '0 4px 16px rgba(0,0,0,0.08)', background: '#FFFFFF',
};

const defaultSubjectForm = { subjectName: '', subjectCode: '', maxMarks: '', date: '', shift: 'Morning' };

export default function ExamDetail() {
    const { examId } = useParams();
    const navigate = useNavigate();
    const exam = getExams().find(e => e.id === examId);
    const [tab, setTab] = useState('overview');
    const [showUpload, setShowUpload] = useState(false);
    const [showAssign, setShowAssign] = useState(false);
    const [showAddCandidate, setShowAddCandidate] = useState(false);
    const [showAddSubject, setShowAddSubject] = useState(false);
    const [subjectForm, setSubjectForm] = useState({ ...defaultSubjectForm });
    const [uploadConfig, setUploadConfig] = useState({ qrTracking: true, identityMasking: true, qualityCheck: true });
    const [, forceUpdate] = useState(0);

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

    const tabs = ['overview', 'subjects', 'candidates', 'sheets', 'evaluators', 'statistics'];

    const statusStyle = {
        evaluated: { bg: '#ECFDF5', text: '#059669', border: '#A7F3D0' },
        'in-progress': { bg: '#FFF7ED', text: '#EA580C', border: '#FED7AA' },
        pending: { bg: '#FFF1F2', text: '#E11D48', border: '#FECDD3' },
    };

    const handleAddSubject = (e) => {
        e.preventDefault();
        addSubjectToExam(examId, { ...subjectForm, maxMarks: +subjectForm.maxMarks });
        setSubjectForm({ ...defaultSubjectForm });
        setShowAddSubject(false);
        forceUpdate(n => n + 1);
    };

    const handleDeleteSubject = (subId) => {
        if (confirm('Delete this subject?')) {
            deleteSubject(examId, subId);
            forceUpdate(n => n + 1);
        }
    };

    const currentExam = getExams().find(e => e.id === examId);

    return (
        <div className="space-y-5">
            {/* Back Button */}
            <button onClick={() => navigate('/exams')} className="lux-btn-ghost px-3 py-2 text-xs flex items-center gap-1.5">
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Exams
            </button>

            {/* Header */}
            <div className="lux-card p-6">
                <div className="flex items-start justify-between">
                    <div>
                        <h2 className="text-xl font-extrabold text-text-primary tracking-tight">{exam.subject}</h2>
                        <p className="text-sm text-text-muted mt-1">{exam.course} • {exam.semester} • {exam.date}</p>
                        <div className="flex items-center gap-2 mt-2">
                            <span className="lux-badge" style={{ background: '#F5F3FF', color: '#7C3AED', border: '1px solid #DDD6FE' }}>{exam.examType || 'University'}</span>
                            <span className="lux-badge" style={{ background: '#EFF6FF', color: '#2563EB', border: '1px solid #BFDBFE' }}>{exam.evaluationModel || 'Single'}</span>
                            <span className="lux-badge" style={{ background: '#FFF7ED', color: '#EA580C', border: '1px solid #FED7AA' }}>{exam.markingPattern || 'Absolute'}</span>
                        </div>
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
                    <div className="lux-progress h-2.5"><div className="lux-progress-bar" style={{ width: `${pct}%` }} /></div>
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
                            <h3 className="text-sm font-bold text-text-primary mb-4">Exam Configuration</h3>
                            <div className="space-y-3">
                                {[
                                    ['Subject', exam.subject],
                                    ['Course', exam.course],
                                    ['Semester', exam.semester],
                                    ['Date', exam.date],
                                    ['Total Marks', exam.totalMarks],
                                    ['Passing Marks', exam.passingMarks],
                                    ['Conducting Body', exam.conductingBody || '—'],
                                    ['Exam Type', exam.examType || '—'],
                                    ['Evaluation Model', exam.evaluationModel || '—'],
                                    ['Marking Pattern', exam.markingPattern || '—'],
                                ].map(([label, val]) => (
                                    <div key={label} className="flex items-center justify-between py-2 border-b border-border-light last:border-0">
                                        <span className="text-xs text-text-muted">{label}</span>
                                        <span className="text-sm font-semibold text-text-primary">{val}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="space-y-5">
                            <div className="lux-card p-6">
                                <h3 className="text-sm font-bold text-text-primary mb-3">Moderation Rules</h3>
                                <p className="text-xs text-text-secondary leading-relaxed">{exam.moderationRules || 'No moderation rules configured.'}</p>
                            </div>
                            <div className="lux-card p-6">
                                <h3 className="text-sm font-bold text-text-primary mb-3">Re-Evaluation Policy</h3>
                                <p className="text-xs text-text-secondary leading-relaxed">{exam.reEvalPolicy || 'No re-evaluation policy configured.'}</p>
                            </div>
                            <div className="lux-card p-6">
                                <h3 className="text-sm font-bold text-text-primary mb-3">Result Processing Rules</h3>
                                <p className="text-xs text-text-secondary leading-relaxed">{exam.resultProcessingRules || 'Default processing.'}</p>
                            </div>
                        </div>
                    </div>
                )}

                {tab === 'subjects' && (
                    <div className="lux-card p-5">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-sm font-bold text-text-primary flex items-center gap-2">
                                <BookOpen className="w-4 h-4 text-primary" /> {(currentExam?.subjects || []).length} Subjects
                            </h3>
                            <button onClick={() => setShowAddSubject(true)} className="lux-btn px-3 py-2 text-xs flex items-center gap-1.5">
                                <Plus className="w-3.5 h-3.5" /> Add Subject
                            </button>
                        </div>
                        <DataTable
                            columns={[
                                {
                                    header: 'Subject', accessor: 'subjectName', render: r => (
                                        <div>
                                            <p className="text-sm font-semibold text-text-primary">{r.subjectName}</p>
                                            <p className="text-[10px] text-text-muted font-mono">{r.subjectCode}</p>
                                        </div>
                                    )
                                },
                                { header: 'Max Marks', accessor: 'maxMarks', render: r => <span className="text-xs font-bold">{r.maxMarks}</span> },
                                { header: 'Date', accessor: 'date', render: r => <span className="text-xs">{r.date}</span> },
                                {
                                    header: 'Shift', accessor: 'shift', render: r => (
                                        <span className="lux-badge" style={{
                                            background: r.shift === 'Morning' ? '#FFF7ED' : r.shift === 'Afternoon' ? '#EFF6FF' : '#F5F3FF',
                                            color: r.shift === 'Morning' ? '#EA580C' : r.shift === 'Afternoon' ? '#2563EB' : '#7C3AED',
                                            border: `1px solid ${r.shift === 'Morning' ? '#FED7AA' : r.shift === 'Afternoon' ? '#BFDBFE' : '#DDD6FE'}`,
                                        }}>{r.shift}</span>
                                    )
                                },
                                {
                                    header: 'Question Paper', accessor: 'questionPaperUploaded', render: r => (
                                        <span className={`text-xs font-semibold ${r.questionPaperUploaded ? 'text-accent-emerald' : 'text-text-muted'}`}>
                                            {r.questionPaperUploaded ? '✓ Uploaded' : '— Not uploaded'}
                                        </span>
                                    )
                                },
                                {
                                    header: 'Rubric', accessor: 'markingSchemeUploaded', render: r => (
                                        <span className={`text-xs font-semibold ${r.markingSchemeUploaded ? 'text-accent-emerald' : 'text-text-muted'}`}>
                                            {r.markingSchemeUploaded ? '✓ Uploaded' : '— Not uploaded'}
                                        </span>
                                    )
                                },
                            ]}
                            data={currentExam?.subjects || []}
                            actions={row => (
                                <button onClick={() => handleDeleteSubject(row.id)} className="p-1.5 rounded-lg hover:bg-red-50 transition-colors duration-150">
                                    <Trash2 className="w-3.5 h-3.5 text-accent-rose" />
                                </button>
                            )}
                        />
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
                                            <div className="w-8 h-8 rounded-xl flex items-center justify-center text-[10px] font-bold text-white" style={{ background: '#6366F1' }}>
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
                                {
                                    header: 'Identity', accessor: 'identityMasked', render: r => (
                                        <span className="text-xs">{r.identityMasked ? '🔒 Masked' : '👁 Visible'}</span>
                                    )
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
                                {
                                    header: 'QR', accessor: 'qrCode', render: r => <span className="text-[10px] font-mono text-text-muted">{r.qrCode}</span>
                                },
                                {
                                    header: 'Quality', accessor: 'qualityScore', render: r => (
                                        <div className="flex items-center gap-1.5">
                                            <div className="w-8 lux-progress h-[4px]">
                                                <div className="lux-progress-bar" style={{ width: `${r.qualityScore}%`, background: r.qualityScore >= 90 ? '#10B981' : r.qualityScore >= 75 ? '#F59E0B' : '#F43F5E', boxShadow: 'none' }} />
                                            </div>
                                            <span className="text-[10px] font-bold">{r.qualityScore}%</span>
                                        </div>
                                    )
                                },
                                {
                                    header: 'Integrity', accessor: 'integrityStatus', render: r => (
                                        <span className="lux-badge" style={{
                                            background: r.integrityStatus === 'valid' ? '#ECFDF5' : '#FFF1F2',
                                            color: r.integrityStatus === 'valid' ? '#059669' : '#E11D48',
                                            border: `1px solid ${r.integrityStatus === 'valid' ? '#A7F3D0' : '#FECDD3'}`,
                                        }}>{r.integrityStatus}</span>
                                    )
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
                                            <div className="w-8 h-8 rounded-xl flex items-center justify-center text-[10px] font-bold text-white" style={{ background: '#6366F1' }}>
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
                            data={allEvaluators.filter(ev => exam.assignedEvaluators?.includes(ev.id))}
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

            {/* Enhanced Upload Modal */}
            <Modal isOpen={showUpload} onClose={() => setShowUpload(false)} title="Upload Answer Sheets">
                <div className="space-y-5">
                    <div className="text-center py-6">
                        <div className="w-20 h-20 mx-auto rounded-3xl border-2 border-dashed border-border flex items-center justify-center mb-4" style={{ background: '#F8FAFC' }}>
                            <Upload className="w-8 h-8 text-text-muted" />
                        </div>
                        <p className="text-sm text-text-secondary mb-1">Drop files here or click to browse</p>
                        <p className="text-xs text-text-muted">Supports PDF, JPG, PNG</p>
                    </div>
                    {/* Upload Configuration */}
                    <div className="p-4 rounded-2xl space-y-3" style={{ background: '#F8FAFC', border: '1px solid #E2E8F0' }}>
                        <p className="text-[10px] font-bold text-text-muted uppercase tracking-wider">Upload Configuration</p>
                        <label className="flex items-center gap-3 cursor-pointer">
                            <input type="checkbox" checked={uploadConfig.qrTracking} onChange={e => setUploadConfig({ ...uploadConfig, qrTracking: e.target.checked })} className="w-4 h-4 rounded accent-primary" />
                            <div className="flex items-center gap-1.5"><QrCode className="w-3.5 h-3.5 text-primary" /><span className="text-xs font-medium">QR/Barcode Tracking</span></div>
                        </label>
                        <label className="flex items-center gap-3 cursor-pointer">
                            <input type="checkbox" checked={uploadConfig.identityMasking} onChange={e => setUploadConfig({ ...uploadConfig, identityMasking: e.target.checked })} className="w-4 h-4 rounded accent-primary" />
                            <div className="flex items-center gap-1.5"><EyeOff className="w-3.5 h-3.5 text-primary" /><span className="text-xs font-medium">Identity Masking (Blind Evaluation)</span></div>
                        </label>
                        <label className="flex items-center gap-3 cursor-pointer">
                            <input type="checkbox" checked={uploadConfig.qualityCheck} onChange={e => setUploadConfig({ ...uploadConfig, qualityCheck: e.target.checked })} className="w-4 h-4 rounded accent-primary" />
                            <div className="flex items-center gap-1.5"><Shield className="w-3.5 h-3.5 text-primary" /><span className="text-xs font-medium">Quality & Integrity Validation</span></div>
                        </label>
                    </div>
                    <div className="flex justify-center gap-3">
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
                            <div className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold text-white" style={{ background: '#6366F1' }}>
                                {ev.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                            </div>
                            <div className="flex-1">
                                <p className="text-sm font-medium text-text-primary">{ev.name}</p>
                                <p className="text-[10px] text-text-muted">{ev.specialization}</p>
                            </div>
                            <span className="lux-badge" style={{ background: '#F5F3FF', color: '#7C3AED', border: '1px solid #DDD6FE', fontSize: '9px' }}>
                                {ev.evaluatorRole?.replace('_', ' ') || 'Examiner'}
                            </span>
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

            {/* Add Subject Modal */}
            <Modal isOpen={showAddSubject} onClose={() => setShowAddSubject(false)} title="Add Subject">
                <form onSubmit={handleAddSubject} className="space-y-3.5">
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-semibold text-text-secondary mb-1.5">Subject Name</label>
                            <input value={subjectForm.subjectName} onChange={e => setSubjectForm({ ...subjectForm, subjectName: e.target.value })} className="lux-input w-full px-3.5 py-2.5 text-sm" required />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-text-secondary mb-1.5">Subject Code</label>
                            <input value={subjectForm.subjectCode} onChange={e => setSubjectForm({ ...subjectForm, subjectCode: e.target.value })} className="lux-input w-full px-3.5 py-2.5 text-sm" required />
                        </div>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                        <div>
                            <label className="block text-xs font-semibold text-text-secondary mb-1.5">Max Marks</label>
                            <input type="number" value={subjectForm.maxMarks} onChange={e => setSubjectForm({ ...subjectForm, maxMarks: e.target.value })} className="lux-input w-full px-3.5 py-2.5 text-sm" required />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-text-secondary mb-1.5">Date</label>
                            <input type="date" value={subjectForm.date} onChange={e => setSubjectForm({ ...subjectForm, date: e.target.value })} className="lux-input w-full px-3.5 py-2.5 text-sm" required />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-text-secondary mb-1.5">Shift</label>
                            <select value={subjectForm.shift} onChange={e => setSubjectForm({ ...subjectForm, shift: e.target.value })} className="lux-input w-full px-3.5 py-2.5 text-sm">
                                {SHIFTS.map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                        </div>
                    </div>
                    <div className="p-3 rounded-xl" style={{ background: '#F8FAFC', border: '1px solid #E2E8F0' }}>
                        <p className="text-[10px] font-bold text-text-muted uppercase tracking-wider mb-2">File Uploads (Simulated)</p>
                        <div className="grid grid-cols-2 gap-3">
                            <label className="flex items-center gap-2 px-3 py-2 rounded-lg border border-dashed border-border text-xs text-text-muted cursor-pointer hover:bg-white transition-colors">
                                <Upload className="w-3.5 h-3.5" /> Question Paper
                            </label>
                            <label className="flex items-center gap-2 px-3 py-2 rounded-lg border border-dashed border-border text-xs text-text-muted cursor-pointer hover:bg-white transition-colors">
                                <Upload className="w-3.5 h-3.5" /> Marking Scheme
                            </label>
                        </div>
                    </div>
                    <div className="flex justify-end gap-3 pt-3">
                        <button type="button" onClick={() => setShowAddSubject(false)} className="lux-btn-ghost px-4 py-2.5 text-sm">Cancel</button>
                        <button type="submit" className="lux-btn px-4 py-2.5 text-sm">Add Subject</button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
