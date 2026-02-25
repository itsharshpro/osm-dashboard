import { useState, useMemo } from 'react';
import { getExams, getAnswerSheets, compileFinalResults, applyModeration, getResultSummary } from '../../data/mockData';
import StatsCard from '../../components/ui/StatsCard';
import DataTable from '../../components/ui/DataTable';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import { Calculator, CheckCircle, Download, AlertTriangle, Scale, TrendingUp, Award, Sliders } from 'lucide-react';

const COLORS = ['#6366F1', '#10B981', '#F59E0B', '#F43F5E', '#0EA5E9'];
const chartTooltip = { borderRadius: 14, border: '1px solid #E2E8F0', boxShadow: '0 4px 16px rgba(0,0,0,0.08)', background: '#FFFFFF' };

export default function ResultProcessing() {
    const [selectedExam, setSelectedExam] = useState('');
    const [modFactor, setModFactor] = useState(0);
    const [moderationApplied, setModerationApplied] = useState(false);
    const [published, setPublished] = useState(false);
    const [, forceUpdate] = useState(0);

    const exams = getExams().filter(e => e.status === 'completed' || e.status === 'active');
    const exam = exams.find(e => e.id === selectedExam);

    const results = useMemo(() => selectedExam ? compileFinalResults(selectedExam) : [], [selectedExam, moderationApplied]);
    const summary = useMemo(() => selectedExam ? getResultSummary(selectedExam) : null, [selectedExam, moderationApplied]);

    const marksDistribution = useMemo(() => {
        const ranges = ['0-20', '21-40', '41-60', '61-80', '81-100'];
        return ranges.map(range => {
            const [min, max] = range.split('-').map(Number);
            const count = results.filter(s => {
                const p = ((s.finalMarks ?? s.marks) / s.totalMarks) * 100;
                return p >= min && p <= max;
            }).length;
            return { range, count };
        });
    }, [results]);

    const handleApplyModeration = () => {
        if (!selectedExam || modFactor === 0) return;
        applyModeration(selectedExam, modFactor);
        setModerationApplied(true);
        forceUpdate(n => n + 1);
    };

    const handlePublish = () => setPublished(true);

    const handleExport = () => {
        const csv = ['Roll No,Name,Marks,Final Marks,Status'];
        results.forEach(r => csv.push(`${r.rollNo},${r.candidateName},${r.marks},${r.finalMarks},${r.passed ? 'Pass' : 'Fail'}`));
        const blob = new Blob([csv.join('\n')], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `results_${selectedExam}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                    <Calculator className="w-5 h-5 text-primary" />
                    <span className="text-sm font-semibold text-text-secondary">Result Processing & Compilation</span>
                </div>
                <select value={selectedExam} onChange={e => { setSelectedExam(e.target.value); setModerationApplied(false); setPublished(false); setModFactor(0); }}
                    className="lux-input px-3.5 py-2.5 text-sm min-w-[250px]">
                    <option value="">Select Exam</option>
                    {exams.map(e => <option key={e.id} value={e.id}>{e.subject} ({e.status})</option>)}
                </select>
            </div>

            {!selectedExam ? (
                <div className="lux-card p-12 text-center">
                    <Scale className="w-12 h-12 text-text-muted mx-auto mb-3" />
                    <p className="text-sm text-text-muted">Select an exam to process results</p>
                </div>
            ) : (
                <>
                    {/* Summary Stats */}
                    {summary && (
                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                            <StatsCard icon={Award} label="Total Students" value={summary.totalStudents} color="purple" />
                            <StatsCard icon={CheckCircle} label="Passed" value={summary.passed} color="emerald" />
                            <StatsCard icon={AlertTriangle} label="Failed" value={summary.failed} color="rose" />
                            <StatsCard icon={TrendingUp} label="Pass Rate" value={summary.passRate} suffix="%" color="sky" />
                            <StatsCard icon={Calculator} label="Average" value={summary.average} suffix={`/${summary.totalMarks}`} color="amber" />
                        </div>
                    )}

                    {/* Moderation & Scaling */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                        <div className="lux-card p-6">
                            <h3 className="text-sm font-bold text-text-primary mb-4 flex items-center gap-2">
                                <Sliders className="w-4 h-4 text-primary" /> Moderation & Scaling
                            </h3>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs font-semibold text-text-secondary mb-2">Moderation Factor: <span className="text-primary">{modFactor > 0 ? '+' : ''}{modFactor}%</span></label>
                                    <input type="range" min="-20" max="20" value={modFactor} onChange={e => setModFactor(+e.target.value)}
                                        className="w-full h-2 rounded-full appearance-none cursor-pointer" style={{ background: `linear-gradient(to right, #F43F5E 0%, #F1F5F9 50%, #10B981 100%)` }} />
                                    <div className="flex justify-between text-[9px] text-text-muted mt-1">
                                        <span>-20% (Strict)</span>
                                        <span>0% (No change)</span>
                                        <span>+20% (Lenient)</span>
                                    </div>
                                </div>
                                <div className="p-3 rounded-xl" style={{ background: '#F8FAFC', border: '1px solid #E2E8F0' }}>
                                    <p className="text-[10px] font-bold text-text-muted uppercase tracking-wider mb-2">Formula Preview</p>
                                    <p className="text-xs text-text-secondary font-mono">
                                        Final = Original × (1 + {modFactor / 100}) = Original × {(1 + modFactor / 100).toFixed(2)}
                                    </p>
                                </div>
                                <div className="flex gap-3">
                                    <button onClick={handleApplyModeration} disabled={modFactor === 0 || moderationApplied}
                                        className="lux-btn px-4 py-2.5 text-sm flex items-center gap-1.5 disabled:opacity-50">
                                        <Scale className="w-3.5 h-3.5" /> {moderationApplied ? 'Applied ✓' : 'Apply Moderation'}
                                    </button>
                                </div>
                                {moderationApplied && (
                                    <p className="text-xs text-accent-emerald font-medium">✓ Moderation of {modFactor > 0 ? '+' : ''}{modFactor}% applied to {results.length} scripts</p>
                                )}
                            </div>
                        </div>

                        <div className="lux-card p-6">
                            <h3 className="text-sm font-bold text-text-primary mb-4">Marks Distribution (Post-Processing)</h3>
                            <ResponsiveContainer width="100%" height={200}>
                                <BarChart data={marksDistribution}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                                    <XAxis dataKey="range" tick={{ fontSize: 10, fill: '#94A3B8' }} />
                                    <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} />
                                    <Tooltip contentStyle={chartTooltip} />
                                    <Bar dataKey="count" radius={[6, 6, 0, 0]} barSize={24}>
                                        {marksDistribution.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Dual Evaluation Comparison (if applicable) */}
                    {exam?.evaluationModel === 'Dual' && (
                        <div className="lux-card p-5">
                            <h3 className="text-sm font-bold text-text-primary mb-4 flex items-center gap-2">
                                <Scale className="w-4 h-4 text-accent-purple" /> Dual Evaluation Average
                            </h3>
                            <DataTable
                                columns={[
                                    { header: 'Roll No', accessor: 'rollNo', render: r => <span className="font-mono text-xs font-bold">{r.rollNo}</span> },
                                    { header: 'Evaluator 1', accessor: 'marks', render: r => <span className="font-bold">{r.marks ?? '—'}</span> },
                                    { header: 'Evaluator 2', accessor: 'secondMarks', render: r => <span className="font-bold">{r.secondMarks ?? '—'}</span> },
                                    {
                                        header: 'Final (Avg)', accessor: 'finalMarks', render: r => (
                                            <span className="font-extrabold text-primary">{r.finalMarks ?? r.marks}/{r.totalMarks}</span>
                                        )
                                    },
                                    {
                                        header: 'Result', accessor: 'passed', render: r => (
                                            <span className="lux-badge" style={{
                                                background: r.passed ? '#ECFDF5' : '#FFF1F2',
                                                color: r.passed ? '#059669' : '#E11D48',
                                                border: `1px solid ${r.passed ? '#A7F3D0' : '#FECDD3'}`,
                                            }}>{r.passed ? 'Pass' : 'Fail'}</span>
                                        )
                                    },
                                ]}
                                data={results.slice(0, 50)}
                                pageSize={8}
                            />
                        </div>
                    )}

                    {/* Full Results Table */}
                    <div className="lux-card p-5">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-sm font-bold text-text-primary">Final Results ({results.length} students)</h3>
                            <div className="flex gap-2">
                                <button onClick={handleExport} className="lux-btn-ghost px-3 py-2 text-xs flex items-center gap-1.5">
                                    <Download className="w-3.5 h-3.5" /> Export CSV
                                </button>
                                <button onClick={handlePublish} disabled={published} className="lux-btn px-3 py-2 text-xs flex items-center gap-1.5 disabled:opacity-50">
                                    <CheckCircle className="w-3.5 h-3.5" /> {published ? 'Published ✓' : 'Publish Results'}
                                </button>
                            </div>
                        </div>
                        <DataTable
                            columns={[
                                { header: 'Roll No', accessor: 'rollNo', render: r => <span className="font-mono text-xs font-bold">{r.rollNo}</span> },
                                { header: 'Candidate', accessor: 'candidateName' },
                                { header: 'Original', accessor: 'marks', render: r => <span className="text-xs">{r.marks ?? '—'}/{r.totalMarks}</span> },
                                {
                                    header: 'Final', accessor: 'finalMarks', render: r => (
                                        <span className="font-bold text-sm text-primary">{r.finalMarks ?? r.marks}/{r.totalMarks}</span>
                                    )
                                },
                                {
                                    header: 'Moderated', accessor: 'moderationApplied', render: r => (
                                        <span className={`text-xs font-medium ${r.moderationApplied ? 'text-accent-amber' : 'text-text-muted'}`}>
                                            {r.moderationApplied ? '✓ Yes' : 'No'}
                                        </span>
                                    )
                                },
                                {
                                    header: 'Result', accessor: 'passed', render: r => (
                                        <span className="lux-badge" style={{
                                            background: r.passed ? '#ECFDF5' : '#FFF1F2',
                                            color: r.passed ? '#059669' : '#E11D48',
                                            border: `1px solid ${r.passed ? '#A7F3D0' : '#FECDD3'}`,
                                        }}>{r.passed ? 'Pass' : 'Fail'}</span>
                                    )
                                },
                            ]}
                            data={results}
                            pageSize={10}
                        />
                    </div>

                    {published && (
                        <div className="p-4 rounded-2xl animate-fade-up" style={{ background: '#ECFDF5', border: '1px solid #A7F3D0' }}>
                            <div className="flex items-center gap-2">
                                <CheckCircle className="w-5 h-5 text-accent-emerald" />
                                <p className="text-sm font-bold text-accent-emerald">Results Published Successfully!</p>
                            </div>
                            <p className="text-xs text-text-muted mt-1">Results are now available to candidates and administrators.</p>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
