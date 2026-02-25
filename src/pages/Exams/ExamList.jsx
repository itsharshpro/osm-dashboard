import { useState } from 'react';
import { getExams, addExam, deleteExam, EXAM_TYPES, EVALUATION_MODELS, MARKING_PATTERNS } from '../../data/mockData';
import DataTable from '../../components/ui/DataTable';
import Modal from '../../components/ui/Modal';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2, Eye, FileText, ChevronRight, ChevronLeft } from 'lucide-react';

const defaultForm = {
    examName: '', conductingBody: '', examType: 'University', evaluationModel: 'Single',
    markingPattern: 'Absolute', subject: '', course: '', semester: '', date: '',
    totalMarks: '', passingMarks: '', moderationRules: '', reEvalPolicy: '', resultProcessingRules: '',
};

export default function ExamList() {
    const [exams, setExams] = useState(getExams());
    const [showAdd, setShowAdd] = useState(false);
    const [filter, setFilter] = useState('all');
    const [step, setStep] = useState(1);
    const [form, setForm] = useState({ ...defaultForm });
    const navigate = useNavigate();

    const refresh = () => setExams(getExams());

    const handleAdd = (e) => {
        e.preventDefault();
        addExam({ ...form, totalMarks: +form.totalMarks, passingMarks: +form.passingMarks, name: `${form.subject} Examination` });
        refresh();
        setShowAdd(false);
        setForm({ ...defaultForm });
        setStep(1);
    };

    const handleDelete = (id) => { if (confirm('Delete this exam?')) { deleteExam(id); refresh(); } };

    const filtered = filter === 'all' ? exams : exams.filter(e => e.status === filter);

    const statusStyle = {
        active: { bg: '#ECFDF5', text: '#059669', border: '#A7F3D0' },
        completed: { bg: '#EEF2FF', text: '#6366F1', border: '#C7D2FE' },
        upcoming: { bg: '#FFF7ED', text: '#EA580C', border: '#FED7AA' },
        draft: { bg: '#F8FAFC', text: '#64748B', border: '#E2E8F0' },
    };

    const f = (key) => (e) => setForm({ ...form, [key]: e.target.value });

    return (
        <div className="space-y-5">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-primary" />
                    <span className="text-sm font-semibold text-text-secondary">{exams.length} examinations</span>
                </div>
                <button onClick={() => setShowAdd(true)} className="lux-btn px-4 py-2.5 text-xs flex items-center gap-2">
                    <Plus className="w-3.5 h-3.5" /> Create Exam
                </button>
            </div>

            {/* Filters */}
            <div className="lux-segmented">
                {['all', 'active', 'completed', 'upcoming', 'draft'].map(f => (
                    <button key={f} onClick={() => setFilter(f)}
                        className={f === filter ? 'active' : ''}>
                        {f.charAt(0).toUpperCase() + f.slice(1)}
                    </button>
                ))}
            </div>

            {/* Table */}
            <div className="lux-card p-5">
                <DataTable
                    columns={[
                        {
                            header: 'Exam', accessor: 'subject', render: r => (
                                <div><p className="text-sm font-semibold text-text-primary">{r.subject}</p><p className="text-[10px] text-text-muted">{r.course} • {r.semester}</p></div>
                            )
                        },
                        {
                            header: 'Type', accessor: 'examType', render: r => (
                                <span className="lux-badge" style={{ background: '#F5F3FF', color: '#7C3AED', border: '1px solid #DDD6FE' }}>{r.examType || 'University'}</span>
                            )
                        },
                        { header: 'Date', accessor: 'date', render: r => <span className="text-xs text-text-secondary">{r.date}</span> },
                        {
                            header: 'Status', accessor: 'status', render: r => {
                                const s = statusStyle[r.status] || statusStyle.draft;
                                return <span className="lux-badge" style={{ background: s.bg, color: s.text, border: `1px solid ${s.border}` }}>{r.status}</span>;
                            }
                        },
                        {
                            header: 'Model', accessor: 'evaluationModel', render: r => (
                                <span className="text-xs font-medium text-text-secondary">{r.evaluationModel || 'Single'}</span>
                            )
                        },
                        { header: 'Candidates', accessor: 'candidateCount', render: r => <span className="text-xs font-semibold">{r.candidateCount}</span> },
                        {
                            header: 'Progress', accessor: 'evaluatedCount', render: r => {
                                const pct = r.candidateCount > 0 ? Math.round((r.evaluatedCount / r.candidateCount) * 100) : 0;
                                return (
                                    <div className="flex items-center gap-2.5">
                                        <div className="w-16 lux-progress h-[5px]"><div className="lux-progress-bar" style={{ width: `${pct}%` }} /></div>
                                        <span className="text-xs font-bold text-text-secondary">{pct}%</span>
                                    </div>
                                );
                            }
                        },
                    ]}
                    data={filtered}
                    actions={row => (
                        <div className="flex items-center gap-1">
                            <button onClick={() => navigate(`/exams/${row.id}`)}
                                className="p-1.5 rounded-lg hover:bg-primary-light transition-colors duration-150" title="View">
                                <Eye className="w-3.5 h-3.5 text-primary" />
                            </button>
                            <button onClick={() => handleDelete(row.id)}
                                className="p-1.5 rounded-lg hover:bg-red-50 transition-colors duration-150" title="Delete">
                                <Trash2 className="w-3.5 h-3.5 text-accent-rose" />
                            </button>
                        </div>
                    )}
                />
            </div>

            {/* Multi-Step Create Exam Modal */}
            <Modal isOpen={showAdd} onClose={() => { setShowAdd(false); setStep(1); }} title={`Create Examination — Step ${step} of 2`}>
                <form onSubmit={step === 2 ? handleAdd : (e) => { e.preventDefault(); setStep(2); }} className="space-y-3.5">
                    {step === 1 && (
                        <>
                            <div>
                                <label className="block text-xs font-semibold text-text-secondary mb-1.5">Exam Name</label>
                                <input value={form.examName} onChange={f('examName')} className="lux-input w-full px-3.5 py-2.5 text-sm" placeholder="e.g. B.Tech End-Term 2026" required />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-text-secondary mb-1.5">Conducting Body</label>
                                    <input value={form.conductingBody} onChange={f('conductingBody')} className="lux-input w-full px-3.5 py-2.5 text-sm" placeholder="e.g. Delhi University" required />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-text-secondary mb-1.5">Exam Type</label>
                                    <select value={form.examType} onChange={f('examType')} className="lux-input w-full px-3.5 py-2.5 text-sm">
                                        {EXAM_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                                    </select>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-text-secondary mb-1.5">Evaluation Model</label>
                                    <select value={form.evaluationModel} onChange={f('evaluationModel')} className="lux-input w-full px-3.5 py-2.5 text-sm">
                                        {EVALUATION_MODELS.map(m => <option key={m} value={m}>{m}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-text-secondary mb-1.5">Marking Pattern</label>
                                    <select value={form.markingPattern} onChange={f('markingPattern')} className="lux-input w-full px-3.5 py-2.5 text-sm">
                                        {MARKING_PATTERNS.map(p => <option key={p} value={p}>{p}</option>)}
                                    </select>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-text-secondary mb-1.5">Subject</label>
                                    <input value={form.subject} onChange={f('subject')} className="lux-input w-full px-3.5 py-2.5 text-sm" required />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-text-secondary mb-1.5">Course</label>
                                    <input value={form.course} onChange={f('course')} className="lux-input w-full px-3.5 py-2.5 text-sm" required />
                                </div>
                            </div>
                            <div className="grid grid-cols-3 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-text-secondary mb-1.5">Semester</label>
                                    <input value={form.semester} onChange={f('semester')} className="lux-input w-full px-3.5 py-2.5 text-sm" />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-text-secondary mb-1.5">Date</label>
                                    <input type="date" value={form.date} onChange={f('date')} className="lux-input w-full px-3.5 py-2.5 text-sm" required />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-text-secondary mb-1.5">Total Marks</label>
                                    <input type="number" value={form.totalMarks} onChange={f('totalMarks')} className="lux-input w-full px-3.5 py-2.5 text-sm" required />
                                </div>
                            </div>
                            <div className="flex justify-end pt-3">
                                <button type="submit" className="lux-btn px-4 py-2.5 text-sm flex items-center gap-1.5">
                                    Next <ChevronRight className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        </>
                    )}
                    {step === 2 && (
                        <>
                            <div>
                                <label className="block text-xs font-semibold text-text-secondary mb-1.5">Passing Marks</label>
                                <input type="number" value={form.passingMarks} onChange={f('passingMarks')} className="lux-input w-full px-3.5 py-2.5 text-sm" required />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-text-secondary mb-1.5">Moderation Rules</label>
                                <textarea value={form.moderationRules} onChange={f('moderationRules')} className="lux-input w-full px-3.5 py-2.5 text-sm" rows={2} placeholder="e.g. Apply ±5% if deviation > 10%" />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-text-secondary mb-1.5">Re-Evaluation Policy</label>
                                <textarea value={form.reEvalPolicy} onChange={f('reEvalPolicy')} className="lux-input w-full px-3.5 py-2.5 text-sm" rows={2} placeholder="e.g. Allow within 15 days" />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-text-secondary mb-1.5">Result Processing Rules</label>
                                <textarea value={form.resultProcessingRules} onChange={f('resultProcessingRules')} className="lux-input w-full px-3.5 py-2.5 text-sm" rows={2} placeholder="e.g. Auto-compile after all evaluated" />
                            </div>
                            <div className="flex justify-between pt-3">
                                <button type="button" onClick={() => setStep(1)} className="lux-btn-ghost px-4 py-2.5 text-sm flex items-center gap-1.5">
                                    <ChevronLeft className="w-3.5 h-3.5" /> Back
                                </button>
                                <div className="flex gap-3">
                                    <button type="button" onClick={() => { setShowAdd(false); setStep(1); }} className="lux-btn-ghost px-4 py-2.5 text-sm">Cancel</button>
                                    <button type="submit" className="lux-btn px-4 py-2.5 text-sm">Create Exam</button>
                                </div>
                            </div>
                        </>
                    )}
                </form>
            </Modal>
        </div>
    );
}
