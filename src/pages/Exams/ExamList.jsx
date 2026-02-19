import { useState } from 'react';
import { getExams, addExam, deleteExam } from '../../data/mockData';
import DataTable from '../../components/ui/DataTable';
import Modal from '../../components/ui/Modal';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2, Eye, FileText } from 'lucide-react';

export default function ExamList() {
    const [exams, setExams] = useState(getExams());
    const [showAdd, setShowAdd] = useState(false);
    const [filter, setFilter] = useState('all');
    const [form, setForm] = useState({ subject: '', course: '', semester: '', date: '', totalMarks: '', passingMarks: '' });
    const navigate = useNavigate();

    const refresh = () => setExams(getExams());

    const handleAdd = (e) => {
        e.preventDefault();
        addExam({ ...form, totalMarks: +form.totalMarks, passingMarks: +form.passingMarks });
        refresh();
        setShowAdd(false);
        setForm({ subject: '', course: '', semester: '', date: '', totalMarks: '', passingMarks: '' });
    };

    const handleDelete = (id) => { if (confirm('Delete this exam?')) { deleteExam(id); refresh(); } };

    const filtered = filter === 'all' ? exams : exams.filter(e => e.status === filter);

    const statusStyle = {
        active: { bg: '#ECFDF5', text: '#059669', border: '#A7F3D0' },
        completed: { bg: '#EEF2FF', text: '#6366F1', border: '#C7D2FE' },
        draft: { bg: '#F8FAFC', text: '#64748B', border: '#E2E8F0' },
    };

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
                {['all', 'active', 'completed', 'draft'].map(f => (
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
                        { header: 'Date', accessor: 'date', render: r => <span className="text-xs text-text-secondary">{r.date}</span> },
                        {
                            header: 'Status', accessor: 'status', render: r => {
                                const s = statusStyle[r.status] || statusStyle.draft;
                                return (
                                    <span className="lux-badge" style={{ background: s.bg, color: s.text, border: `1px solid ${s.border}` }}>
                                        {r.status}
                                    </span>
                                );
                            }
                        },
                        { header: 'Candidates', accessor: 'candidateCount', render: r => <span className="text-xs font-semibold">{r.candidateCount}</span> },
                        {
                            header: 'Progress', accessor: 'evaluatedCount', render: r => {
                                const pct = r.candidateCount > 0 ? Math.round((r.evaluatedCount / r.candidateCount) * 100) : 0;
                                return (
                                    <div className="flex items-center gap-2.5">
                                        <div className="w-16 lux-progress h-[5px]">
                                            <div className="lux-progress-bar" style={{ width: `${pct}%` }} />
                                        </div>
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

            {/* Add Modal */}
            <Modal isOpen={showAdd} onClose={() => setShowAdd(false)} title="Create Examination">
                <form onSubmit={handleAdd} className="space-y-3.5">
                    <div>
                        <label className="block text-xs font-semibold text-text-secondary mb-1.5">Subject</label>
                        <input value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} className="lux-input w-full px-3.5 py-2.5 text-sm" required />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-semibold text-text-secondary mb-1.5">Course</label>
                            <input value={form.course} onChange={e => setForm({ ...form, course: e.target.value })} className="lux-input w-full px-3.5 py-2.5 text-sm" required />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-text-secondary mb-1.5">Semester</label>
                            <input value={form.semester} onChange={e => setForm({ ...form, semester: e.target.value })} className="lux-input w-full px-3.5 py-2.5 text-sm" />
                        </div>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                        <div>
                            <label className="block text-xs font-semibold text-text-secondary mb-1.5">Date</label>
                            <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} className="lux-input w-full px-3.5 py-2.5 text-sm" required />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-text-secondary mb-1.5">Total Marks</label>
                            <input type="number" value={form.totalMarks} onChange={e => setForm({ ...form, totalMarks: e.target.value })} className="lux-input w-full px-3.5 py-2.5 text-sm" required />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-text-secondary mb-1.5">Pass Marks</label>
                            <input type="number" value={form.passingMarks} onChange={e => setForm({ ...form, passingMarks: e.target.value })} className="lux-input w-full px-3.5 py-2.5 text-sm" required />
                        </div>
                    </div>
                    <div className="flex justify-end gap-3 pt-3">
                        <button type="button" onClick={() => setShowAdd(false)} className="lux-btn-ghost px-4 py-2.5 text-sm">Cancel</button>
                        <button type="submit" className="lux-btn px-4 py-2.5 text-sm">Create Exam</button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
