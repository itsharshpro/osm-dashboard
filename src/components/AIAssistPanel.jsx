import { useMemo, useEffect, useRef } from 'react';
import { Sparkles, AlertTriangle, Flag } from 'lucide-react';

export default function AIAssistPanel({ marks, exam, sheet, selectedSubject, aiEvaluationData, activeQuestionNo }) {
    const questionRefs = useRef({});

    // Auto-scroll to the active question when it changes
    useEffect(() => {
        if (activeQuestionNo && questionRefs.current[activeQuestionNo]) {
            questionRefs.current[activeQuestionNo].scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }, [activeQuestionNo]);

    // Calculate summary stats
    const stats = useMemo(() => {
        if (!aiEvaluationData) return null;
        const correct = aiEvaluationData.filter(q => q.status === 'correct').length;
        const incorrect = aiEvaluationData.filter(q => q.status === 'incorrect').length;
        const partial = aiEvaluationData.filter(q => q.status === 'partial').length;
        const flagged = aiEvaluationData.filter(q => q.flagged).length;
        const avgConfidence = Math.round(aiEvaluationData.reduce((sum, q) => sum + q.confidence, 0) / aiEvaluationData.length);
        return { correct, incorrect, partial, flagged, avgConfidence, total: aiEvaluationData.length };
    }, [aiEvaluationData]);

    const getStatusStyle = (status) => {
        if (status === 'correct') return { bg: '#ECFDF5', border: '#A7F3D0', text: '#059669', icon: '✓', label: 'CORRECT' };
        if (status === 'incorrect') return { bg: '#FFF1F2', border: '#FECDD3', text: '#E11D48', icon: '✗', label: 'INCORRECT' };
        if (status === 'partial') return { bg: '#FFF7ED', border: '#FED7AA', text: '#D97706', icon: '◐', label: 'PARTIAL' };
        return { bg: '#F1F5F9', border: '#E2E8F0', text: '#64748B', icon: '?', label: 'UNKNOWN' };
    };

    return (
        <div className="h-full flex flex-col" style={{ background: '#FAFBFF' }}>
            {/* Header */}
            <div className="p-4 border-b border-border-light" style={{ background: 'linear-gradient(135deg, #EEF2FF 0%, #F5F3FF 100%)' }}>
                <h3 className="text-sm font-bold text-primary flex items-center gap-2">
                    <Sparkles className="w-4 h-4" /> AI Evaluation Assistant
                </h3>
                <p className="text-[9px] text-text-muted mt-1 italic">
                    {aiEvaluationData ? `Detailed AI analysis for ${selectedSubject?.name || 'Science'}` : 'Suggestions only — final marks confirmed by evaluator'}
                </p>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-3">
                {/* No data placeholder for non-science */}
                {!aiEvaluationData && (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                        <div className="w-16 h-16 rounded-3xl mb-4 flex items-center justify-center" style={{ background: '#F1F5F9', border: '2px dashed #CBD5E1' }}>
                            <Sparkles className="w-7 h-7 text-text-muted" />
                        </div>
                        <h4 className="text-sm font-bold text-text-secondary mb-1">No AI Evaluation Data</h4>
                        <p className="text-[10px] text-text-muted max-w-[200px]">AI evaluation feedback is not yet available for {selectedSubject?.name || 'this subject'}. Only Science has been evaluated.</p>
                    </div>
                )}

                {/* AI Evaluation for Science */}
                {aiEvaluationData && stats && (
                    <>
                        {/* Summary Stats */}
                        <div className="grid grid-cols-2 gap-2">
                            <div className="p-3 rounded-xl" style={{ background: '#ECFDF5', border: '1px solid #A7F3D0' }}>
                                <p className="text-[9px] text-text-muted uppercase tracking-wider font-bold">Correct</p>
                                <p className="text-lg font-extrabold" style={{ color: '#059669' }}>{stats.correct}<span className="text-[10px] font-normal text-text-muted">/{stats.total}</span></p>
                            </div>
                            <div className="p-3 rounded-xl" style={{ background: '#FFF1F2', border: '1px solid #FECDD3' }}>
                                <p className="text-[9px] text-text-muted uppercase tracking-wider font-bold">Incorrect</p>
                                <p className="text-lg font-extrabold" style={{ color: '#E11D48' }}>{stats.incorrect}<span className="text-[10px] font-normal text-text-muted">/{stats.total}</span></p>
                            </div>
                            <div className="p-3 rounded-xl" style={{ background: '#FFF7ED', border: '1px solid #FED7AA' }}>
                                <p className="text-[9px] text-text-muted uppercase tracking-wider font-bold">Partial</p>
                                <p className="text-lg font-extrabold" style={{ color: '#D97706' }}>{stats.partial}<span className="text-[10px] font-normal text-text-muted">/{stats.total}</span></p>
                            </div>
                            <div className="p-3 rounded-xl" style={{ background: '#EEF2FF', border: '1px solid #C7D2FE' }}>
                                <p className="text-[9px] text-text-muted uppercase tracking-wider font-bold">Avg Confidence</p>
                                <p className="text-lg font-extrabold" style={{ color: '#6366F1' }}>{stats.avgConfidence}%</p>
                            </div>
                        </div>

                        {/* Flagged items alert */}
                        {stats.flagged > 0 && (
                            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                                <div className="flex items-center gap-2">
                                    <Flag className="w-4 h-4 text-accent-amber" />
                                    <span className="text-xs font-bold text-accent-amber">{stats.flagged} Flagged for Review</span>
                                </div>
                                <p className="text-[10px] text-text-muted mt-1">These questions contain diagrams or require manual verification.</p>
                            </div>
                        )}

                        {/* Per-Question AI Evaluation */}
                        {aiEvaluationData.map(q => {
                            const style = getStatusStyle(q.status);
                            const isActive = activeQuestionNo === q.questionNo;
                            return (
                                <div key={q.questionNo}
                                    ref={el => { questionRefs.current[q.questionNo] = el; }}
                                    className={`rounded-xl overflow-hidden transition-all duration-200 ${isActive ? 'ring-2 ring-primary shadow-md' : ''}`}
                                    style={{ border: `1px solid ${isActive ? '#6366F1' : style.border}` }}>
                                    {/* Question Header */}
                                    <div className="flex items-center justify-between px-3 py-2.5" style={{ background: isActive ? '#EEF2FF' : style.bg }}>
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-extrabold text-text-primary">Q{q.questionNo}</span>
                                            <span className="text-[9px] font-bold px-2 py-0.5 rounded-full"
                                                style={{ background: style.bg, color: style.text, border: `1px solid ${style.border}` }}>
                                                {style.icon} {style.label}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            {q.flagged && <Flag className="w-3 h-3 text-accent-amber" />}
                                            <span className="text-[9px] font-bold text-text-muted">{q.confidence}%</span>
                                        </div>
                                    </div>

                                    <div className="px-3 py-2.5 space-y-2 bg-white">
                                        {/* Student Answer */}
                                        <div>
                                            <p className="text-[9px] font-bold text-text-muted uppercase tracking-wider mb-0.5">Student Answer</p>
                                            <p className="text-[10px] text-text-secondary leading-relaxed">{q.studentAnswer}</p>
                                        </div>

                                        {/* Model Answer */}
                                        <div>
                                            <p className="text-[9px] font-bold text-text-muted uppercase tracking-wider mb-0.5">Model Answer</p>
                                            <p className="text-[10px] text-text-secondary leading-relaxed">{q.modelAnswer}</p>
                                        </div>

                                        {/* Part-wise Evaluation Table */}
                                        {q.parts && q.parts.length > 0 && (
                                            <div>
                                                <p className="text-[9px] font-bold text-text-muted uppercase tracking-wider mb-1">Part-wise Evaluation</p>
                                                <div className="rounded-lg overflow-hidden" style={{ border: '1px solid #E2E8F0' }}>
                                                    <table className="w-full text-[10px]">
                                                        <thead>
                                                            <tr style={{ background: '#F8FAFC' }}>
                                                                <th className="text-left px-2 py-1.5 font-bold text-text-muted">Part</th>
                                                                <th className="text-left px-2 py-1.5 font-bold text-text-muted">Status</th>
                                                                <th className="text-left px-2 py-1.5 font-bold text-text-muted">Comment</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {q.parts.map((p, pi) => {
                                                                const partStyle = getStatusStyle(p.status);
                                                                return (
                                                                    <tr key={pi} style={{ borderTop: '1px solid #F1F5F9' }}>
                                                                        <td className="px-2 py-1.5 font-bold text-text-primary">({p.part})</td>
                                                                        <td className="px-2 py-1.5">
                                                                            <span className="font-bold px-1.5 py-0.5 rounded" style={{ color: partStyle.text, background: partStyle.bg }}>
                                                                                {partStyle.icon} {p.status === 'correct' ? 'Correct' : 'Incorrect'}
                                                                            </span>
                                                                        </td>
                                                                        <td className="px-2 py-1.5 text-text-muted leading-snug">{p.comment}</td>
                                                                    </tr>
                                                                );
                                                            })}
                                                        </tbody>
                                                    </table>
                                                </div>
                                            </div>
                                        )}

                                        {/* AI Evaluation Text */}
                                        <div className="p-2.5 rounded-lg" style={{ background: '#F5F3FF', border: '1px solid #DDD6FE' }}>
                                            <p className="text-[9px] font-bold text-accent-purple uppercase tracking-wider mb-0.5 flex items-center gap-1">
                                                <Sparkles className="w-3 h-3" /> AI Analysis
                                            </p>
                                            <p className="text-[10px] text-text-secondary leading-relaxed">{q.aiEvaluation}</p>
                                        </div>

                                        {/* Flag reason */}
                                        {q.flagged && q.flagReason && (
                                            <div className="flex items-start gap-1.5 p-2 rounded-lg bg-amber-50 border border-amber-200">
                                                <Flag className="w-3 h-3 text-accent-amber mt-0.5 flex-shrink-0" />
                                                <p className="text-[9px] text-accent-amber font-medium leading-snug">🚩 {q.flagReason}</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </>
                )}
            </div>
        </div>
    );
}
