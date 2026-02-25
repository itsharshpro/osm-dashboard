import { useState, useMemo } from 'react';
import { getExams, getEvaluators, assignEvaluatorsToExam, autoDistributeScripts, reassignPendingScripts, getAnswerSheets, EVALUATOR_ROLE_LABELS } from '../data/mockData';
import DataTable from '../components/ui/DataTable';
import Modal from '../components/ui/Modal';
import { UserCheck, Plus, Shuffle, AlertTriangle, RotateCcw, ChevronRight, Users, Shield, Layers } from 'lucide-react';

export default function EvaluatorAssignment() {
    const [selectedExam, setSelectedExam] = useState('');
    const [evalMode, setEvalMode] = useState('Single');
    const [showAssign, setShowAssign] = useState(false);
    const [selectedEvaluators, setSelectedEvaluators] = useState([]);
    const [, forceUpdate] = useState(0);

    const exams = getExams().filter(e => e.status !== 'draft');
    const evaluators = getEvaluators().filter(e => e.status === 'active');
    const exam = exams.find(e => e.id === selectedExam);
    const sheets = useMemo(() => selectedExam ? getAnswerSheets(selectedExam) : [], [selectedExam]);

    const assignedEvals = useMemo(() => {
        if (!exam) return [];
        return evaluators.filter(ev => exam.assignedEvaluators?.includes(ev.id));
    }, [exam, evaluators]);

    const roleGroups = useMemo(() => {
        const groups = {};
        assignedEvals.forEach(ev => {
            const role = ev.evaluatorRole || 'examiner';
            if (!groups[role]) groups[role] = [];
            groups[role].push(ev);
        });
        return groups;
    }, [assignedEvals]);

    const handleAssign = () => {
        if (!selectedExam || selectedEvaluators.length === 0) return;
        assignEvaluatorsToExam(selectedExam, selectedEvaluators, 'auto');
        setSelectedEvaluators([]);
        setShowAssign(false);
        forceUpdate(n => n + 1);
    };

    const handleAutoDistribute = () => {
        if (!selectedExam) return;
        autoDistributeScripts(selectedExam);
        forceUpdate(n => n + 1);
    };

    const handleReassign = () => {
        if (!selectedExam) return;
        reassignPendingScripts(selectedExam);
        forceUpdate(n => n + 1);
    };

    const toggleEvaluator = (id) => {
        setSelectedEvaluators(prev => prev.includes(id) ? prev.filter(e => e !== id) : [...prev, id]);
    };

    const roleColors = {
        examiner: { bg: '#EEF2FF', text: '#6366F1', border: '#C7D2FE' },
        senior_examiner: { bg: '#FFF7ED', text: '#EA580C', border: '#FED7AA' },
        head_examiner: { bg: '#ECFDF5', text: '#059669', border: '#A7F3D0' },
        moderator: { bg: '#F5F3FF', text: '#7C3AED', border: '#DDD6FE' },
        observer: { bg: '#F8FAFC', text: '#64748B', border: '#E2E8F0' },
        administrator: { bg: '#FFF1F2', text: '#E11D48', border: '#FECDD3' },
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                    <UserCheck className="w-5 h-5 text-primary" />
                    <span className="text-sm font-semibold text-text-secondary">Evaluator Assignment</span>
                </div>
                <select value={selectedExam} onChange={e => setSelectedExam(e.target.value)} className="lux-input px-3.5 py-2.5 text-sm min-w-[250px]">
                    <option value="">Select Exam</option>
                    {exams.map(e => <option key={e.id} value={e.id}>{e.subject} ({e.status})</option>)}
                </select>
            </div>

            {!selectedExam ? (
                <div className="lux-card p-12 text-center">
                    <Layers className="w-12 h-12 text-text-muted mx-auto mb-3" />
                    <p className="text-sm text-text-muted">Select an exam to manage evaluator assignments</p>
                </div>
            ) : (
                <>
                    {/* Evaluation Mode */}
                    <div className="lux-card p-5">
                        <h3 className="text-sm font-bold text-text-primary mb-3">Evaluation Mode</h3>
                        <div className="lux-segmented">
                            {['Single', 'Dual Independent', 'Multi-Level (L1→L2→L3)'].map(m => (
                                <button key={m} className={evalMode === m ? 'active' : ''} onClick={() => setEvalMode(m)}>{m}</button>
                            ))}
                        </div>
                        <p className="text-xs text-text-muted mt-3">
                            {evalMode === 'Single' && 'Each script is evaluated by one examiner. Final marks = single evaluation.'}
                            {evalMode === 'Dual Independent' && 'Two examiners evaluate independently. Final marks = average of both.'}
                            {evalMode === 'Multi-Level (L1→L2→L3)' && 'Scripts pass through L1 (Examiner) → L2 (Senior) → L3 (Head) → Moderation.'}
                        </p>
                    </div>

                    {/* Role Hierarchy */}
                    <div className="lux-card p-5">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-sm font-bold text-text-primary flex items-center gap-2">
                                <Shield className="w-4 h-4 text-primary" /> Role-Based Hierarchy ({assignedEvals.length} assigned)
                            </h3>
                            <div className="flex gap-2">
                                <button onClick={handleAutoDistribute} className="lux-btn-ghost px-3 py-2 text-xs flex items-center gap-1.5">
                                    <Shuffle className="w-3.5 h-3.5" /> Auto Distribute
                                </button>
                                <button onClick={handleReassign} className="lux-btn-ghost px-3 py-2 text-xs flex items-center gap-1.5">
                                    <RotateCcw className="w-3.5 h-3.5" /> Reassign Pending
                                </button>
                                <button onClick={() => setShowAssign(true)} className="lux-btn px-3 py-2 text-xs flex items-center gap-1.5">
                                    <Plus className="w-3.5 h-3.5" /> Assign Evaluators
                                </button>
                            </div>
                        </div>

                        {/* Hierarchy Chain Visual */}
                        {evalMode === 'Multi-Level (L1→L2→L3)' && (
                            <div className="flex items-center gap-3 mb-5 p-4 rounded-2xl" style={{ background: '#F8FAFC', border: '1px solid #E2E8F0' }}>
                                {['examiner', 'senior_examiner', 'head_examiner', 'moderator'].map((role, i) => (
                                    <div key={role} className="flex items-center gap-3">
                                        <div className="text-center">
                                            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-1.5" style={{ background: roleColors[role].bg, border: `1.5px solid ${roleColors[role].border}` }}>
                                                <span className="text-lg font-extrabold" style={{ color: roleColors[role].text }}>L{i + 1}</span>
                                            </div>
                                            <p className="text-[10px] font-bold text-text-secondary">{EVALUATOR_ROLE_LABELS[role]}</p>
                                            <p className="text-[9px] text-text-muted">{(roleGroups[role] || []).length} assigned</p>
                                        </div>
                                        {i < 3 && <ChevronRight className="w-5 h-5 text-text-muted flex-shrink-0" />}
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Assigned Evaluators Table */}
                        <DataTable
                            columns={[
                                {
                                    header: 'Evaluator', accessor: 'name', render: r => (
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-8 h-8 rounded-xl flex items-center justify-center text-[10px] font-bold text-white" style={{ background: `hsl(${r.name.charCodeAt(0) * 11}, 50%, 50%)` }}>
                                                {r.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-text-primary">{r.name}</p>
                                                <p className="text-[10px] text-text-muted">{r.specialization}</p>
                                            </div>
                                        </div>
                                    )
                                },
                                {
                                    header: 'Role', accessor: 'evaluatorRole', render: r => {
                                        const rc = roleColors[r.evaluatorRole] || roleColors.examiner;
                                        return <span className="lux-badge" style={{ background: rc.bg, color: rc.text, border: `1px solid ${rc.border}` }}>{EVALUATOR_ROLE_LABELS[r.evaluatorRole] || 'Examiner'}</span>;
                                    }
                                },
                                {
                                    header: 'Load', accessor: 'currentLoad', render: r => (
                                        <div className="flex items-center gap-2">
                                            <div className="w-12 lux-progress h-[5px]">
                                                <div className="lux-progress-bar" style={{ width: `${Math.min(100, (r.currentLoad / r.maxLoadPerDay) * 100)}%`, background: r.currentLoad > r.maxLoadPerDay * 0.8 ? '#F43F5E' : '#10B981', boxShadow: 'none' }} />
                                            </div>
                                            <span className="text-xs font-bold">{r.currentLoad}/{r.maxLoadPerDay}</span>
                                        </div>
                                    )
                                },
                                { header: 'Evaluated', accessor: 'totalEvaluated', render: r => <span className="text-xs font-bold">{r.totalEvaluated}</span> },
                                { header: 'Avg Time', accessor: 'avgTimePerScript', render: r => <span className="text-xs">{r.avgTimePerScript} min</span> },
                            ]}
                            data={assignedEvals}
                        />
                    </div>

                    {/* Conflict Warnings */}
                    <div className="lux-card p-5">
                        <h3 className="text-sm font-bold text-text-primary mb-3 flex items-center gap-2">
                            <AlertTriangle className="w-4 h-4 text-accent-amber" /> Conflict & Load Analysis
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div className="p-4 rounded-xl" style={{ background: '#ECFDF5', border: '1px solid #A7F3D0' }}>
                                <p className="text-2xl font-extrabold text-accent-emerald">{sheets.filter(s => s.evaluatorId).length}</p>
                                <p className="text-[10px] text-text-muted uppercase tracking-wider font-bold mt-1">Scripts Assigned</p>
                            </div>
                            <div className="p-4 rounded-xl" style={{ background: '#FFF7ED', border: '1px solid #FED7AA' }}>
                                <p className="text-2xl font-extrabold text-accent-amber">{sheets.filter(s => !s.evaluatorId).length}</p>
                                <p className="text-[10px] text-text-muted uppercase tracking-wider font-bold mt-1">Unassigned Scripts</p>
                            </div>
                            <div className="p-4 rounded-xl" style={{ background: '#ECFDF5', border: '1px solid #A7F3D0' }}>
                                <p className="text-2xl font-extrabold text-accent-emerald">0</p>
                                <p className="text-[10px] text-text-muted uppercase tracking-wider font-bold mt-1">Conflicts Detected</p>
                            </div>
                        </div>
                    </div>
                </>
            )}

            {/* Assign Evaluators Modal */}
            <Modal isOpen={showAssign} onClose={() => { setShowAssign(false); setSelectedEvaluators([]); }} title="Select Evaluators to Assign">
                <div className="space-y-2 max-h-[350px] overflow-y-auto">
                    {evaluators.filter(ev => !exam?.assignedEvaluators?.includes(ev.id)).map(ev => {
                        const isSelected = selectedEvaluators.includes(ev.id);
                        const rc = roleColors[ev.evaluatorRole] || roleColors.examiner;
                        return (
                            <button key={ev.id} onClick={() => toggleEvaluator(ev.id)}
                                className={`w-full flex items-center gap-3 p-3 rounded-2xl transition-colors duration-150 text-left ${isSelected ? 'bg-primary-light ring-2 ring-primary' : 'hover:bg-canvas'}`}>
                                <div className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold text-white" style={{ background: `hsl(${ev.name.charCodeAt(0) * 11}, 50%, 50%)` }}>
                                    {ev.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-medium text-text-primary">{ev.name}</p>
                                    <p className="text-[10px] text-text-muted">{ev.specialization} • Load: {ev.currentLoad}/{ev.maxLoadPerDay}</p>
                                </div>
                                <span className="lux-badge" style={{ background: rc.bg, color: rc.text, border: `1px solid ${rc.border}`, fontSize: '9px' }}>
                                    {EVALUATOR_ROLE_LABELS[ev.evaluatorRole] || 'Examiner'}
                                </span>
                            </button>
                        );
                    })}
                </div>
                <div className="flex justify-end gap-3 pt-4 border-t border-border-light mt-4">
                    <button onClick={() => { setShowAssign(false); setSelectedEvaluators([]); }} className="lux-btn-ghost px-4 py-2.5 text-sm">Cancel</button>
                    <button onClick={handleAssign} disabled={selectedEvaluators.length === 0} className="lux-btn px-4 py-2.5 text-sm disabled:opacity-50">
                        Assign {selectedEvaluators.length > 0 ? `(${selectedEvaluators.length})` : ''}
                    </button>
                </div>
            </Modal>
        </div>
    );
}
