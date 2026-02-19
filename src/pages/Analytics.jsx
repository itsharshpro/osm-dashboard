import { useState, useMemo } from 'react';
import { getExams, getAnswerSheets, getEvaluatorProgress, getSubjectWiseResults, getMarksDistribution } from '../data/mockData';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell, PieChart, Pie, Legend, LineChart, Line, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts';
import { BarChart3, TrendingUp } from 'lucide-react';

const COLORS = ['#6366F1', '#10B981', '#F59E0B', '#F43F5E', '#0EA5E9', '#8B5CF6', '#EC4899', '#14B8A6'];

const chartTooltip = {
    borderRadius: 14, border: '1px solid #E2E8F0',
    boxShadow: '0 4px 16px rgba(0,0,0,0.08)', background: '#FFFFFF',
};

export default function Analytics() {
    const exams = getExams();
    const [selectedExam, setSelectedExam] = useState('all');

    const marksDistribution = useMemo(() => getMarksDistribution(selectedExam === 'all' ? null : selectedExam), [selectedExam]);
    const subjectResults = useMemo(() => getSubjectWiseResults(), []);
    const evaluatorProgress = useMemo(() => getEvaluatorProgress().slice(0, 10), []);

    const passFailData = useMemo(() => {
        const sheets = selectedExam === 'all' ? getAnswerSheets() : getAnswerSheets(selectedExam);
        const evaluated = sheets.filter(s => s.status === 'evaluated');
        const exam = selectedExam !== 'all' ? exams.find(e => e.id === selectedExam) : null;
        const passingPct = exam ? (exam.passingMarks / exam.totalMarks * 100) : 40;
        const passed = evaluated.filter(s => (s.marks / s.totalMarks * 100) >= passingPct).length;
        const failed = evaluated.length - passed;
        return [
            { name: 'Passed', value: passed, fill: '#10B981' },
            { name: 'Failed', value: failed, fill: '#F43F5E' },
        ];
    }, [selectedExam]);

    const avgMarksPerExam = useMemo(() => {
        return exams.filter(e => e.status !== 'draft').slice(0, 10).map(exam => {
            const sheets = getAnswerSheets(exam.id).filter(s => s.status === 'evaluated');
            const avg = sheets.length > 0 ? Math.round(sheets.reduce((a, s) => a + (s.marks || 0), 0) / sheets.length) : 0;
            return { name: exam.subject.substring(0, 12), avg, total: exam.totalMarks };
        });
    }, []);

    const evalSpeedData = useMemo(() => {
        return evaluatorProgress.map(ep => ({ name: ep.name.split(' ')[0], speed: ep.evaluated, pending: ep.pending }));
    }, [evaluatorProgress]);

    const radarData = useMemo(() => {
        return subjectResults.slice(0, 6).map(s => ({ subject: s.subject.substring(0, 10), passRate: s.passRate, average: s.average }));
    }, [subjectResults]);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                    <BarChart3 className="w-5 h-5 text-primary" />
                    <span className="text-sm font-semibold text-text-secondary">Analytics Overview</span>
                </div>
                <select value={selectedExam} onChange={e => setSelectedExam(e.target.value)} className="lux-input px-3.5 py-2.5 text-sm min-w-[200px]">
                    <option value="all">All Exams</option>
                    {exams.map(e => <option key={e.id} value={e.id}>{e.subject}</option>)}
                </select>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="lux-card p-6">
                    <h3 className="text-sm font-bold text-text-primary mb-5">Pass / Fail Rate</h3>
                    <div className="flex items-center gap-6">
                        <ResponsiveContainer width="50%" height={180}>
                            <PieChart>
                                <Pie data={passFailData} innerRadius={50} outerRadius={75} paddingAngle={4} dataKey="value" stroke="none" />
                                <Tooltip contentStyle={chartTooltip} />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="space-y-3">
                            {passFailData.map(d => (
                                <div key={d.name} className="flex items-center gap-3">
                                    <div className="w-3 h-3 rounded-full" style={{ background: d.fill }} />
                                    <div>
                                        <p className="text-sm font-bold text-text-primary">{d.value.toLocaleString()}</p>
                                        <p className="text-[10px] text-text-muted">{d.name}</p>
                                    </div>
                                </div>
                            ))}
                            <div className="pt-2 border-t border-border-light">
                                <p className="text-xs text-text-muted">Pass Rate</p>
                                <p className="text-xl font-extrabold text-primary">
                                    {passFailData[0].value + passFailData[1].value > 0
                                        ? Math.round((passFailData[0].value / (passFailData[0].value + passFailData[1].value)) * 100) : 0}%
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="lux-card p-6">
                    <h3 className="text-sm font-bold text-text-primary mb-5">Marks Distribution</h3>
                    <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={marksDistribution}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                            <XAxis dataKey="range" tick={{ fontSize: 10, fill: '#94A3B8' }} />
                            <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} />
                            <Tooltip contentStyle={chartTooltip} />
                            <Bar dataKey="count" radius={[8, 8, 0, 0]} barSize={24}>
                                {marksDistribution.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="lux-card p-6">
                    <h3 className="text-sm font-bold text-text-primary mb-5 flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-primary" /> Average Marks per Exam
                    </h3>
                    <ResponsiveContainer width="100%" height={220}>
                        <LineChart data={avgMarksPerExam}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                            <XAxis dataKey="name" tick={{ fontSize: 9, fill: '#94A3B8' }} angle={-30} textAnchor="end" height={60} />
                            <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} />
                            <Tooltip contentStyle={chartTooltip} />
                            <Line type="monotone" dataKey="avg" stroke="#6366F1" strokeWidth={2.5} dot={{ fill: '#6366F1', r: 4 }} activeDot={{ r: 6, strokeWidth: 0 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                <div className="lux-card p-6">
                    <h3 className="text-sm font-bold text-text-primary mb-5">Evaluator Performance</h3>
                    <ResponsiveContainer width="100%" height={220}>
                        <BarChart data={evalSpeedData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                            <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#94A3B8' }} />
                            <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} />
                            <Tooltip contentStyle={chartTooltip} />
                            <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
                            <Bar dataKey="speed" name="Evaluated" fill="#6366F1" radius={[6, 6, 0, 0]} barSize={16} />
                            <Bar dataKey="pending" name="Pending" fill="#F59E0B" radius={[6, 6, 0, 0]} barSize={16} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div className="lux-card p-6">
                <h3 className="text-sm font-bold text-text-primary mb-5">Subject-wise Performance Radar</h3>
                <div className="flex justify-center">
                    <ResponsiveContainer width="100%" height={300}>
                        <RadarChart data={radarData}>
                            <PolarGrid stroke="#E2E8F0" />
                            <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: '#64748B' }} />
                            <PolarRadiusAxis tick={{ fontSize: 9, fill: '#94A3B8' }} />
                            <Radar name="Pass Rate" dataKey="passRate" stroke="#6366F1" fill="#6366F1" fillOpacity={0.1} />
                            <Radar name="Avg Marks" dataKey="average" stroke="#10B981" fill="#10B981" fillOpacity={0.06} />
                            <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
                            <Tooltip contentStyle={chartTooltip} />
                        </RadarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
}
