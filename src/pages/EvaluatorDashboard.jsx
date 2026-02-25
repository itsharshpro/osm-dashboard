import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getExams, getEvaluatorSheets, getEvaluators, getAnswerSheets } from '../data/mockData';
import StatsCard from '../components/ui/StatsCard';
import Modal from '../components/ui/Modal';
import { FileText, CheckCircle, Clock, PlayCircle, BookOpen, TrendingUp, Timer, Flame } from 'lucide-react';

export default function EvaluatorDashboard() {
    const { currentUser } = useAuth();
    const navigate = useNavigate();
    const [showRubric, setShowRubric] = useState(null);

    // Find the evaluator matching current user
    const evaluator = useMemo(() => {
        const evals = getEvaluators();
        return evals.find(ev => ev.email === currentUser?.email) || evals[0];
    }, [currentUser]);

    const mySheets = useMemo(() => getEvaluatorSheets(evaluator?.id), [evaluator]);
    const assignedExams = useMemo(() => {
        const examIds = [...new Set(mySheets.map(s => s.examId))];
        return examIds.map(id => {
            const exam = getExams().find(e => e.id === id);
            const examSheets = mySheets.filter(s => s.examId === id);
            const evaluated = examSheets.filter(s => s.status === 'evaluated').length;
            const pending = examSheets.filter(s => s.status === 'pending').length;
            const inProgress = examSheets.filter(s => s.status === 'in-progress').length;
            return { ...exam, myTotal: examSheets.length, evaluated, pending, inProgress };
        }).filter(Boolean);
    }, [mySheets]);

    const totalEvaluated = mySheets.filter(s => s.status === 'evaluated').length;
    const totalPending = mySheets.filter(s => s.status === 'pending' || s.status === 'in-progress').length;
    const todayEvaluated = Math.min(totalEvaluated, Math.floor(Math.random() * 12) + 3);

    // Last evaluated sheet
    const lastSheet = mySheets.find(s => s.status === 'in-progress') || mySheets.find(s => s.status === 'pending');

    return (
        <div className="space-y-6">
            {/* Welcome Banner */}
            <div className="lux-card p-6">
                <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-lg font-bold text-white" style={{ background: '#6366F1', boxShadow: '0 4px 16px rgba(99,102,241,0.3)' }}>
                        {evaluator?.name?.charAt(0) || 'E'}
                    </div>
                    <div>
                        <h2 className="text-xl font-extrabold text-text-primary tracking-tight">Welcome, {evaluator?.name?.split(' ')[0] || 'Evaluator'}!</h2>
                        <p className="text-sm text-text-muted mt-0.5">{evaluator?.specialization || 'General'} • {evaluator?.evaluatorRole?.replace('_', ' ') || 'Examiner'}</p>
                    </div>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <StatsCard icon={FileText} label="Assigned Scripts" value={mySheets.length} color="purple" />
                <StatsCard icon={CheckCircle} label="Evaluated" value={totalEvaluated} color="emerald" />
                <StatsCard icon={Clock} label="Pending" value={totalPending} color="rose" />
                <StatsCard icon={Timer} label="Today's Count" value={todayEvaluated} color="sky" />
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {lastSheet && (
                    <button onClick={() => navigate(`/osm-marking/${lastSheet.examId}/${lastSheet.id}`)}
                        className="lux-card lux-card-interactive p-5 text-left">
                        <div className="flex items-center gap-3">
                            <div className="w-11 h-11 rounded-2xl flex items-center justify-center" style={{ background: '#EEF2FF', border: '1.5px solid #C7D2FE' }}>
                                <PlayCircle className="w-5 h-5 text-primary" />
                            </div>
                            <div>
                                <p className="text-sm font-bold text-text-primary">Resume Last Script</p>
                                <p className="text-[11px] text-text-muted">{lastSheet.candidateName} • {lastSheet.rollNo}</p>
                            </div>
                        </div>
                    </button>
                )}
                <div className="lux-card p-5">
                    <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-2xl flex items-center justify-center" style={{ background: '#FFF7ED', border: '1.5px solid #FED7AA' }}>
                            <Flame className="w-5 h-5 text-secondary" />
                        </div>
                        <div>
                            <p className="text-sm font-bold text-text-primary">Evaluation Streak</p>
                            <p className="text-[11px] text-text-muted">{todayEvaluated} scripts today • Avg {evaluator?.avgTimePerScript || 8} min/script</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Assigned Exams */}
            <div className="space-y-4">
                <h3 className="text-sm font-bold text-text-primary flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-primary" /> Assigned Exams ({assignedExams.length})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {assignedExams.map(exam => {
                        const pct = exam.myTotal > 0 ? Math.round((exam.evaluated / exam.myTotal) * 100) : 0;
                        return (
                            <div key={exam.id} className="lux-card p-5">
                                <div className="flex items-start justify-between mb-3">
                                    <div>
                                        <p className="text-sm font-bold text-text-primary">{exam.subject}</p>
                                        <p className="text-[10px] text-text-muted">{exam.course} • {exam.semester}</p>
                                    </div>
                                    <button onClick={() => setShowRubric(exam)} className="p-1.5 rounded-lg hover:bg-canvas text-text-muted hover:text-primary transition-colors" title="View Rubric">
                                        <BookOpen className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                                <div className="grid grid-cols-3 gap-2 mb-3">
                                    <div className="text-center p-2 rounded-lg" style={{ background: '#ECFDF5', border: '1px solid #A7F3D0' }}>
                                        <p className="text-sm font-extrabold text-accent-emerald">{exam.evaluated}</p>
                                        <p className="text-[8px] text-text-muted uppercase font-bold">Done</p>
                                    </div>
                                    <div className="text-center p-2 rounded-lg" style={{ background: '#FFF7ED', border: '1px solid #FED7AA' }}>
                                        <p className="text-sm font-extrabold text-accent-amber">{exam.inProgress}</p>
                                        <p className="text-[8px] text-text-muted uppercase font-bold">Active</p>
                                    </div>
                                    <div className="text-center p-2 rounded-lg" style={{ background: '#FFF1F2', border: '1px solid #FECDD3' }}>
                                        <p className="text-sm font-extrabold text-accent-rose">{exam.pending}</p>
                                        <p className="text-[8px] text-text-muted uppercase font-bold">Pending</p>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between text-xs mb-1.5">
                                    <span className="text-text-muted">Progress</span>
                                    <span className="font-bold text-primary">{pct}%</span>
                                </div>
                                <div className="lux-progress h-2"><div className="lux-progress-bar" style={{ width: `${pct}%` }} /></div>
                                {exam.pending > 0 && (
                                    <button onClick={() => {
                                        const sheet = mySheets.find(s => s.examId === exam.id && (s.status === 'pending' || s.status === 'in-progress'));
                                        if (sheet) navigate(`/osm-marking/${exam.id}/${sheet.id}`);
                                    }} className="lux-btn w-full py-2 text-xs mt-3 flex items-center justify-center gap-1.5">
                                        <PlayCircle className="w-3.5 h-3.5" /> Start Evaluation
                                    </button>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Rubric Viewer Modal */}
            <Modal isOpen={!!showRubric} onClose={() => setShowRubric(null)} title="Marking Scheme & Rubric">
                {showRubric && (
                    <div className="space-y-4">
                        <div className="p-4 rounded-2xl" style={{ background: '#F8FAFC', border: '1px solid #E2E8F0' }}>
                            <p className="text-sm font-bold text-text-primary mb-2">{showRubric.subject}</p>
                            <div className="space-y-2">
                                {[
                                    ['Total Marks', showRubric.totalMarks],
                                    ['Passing Marks', showRubric.passingMarks],
                                    ['Marking Pattern', showRubric.markingPattern || 'Absolute'],
                                    ['Total Questions', showRubric.totalQuestions],
                                ].map(([k, v]) => (
                                    <div key={k} className="flex justify-between py-1.5 border-b border-border-light last:border-0">
                                        <span className="text-xs text-text-muted">{k}</span>
                                        <span className="text-xs font-semibold text-text-primary">{v}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="p-4 rounded-2xl" style={{ background: '#F5F3FF', border: '1px solid #DDD6FE' }}>
                            <p className="text-xs font-bold text-accent-purple mb-2">Marking Rubric</p>
                            <div className="space-y-1.5">
                                {Array.from({ length: Math.min(showRubric.totalQuestions || 5, 5) }, (_, i) => (
                                    <div key={i} className="flex justify-between text-xs">
                                        <span className="text-text-muted">Q{i + 1}</span>
                                        <span className="font-semibold">{Math.ceil((showRubric.totalMarks || 100) / (showRubric.totalQuestions || 5))} marks</span>
                                    </div>
                                ))}
                                {(showRubric.totalQuestions || 5) > 5 && <p className="text-[10px] text-text-muted italic">... and {showRubric.totalQuestions - 5} more questions</p>}
                            </div>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
}
