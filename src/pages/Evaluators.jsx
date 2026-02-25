import { useState } from 'react';
import { getEvaluators, addEvaluator, deleteEvaluator, updateEvaluator, EVALUATOR_ROLES, EVALUATOR_ROLE_LABELS } from '../data/mockData';
import DataTable from '../components/ui/DataTable';
import Modal from '../components/ui/Modal';
import { Plus, Trash2, UserCheck, Key, Eye, EyeOff } from 'lucide-react';

export default function Evaluators() {
    const [evaluators, setEvaluators] = useState(getEvaluators());
    const [showAdd, setShowAdd] = useState(false);
    const [showCreds, setShowCreds] = useState(null);
    const [showPw, setShowPw] = useState(false);
    const [form, setForm] = useState({ name: '', email: '', phone: '', specialization: '', password: '', evaluatorRole: 'examiner' });

    const refresh = () => setEvaluators(getEvaluators());

    const handleAdd = (e) => {
        e.preventDefault();
        addEvaluator(form);
        refresh();
        setShowAdd(false);
        setForm({ name: '', email: '', phone: '', specialization: '', password: '', evaluatorRole: 'examiner' });
    };

    const handleDelete = (id) => { if (confirm('Delete?')) { deleteEvaluator(id); refresh(); } };

    const handleToggle = (ev) => {
        updateEvaluator(ev.id, { status: ev.status === 'active' ? 'inactive' : 'active' });
        refresh();
    };

    const statusStyle = {
        active: { bg: '#ECFDF5', text: '#059669', border: '#A7F3D0' },
        inactive: { bg: '#F8FAFC', text: '#64748B', border: '#E2E8F0' },
    };

    return (
        <div className="space-y-5">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                    <UserCheck className="w-5 h-5 text-primary" />
                    <span className="text-sm font-semibold text-text-secondary">{evaluators.length} evaluators</span>
                </div>
                <button onClick={() => setShowAdd(true)} className="lux-btn px-3 py-2.5 text-xs flex items-center gap-1.5">
                    <Plus className="w-3.5 h-3.5" /> Add Evaluator
                </button>
            </div>

            <div className="lux-card p-5">
                <DataTable
                    columns={[
                        {
                            header: 'Evaluator', accessor: 'name', render: r => (
                                <div className="flex items-center gap-2.5">
                                    <div className="w-8 h-8 rounded-xl flex items-center justify-center text-[10px] font-bold text-white"
                                        style={{ background: `hsl(${r.name.charCodeAt(0) * 11}, 50%, 50%)` }}>
                                        {r.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-text-primary">{r.name}</p>
                                        <p className="text-[10px] text-text-muted">{r.email}</p>
                                    </div>
                                </div>
                            )
                        },
                        {
                            header: 'Specialization', accessor: 'specialization', render: r => (
                                <span className="lux-badge" style={{ background: '#F5F3FF', color: '#7C3AED', border: '1px solid #DDD6FE' }}>
                                    {r.specialization}
                                </span>
                            )
                        },
                        { header: 'Phone', accessor: 'phone', render: r => <span className="text-xs">{r.phone}</span> },
                        { header: 'Exams', accessor: 'assignedExams', render: r => <span className="text-xs font-bold">{r.assignedExams.length}</span> },
                        { header: 'Evaluated', accessor: 'totalEvaluated', render: r => <span className="text-xs font-bold">{r.totalEvaluated}</span> },
                        {
                            header: 'Role', accessor: 'evaluatorRole', render: r => {
                                const roleColors = {
                                    examiner: { bg: '#EEF2FF', text: '#6366F1', border: '#C7D2FE' },
                                    senior_examiner: { bg: '#FFF7ED', text: '#EA580C', border: '#FED7AA' },
                                    head_examiner: { bg: '#ECFDF5', text: '#059669', border: '#A7F3D0' },
                                    moderator: { bg: '#F5F3FF', text: '#7C3AED', border: '#DDD6FE' },
                                    observer: { bg: '#F8FAFC', text: '#64748B', border: '#E2E8F0' },
                                    administrator: { bg: '#FFF1F2', text: '#E11D48', border: '#FECDD3' },
                                };
                                const rc = roleColors[r.evaluatorRole] || roleColors.examiner;
                                return <span className="lux-badge" style={{ background: rc.bg, color: rc.text, border: `1px solid ${rc.border}` }}>{EVALUATOR_ROLE_LABELS[r.evaluatorRole] || 'Examiner'}</span>;
                            }
                        },
                        {
                            header: 'Status', accessor: 'status', render: r => {
                                const s = statusStyle[r.status] || statusStyle.inactive;
                                return (
                                    <button onClick={e => { e.stopPropagation(); handleToggle(r); }}
                                        className="lux-badge cursor-pointer transition-all duration-200 hover:opacity-80"
                                        style={{ background: s.bg, color: s.text, border: `1px solid ${s.border}` }}>
                                        {r.status}
                                    </button>
                                );
                            }
                        },
                    ]}
                    data={evaluators}
                    actions={row => (
                        <div className="flex items-center gap-1">
                            <button onClick={() => { setShowCreds(row); setShowPw(false); }}
                                className="p-1.5 rounded-lg hover:bg-blue-50 transition-colors duration-150" title="Credentials">
                                <Key className="w-3.5 h-3.5 text-accent-sky" />
                            </button>
                            <button onClick={() => handleDelete(row.id)}
                                className="p-1.5 rounded-lg hover:bg-red-50 transition-colors duration-150" title="Delete">
                                <Trash2 className="w-3.5 h-3.5 text-accent-rose" />
                            </button>
                        </div>
                    )}
                />
            </div>

            <Modal isOpen={showAdd} onClose={() => setShowAdd(false)} title="Add Evaluator">
                <form onSubmit={handleAdd} className="space-y-3.5">
                    <div>
                        <label className="block text-xs font-semibold text-text-secondary mb-1.5">Full Name</label>
                        <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="lux-input w-full px-3.5 py-2.5 text-sm" required />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-semibold text-text-secondary mb-1.5">Email</label>
                            <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className="lux-input w-full px-3.5 py-2.5 text-sm" required />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-text-secondary mb-1.5">Phone</label>
                            <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className="lux-input w-full px-3.5 py-2.5 text-sm" />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-semibold text-text-secondary mb-1.5">Specialization</label>
                            <input value={form.specialization} onChange={e => setForm({ ...form, specialization: e.target.value })} className="lux-input w-full px-3.5 py-2.5 text-sm" required />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-text-secondary mb-1.5">Role</label>
                            <select value={form.evaluatorRole} onChange={e => setForm({ ...form, evaluatorRole: e.target.value })} className="lux-input w-full px-3.5 py-2.5 text-sm">
                                {EVALUATOR_ROLES.map(r => <option key={r} value={r}>{EVALUATOR_ROLE_LABELS[r]}</option>)}
                            </select>
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-text-secondary mb-1.5">Password</label>
                        <input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} className="lux-input w-full px-3.5 py-2.5 text-sm" required />
                    </div>
                    <div className="flex justify-end gap-3 pt-3">
                        <button type="button" onClick={() => setShowAdd(false)} className="lux-btn-ghost px-4 py-2.5 text-sm">Cancel</button>
                        <button type="submit" className="lux-btn px-4 py-2.5 text-sm">Add Evaluator</button>
                    </div>
                </form>
            </Modal>

            <Modal isOpen={!!showCreds} onClose={() => setShowCreds(null)} title="Login Credentials">
                {showCreds && (
                    <div className="space-y-4 py-2">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-sm font-bold text-white"
                                style={{ background: `hsl(${showCreds.name.charCodeAt(0) * 11}, 50%, 50%)` }}>
                                {showCreds.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                            </div>
                            <div>
                                <p className="font-bold text-text-primary">{showCreds.name}</p>
                                <p className="text-xs text-text-muted">{showCreds.specialization}</p>
                            </div>
                        </div>
                        <div className="p-4 rounded-2xl space-y-3"
                            style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.03)' }}>
                            <div>
                                <p className="text-[10px] text-text-muted uppercase tracking-wider font-bold">Email</p>
                                <p className="text-sm font-medium text-text-primary mt-0.5">{showCreds.email}</p>
                            </div>
                            <div>
                                <p className="text-[10px] text-text-muted uppercase tracking-wider font-bold">Password</p>
                                <div className="flex items-center gap-2 mt-0.5">
                                    <p className="text-sm font-medium text-text-primary font-mono">{showPw ? showCreds.password : '••••••••'}</p>
                                    <button onClick={() => setShowPw(!showPw)} className="text-text-muted hover:text-text-secondary transition-colors">
                                        {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
}
