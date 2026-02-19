import { useMemo, useState } from 'react';
import { getAnswerSheets, getExams } from '../../data/mockData';
import DataTable from '../../components/ui/DataTable';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';

const COLORS = ['#6366F1', '#10B981', '#F59E0B', '#F43F5E', '#0EA5E9', '#8B5CF6', '#EC4899', '#14B8A6'];
const chartTooltip = { borderRadius: 14, border: '1px solid #E2E8F0', boxShadow: '0 4px 16px rgba(0,0,0,0.08)', background: '#FFFFFF' };

export default function QuestionWiseDetails() {
    const exams = getExams().filter(e => e.status !== 'draft');
    const [selectedExam, setSelectedExam] = useState(exams[0]?.id || '');

    const questionData = useMemo(() => {
        if (!selectedExam) return [];
        const sheets = getAnswerSheets(selectedExam).filter(s => s.status === 'evaluated' && s.questionWiseMarks.length > 0);
        if (sheets.length === 0) return [];
        const qCount = sheets[0].questionWiseMarks.length;
        return Array.from({ length: qCount }, (_, qi) => {
            const marks = sheets.map(s => s.questionWiseMarks[qi]?.marksObtained || 0);
            const max = sheets[0].questionWiseMarks[qi]?.maxMarks || 1;
            const avg = marks.reduce((a, b) => a + b, 0) / marks.length;
            const attempted = marks.filter(m => m > 0).length;
            return { question: `Q${qi + 1}`, avgMarks: Math.round(avg * 10) / 10, maxMarks: max, attempted, total: sheets.length, attemptPct: Math.round((attempted / sheets.length) * 100), scorePct: Math.round((avg / max) * 100) };
        });
    }, [selectedExam]);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-text-secondary">Question-wise analysis</span>
                <select value={selectedExam} onChange={e => setSelectedExam(e.target.value)} className="lux-input px-3.5 py-2.5 text-sm min-w-[200px]">
                    {exams.map(e => <option key={e.id} value={e.id}>{e.subject}</option>)}
                </select>
            </div>
            {questionData.length > 0 && (<>
                <div className="lux-card p-6">
                    <h3 className="text-sm font-bold text-text-primary mb-5">Average Score per Question</h3>
                    <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={questionData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                            <XAxis dataKey="question" tick={{ fontSize: 10, fill: '#94A3B8' }} />
                            <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} />
                            <Tooltip contentStyle={chartTooltip} />
                            <Bar dataKey="avgMarks" name="Avg Marks" radius={[8, 8, 0, 0]} barSize={22}>
                                {questionData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
                <div className="lux-card p-5">
                    <DataTable columns={[
                        { header: 'Question', accessor: 'question', render: r => <span className="font-bold">{r.question}</span> },
                        { header: 'Max', accessor: 'maxMarks' },
                        { header: 'Avg', accessor: 'avgMarks', render: r => <span className="font-bold">{r.avgMarks}</span> },
                        {
                            header: 'Score %', accessor: 'scorePct', render: r => (
                                <div className="flex items-center gap-2">
                                    <div className="w-14 lux-progress h-[5px]"><div className="lux-progress-bar" style={{ width: `${r.scorePct}%`, background: r.scorePct >= 60 ? '#10B981' : r.scorePct >= 40 ? '#F59E0B' : '#F43F5E', boxShadow: 'none' }} /></div>
                                    <span className="text-xs font-bold text-text-secondary">{r.scorePct}%</span>
                                </div>
                            )
                        },
                        { header: 'Attempted', accessor: 'attempted', render: r => <span className="text-xs">{r.attempted}/{r.total}</span> },
                        { header: 'Attempt %', accessor: 'attemptPct', render: r => <span className="text-xs font-bold">{r.attemptPct}%</span> },
                    ]} data={questionData} searchable={false} pageSize={50} />
                </div>
            </>)}
        </div>
    );
}
