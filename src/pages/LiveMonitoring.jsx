import { useMemo } from 'react';
import { getExams, getEvaluators, getAnswerSheets, getEvaluatorProgress } from '../data/mockData';
import StatsCard from '../components/ui/StatsCard';
import DataTable from '../components/ui/DataTable';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell, LineChart, Line, ScatterChart, Scatter, ZAxis } from 'recharts';
import { Activity, FileText, Users, Clock, TrendingUp, AlertTriangle, Eye, BarChart3 } from 'lucide-react';

const COLORS = ['#6366F1', '#10B981', '#F59E0B', '#F43F5E', '#0EA5E9', '#8B5CF6', '#EC4899', '#14B8A6'];
const chartTooltip = { borderRadius: 14, border: '1px solid #E2E8F0', boxShadow: '0 4px 16px rgba(0,0,0,0.08)', background: '#FFFFFF' };

export default function LiveMonitoring() {
    const exams = getExams();
    const evaluators = getEvaluators().filter(e => e.status === 'active');
    const allSheets = getAnswerSheets();
    const progress = getEvaluatorProgress();

    const stats = useMemo(() => ({
        total: allSheets.length,
        assigned: allSheets.filter(s => s.evaluatorId).length,
        pending: allSheets.filter(s => s.status === 'pending').length,
        completed: allSheets.filter(s => s.status === 'evaluated').length,
        inProgress: allSheets.filter(s => s.status === 'in-progress').length,
    }), [allSheets]);

    // Evaluator productivity
    const productivity = useMemo(() => evaluators.slice(0, 12).map(ev => ({
        id: ev.id, name: ev.name.split(' ')[0],
        scriptsPerHour: ev.scriptsPerHour,
        avgTime: ev.avgTimePerScript,
        evaluated: progress.find(p => p.id === ev.id)?.evaluated || 0,
        pending: progress.find(p => p.id === ev.id)?.pending || 0,
        percentage: progress.find(p => p.id === ev.id)?.percentage || 0,
    })), [evaluators, progress]);

    // Heatmap data: evaluators × hours
    const heatmapData = useMemo(() => {
        const hours = Array.from({ length: 12 }, (_, i) => i + 8);
        return hours.map(hour => {
            const entry = { hour: `${hour}:00` };
            evaluators.slice(0, 8).forEach(ev => {
                entry[ev.name.split(' ')[0]] = Math.floor(Math.random() * 10);
            });
            return entry;
        });
    }, [evaluators]);

    // Variance detection
    const overallAvg = useMemo(() => {
        const evaluated = allSheets.filter(s => s.status === 'evaluated' && s.marks !== null);
        return evaluated.length > 0 ? evaluated.reduce((a, s) => a + (s.marks / s.totalMarks * 100), 0) / evaluated.length : 50;
    }, [allSheets]);

    const varianceData = useMemo(() => evaluators.slice(0, 10).map(ev => {
        const sheets = allSheets.filter(s => s.evaluatorId === ev.id && s.status === 'evaluated');
        const avg = sheets.length > 0 ? sheets.reduce((a, s) => a + (s.marks / s.totalMarks * 100), 0) / sheets.length : 50;
        const deviation = avg - overallAvg;
        return { name: ev.name.split(' ')[0], avg: Math.round(avg), deviation: Math.round(deviation * 10) / 10, count: sheets.length };
    }), [evaluators, allSheets, overallAvg]);

    // Question difficulty
    const questionDifficulty = useMemo(() => {
        const qMap = {};
        allSheets.filter(s => s.status === 'evaluated').forEach(s => {
            (s.questionWiseMarks || []).forEach(q => {
                if (!qMap[q.questionNo]) qMap[q.questionNo] = { total: 0, count: 0, max: q.maxMarks };
                qMap[q.questionNo].total += (q.marksObtained || 0);
                qMap[q.questionNo].count++;
            });
        });
        return Object.entries(qMap).slice(0, 20).map(([qNo, data]) => ({
            question: `Q${qNo}`,
            avg: data.count > 0 ? Math.round((data.total / data.count) * 10) / 10 : 0,
            max: data.max,
            difficulty: data.count > 0 ? Math.round((1 - data.total / (data.count * data.max)) * 100) : 50,
        }));
    }, [allSheets]);

    return (
        <div className="space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                <StatsCard icon={FileText} label="Total Scripts" value={stats.total} color="purple" />
                <StatsCard icon={Users} label="Assigned" value={stats.assigned} color="sky" />
                <StatsCard icon={Clock} label="Pending" value={stats.pending} color="rose" />
                <StatsCard icon={Activity} label="In Progress" value={stats.inProgress} color="amber" />
                <StatsCard icon={TrendingUp} label="Completed" value={stats.completed} color="emerald" />
            </div>

            {/* Row 1: Productivity Table + Bias Chart */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="lux-card p-5">
                    <h3 className="text-sm font-bold text-text-primary mb-4 flex items-center gap-2">
                        <Activity className="w-4 h-4 text-primary" /> Evaluator Productivity
                    </h3>
                    <DataTable
                        columns={[
                            { header: 'Evaluator', accessor: 'name' },
                            { header: 'Scripts/Hr', accessor: 'scriptsPerHour', render: r => <span className="font-bold text-primary">{r.scriptsPerHour}</span> },
                            { header: 'Avg Time', accessor: 'avgTime', render: r => <span className="text-xs">{r.avgTime} min</span> },
                            { header: 'Evaluated', accessor: 'evaluated', render: r => <span className="font-bold text-accent-emerald">{r.evaluated}</span> },
                            {
                                header: 'Completion', accessor: 'percentage', render: r => (
                                    <div className="flex items-center gap-2">
                                        <div className="w-14 lux-progress h-[5px]"><div className="lux-progress-bar" style={{ width: `${r.percentage}%` }} /></div>
                                        <span className="text-xs font-bold">{r.percentage}%</span>
                                    </div>
                                )
                            },
                        ]}
                        data={productivity}
                        pageSize={6}
                    />
                </div>

                <div className="lux-card p-6">
                    <h3 className="text-sm font-bold text-text-primary mb-4 flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-accent-amber" /> Bias & Leniency Analysis
                    </h3>
                    <p className="text-[10px] text-text-muted mb-3">Evaluator avg (%) vs Overall avg ({Math.round(overallAvg)}%)</p>
                    <ResponsiveContainer width="100%" height={220}>
                        <BarChart data={varianceData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                            <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#94A3B8' }} />
                            <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} />
                            <Tooltip contentStyle={chartTooltip} />
                            <Bar dataKey="avg" name="Avg %" radius={[6, 6, 0, 0]} barSize={20}>
                                {varianceData.map((entry, i) => <Cell key={i} fill={entry.deviation > 5 ? '#10B981' : entry.deviation < -5 ? '#F43F5E' : '#6366F1'} />)}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Row 2: Variance + Question Difficulty */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="lux-card p-6">
                    <h3 className="text-sm font-bold text-text-primary mb-4 flex items-center gap-2">
                        <Eye className="w-4 h-4 text-primary" /> Evaluator Variance Detection
                    </h3>
                    <div className="space-y-2 max-h-[260px] overflow-y-auto">
                        {varianceData.sort((a, b) => Math.abs(b.deviation) - Math.abs(a.deviation)).map(v => (
                            <div key={v.name} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: Math.abs(v.deviation) > 8 ? '#FFF1F2' : '#F8FAFC', border: `1px solid ${Math.abs(v.deviation) > 8 ? '#FECDD3' : '#E2E8F0'}` }}>
                                <div className="w-8 h-8 rounded-xl flex items-center justify-center text-[10px] font-bold text-white" style={{ background: '#6366F1' }}>
                                    {v.name.charAt(0)}
                                </div>
                                <div className="flex-1">
                                    <p className="text-xs font-semibold text-text-primary">{v.name}</p>
                                    <p className="text-[10px] text-text-muted">{v.count} scripts evaluated</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm font-bold" style={{ color: v.deviation > 5 ? '#059669' : v.deviation < -5 ? '#E11D48' : '#64748B' }}>
                                        {v.deviation > 0 ? '+' : ''}{v.deviation}%
                                    </p>
                                    <p className="text-[9px] text-text-muted">{Math.abs(v.deviation) > 8 ? '⚠ Significant' : 'Normal'}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="lux-card p-6">
                    <h3 className="text-sm font-bold text-text-primary mb-4 flex items-center gap-2">
                        <BarChart3 className="w-4 h-4 text-secondary" /> Question Difficulty Trends
                    </h3>
                    <ResponsiveContainer width="100%" height={260}>
                        <LineChart data={questionDifficulty}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                            <XAxis dataKey="question" tick={{ fontSize: 10, fill: '#94A3B8' }} />
                            <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} domain={[0, 100]} />
                            <Tooltip contentStyle={chartTooltip} />
                            <Line type="monotone" dataKey="difficulty" name="Difficulty %" stroke="#F43F5E" strokeWidth={2} dot={{ fill: '#F43F5E', r: 3 }} />
                            <Line type="monotone" dataKey="avg" name="Avg Marks" stroke="#6366F1" strokeWidth={2} dot={{ fill: '#6366F1', r: 3 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Heatmap (simulated as bar chart by hour) */}
            <div className="lux-card p-6">
                <h3 className="text-sm font-bold text-text-primary mb-4 flex items-center gap-2">
                    <Activity className="w-4 h-4 text-accent-emerald" /> Evaluation Activity Heatmap (Scripts per Hour)
                </h3>
                <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={heatmapData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                        <XAxis dataKey="hour" tick={{ fontSize: 10, fill: '#94A3B8' }} />
                        <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} />
                        <Tooltip contentStyle={chartTooltip} />
                        {evaluators.slice(0, 6).map((ev, i) => (
                            <Bar key={ev.id} dataKey={ev.name.split(' ')[0]} stackId="a" fill={COLORS[i % COLORS.length]} barSize={28} />
                        ))}
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
