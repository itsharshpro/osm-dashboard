import { useState } from 'react';
import { getCandidates, addCandidate, deleteCandidate, bulkAddCandidates } from '../data/mockData';
import DataTable from '../components/ui/DataTable';
import Modal from '../components/ui/Modal';
import { Plus, Trash2, Upload, Users } from 'lucide-react';

export default function Candidates() {
    const [candidates, setCandidates] = useState(getCandidates());
    const [showAdd, setShowAdd] = useState(false);
    const [showBulk, setShowBulk] = useState(false);
    const [form, setForm] = useState({ name: '', rollNo: '', email: '', phone: '', course: '', semester: '' });

    const refresh = () => setCandidates(getCandidates());

    const handleAdd = (e) => {
        e.preventDefault();
        addCandidate(form);
        refresh();
        setShowAdd(false);
        setForm({ name: '', rollNo: '', email: '', phone: '', course: '', semester: '' });
    };

    const handleBulk = () => {
        const bulk = Array.from({ length: 25 }, (_, i) => ({
            name: `Imported Student ${i + 1}`, rollNo: `IMP${Date.now()}${i}`,
            email: `imported${i}@univ.edu`, phone: '9876543210',
            course: ['B.Tech CS', 'B.Sc Physics', 'BBA'][i % 3],
            semester: `Semester ${(i % 8) + 1}`,
        }));
        bulkAddCandidates(bulk);
        refresh();
        setShowBulk(false);
    };

    const handleDelete = (id) => { if (confirm('Delete?')) { deleteCandidate(id); refresh(); } };

    return (
        <div className="space-y-5">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                    <Users className="w-5 h-5 text-primary" />
                    <span className="text-sm font-semibold text-text-secondary">{candidates.length} candidates</span>
                </div>
                <div className="flex gap-2">
                    <button onClick={() => setShowBulk(true)} className="lux-btn-ghost px-3 py-2.5 text-xs flex items-center gap-1.5">
                        <Upload className="w-3.5 h-3.5" /> Bulk Upload
                    </button>
                    <button onClick={() => setShowAdd(true)} className="lux-btn px-3 py-2.5 text-xs flex items-center gap-1.5">
                        <Plus className="w-3.5 h-3.5" /> Add Candidate
                    </button>
                </div>
            </div>

            <div className="lux-card p-5">
                <DataTable
                    columns={[
                        { header: 'Roll No', accessor: 'rollNo', render: r => <span className="font-mono text-xs font-bold">{r.rollNo}</span> },
                        {
                            header: 'Name', accessor: 'name', render: r => (
                                <div className="flex items-center gap-2.5">
                                    <div className="w-8 h-8 rounded-xl flex items-center justify-center text-[10px] font-bold text-white"
                                        style={{ background: `hsl(${r.name.charCodeAt(0) * 7}, 55%, 50%)` }}>
                                        {r.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-text-primary">{r.name}</p>
                                        <p className="text-[10px] text-text-muted">{r.email}</p>
                                    </div>
                                </div>
                            )
                        },
                        { header: 'Course', accessor: 'course', render: r => <span className="text-xs">{r.course}</span> },
                        { header: 'Semester', accessor: 'semester', render: r => <span className="text-xs">{r.semester}</span> },
                        {
                            header: 'Exams', accessor: 'examIds', render: r => (
                                <span className="lux-badge" style={{ background: '#EEF2FF', color: '#6366F1', border: '1px solid #C7D2FE' }}>
                                    {r.examIds.length} exams
                                </span>
                            )
                        },
                        { header: 'Enrolled', accessor: 'enrollmentDate', render: r => <span className="text-xs text-text-muted">{r.enrollmentDate}</span> },
                    ]}
                    data={candidates}
                    actions={row => (
                        <button onClick={() => handleDelete(row.id)} className="p-1.5 rounded-lg hover:bg-red-50 transition-colors duration-150">
                            <Trash2 className="w-3.5 h-3.5 text-accent-rose" />
                        </button>
                    )}
                />
            </div>

            <Modal isOpen={showAdd} onClose={() => setShowAdd(false)} title="Add Candidate">
                <form onSubmit={handleAdd} className="space-y-3.5">
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-semibold text-text-secondary mb-1.5">Full Name</label>
                            <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="lux-input w-full px-3.5 py-2.5 text-sm" required />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-text-secondary mb-1.5">Roll Number</label>
                            <input value={form.rollNo} onChange={e => setForm({ ...form, rollNo: e.target.value })} className="lux-input w-full px-3.5 py-2.5 text-sm" required />
                        </div>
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
                            <label className="block text-xs font-semibold text-text-secondary mb-1.5">Course</label>
                            <input value={form.course} onChange={e => setForm({ ...form, course: e.target.value })} className="lux-input w-full px-3.5 py-2.5 text-sm" required />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-text-secondary mb-1.5">Semester</label>
                            <select value={form.semester} onChange={e => setForm({ ...form, semester: e.target.value })} className="lux-input w-full px-3.5 py-2.5 text-sm" required>
                                <option value="">Select</option>
                                {[1, 2, 3, 4, 5, 6, 7, 8].map(s => <option key={s} value={`Semester ${s}`}>Semester {s}</option>)}
                            </select>
                        </div>
                    </div>
                    <div className="flex justify-end gap-3 pt-3">
                        <button type="button" onClick={() => setShowAdd(false)} className="lux-btn-ghost px-4 py-2.5 text-sm">Cancel</button>
                        <button type="submit" className="lux-btn px-4 py-2.5 text-sm">Add Candidate</button>
                    </div>
                </form>
            </Modal>

            <Modal isOpen={showBulk} onClose={() => setShowBulk(false)} title="Bulk Upload">
                <div className="text-center py-6">
                    <div className="w-20 h-20 mx-auto rounded-3xl border-2 border-dashed border-border flex items-center justify-center mb-4" style={{ background: '#F8FAFC' }}>
                        <Upload className="w-8 h-8 text-text-muted" />
                    </div>
                    <p className="text-sm text-text-secondary">Upload a CSV file</p>
                    <p className="text-xs text-text-muted mt-1">Name, Roll No, Email, Phone, Course, Semester</p>
                    <div className="flex justify-center gap-3 mt-6">
                        <button onClick={() => setShowBulk(false)} className="lux-btn-ghost px-4 py-2.5 text-sm">Cancel</button>
                        <button onClick={handleBulk} className="lux-btn px-4 py-2.5 text-sm flex items-center gap-2">
                            <Upload className="w-4 h-4" /> Import
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
