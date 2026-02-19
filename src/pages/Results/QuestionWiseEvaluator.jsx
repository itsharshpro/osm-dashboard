import { useMemo, useState } from 'react';
import { getAnswerSheets, getExams, getEvaluators } from '../../data/mockData';
import DataTable from '../../components/ui/DataTable';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';

const EVAL_COLORS = ['#6366F1', '#10B981', '#F59E0B', '#F43F5E', '#0EA5E9'];
const chartTooltip = { borderRadius: 14, border: '1px solid #E2E8F0', boxShadow: '0 4px 16px rgba(0,0,0,0.08)', background: '#FFFFFF' };

export default function QuestionWiseEvaluator() {
    const exams = getExams().filter(e => e.status !== 'draft');
    const [selectedExam, setSelectedExam] = useState(exams[0]?.id || '');
    const evaluators = getEvaluators();

    const evaluatorData = useMemo(() => {
        if (!selectedExam) return [];
        const sheets = getAnswerSheets(selectedExam).filter(s => s.status === 'evaluated' && s.questionWiseMarks.length > 0);
        if (sheets.length === 0) return [];
        const evalMap = {};
        sheets.forEach(s => {
            if (!s.evaluatorId) return;
            if (!evalMap[s.evaluatorId]) { const ev = evaluators.find(e => e.id === s.evaluatorId); evalMap[s.evaluatorId] = { name: ev?.name || s.evaluatorId, questions: {} }; }
            s.questionWiseMarks.forEach(qm => {
                if (!evalMap[s.evaluatorId].questions[qm.questionNo]) evalMap[s.evaluatorId].questions[qm.questionNo] = { total: 0, count: 0, max: qm.maxMarks };
                evalMap[s.evaluatorId].questions[qm.questionNo].total += (qm.marksObtained || 0);
                evalMap[s.evaluatorId].questions[qm.questionNo].count++;
            });
        });
        const result = [];
        Object.entries(evalMap).forEach(([evId, evData]) => {
            Object.entries(evData.questions).forEach(([qNo, qData]) => {
                result.push({ id: `${evId}-Q${qNo}`, evaluator: evData.name, question: `Q${qNo}`, avgMarks: Math.round((qData.total / qData.count) * 10) / 10, maxMarks: qData.max, sheetsGraded: qData.count, avgPct: Math.round((qData.total / qData.count / qData.max) * 100) });
            });
        });
        return result;
    }, [selectedExam]);

    const chartData = useMemo(() => {
        if (!selectedExam) return [];
        const sheets = getAnswerSheets(selectedExam).filter(s => s.status === 'evaluated' && s.questionWiseMarks.length > 0);
        const evalNames = [...new Set(sheets.map(s => s.evaluatorName).filter(Boolean))].slice(0, 5);
        const qCount = sheets[0]?.questionWiseMarks.length || 0;
        return Array.from({ length: Math.min(qCount, 10) }, (_, qi) => {
            const entry = { question: `Q${qi + 1}` };
            evalNames.forEach(name => {
                const evSheets = sheets.filter(s => s.evaluatorName === name);
                entry[name] = evSheets.length > 0 ? Math.round(evSheets.reduce((a, s) => a + (s.questionWiseMarks[qi]?.marksObtained || 0), 0) / evSheets.length * 10) / 10 : 0;
            });
            return entry;
        });
    }, [selectedExam]);

    const evalNames = chartData.length > 0 ? Object.keys(chartData[0]).filter(k => k !== 'question') : [];

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-text-secondary">Evaluator-wise question analysis</span>
                <select value={selectedExam} onChange={e => setSelectedExam(e.target.value)} className="lux-input px-3.5 py-2.5 text-sm min-w-[200px]">
                    {exams.map(e => <option key={e.id} value={e.id}>{e.subject}</option>)}
                </select>
            </div>
            {chartData.length > 0 && (
                <div className="lux-card p-6">
                    <h3 className="text-sm font-bold text-text-primary mb-5">Evaluator Comparison per Question</h3>
                    <ResponsiveContainer width="100%" height={280}>
                        <BarChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                            <XAxis dataKey="question" tick={{ fontSize: 10, fill: '#94A3B8' }} />
                            <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} />
                            <Tooltip contentStyle={chartTooltip} />
                            <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 10 }} />
                            {evalNames.map((name, i) => <Bar key={name} dataKey={name} fill={EVAL_COLORS[i % 5]} radius={[4, 4, 0, 0]} barSize={12} />)}
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            )}
            <div className="lux-card p-5">
                <DataTable columns={[
                    { header: 'Evaluator', accessor: 'evaluator' },
                    { header: 'Question', accessor: 'question', render: r => <span className="font-bold">{r.question}</span> },
                    { header: 'Avg', accessor: 'avgMarks', render: r => <span className="font-bold">{r.avgMarks}</span> },
                    { header: 'Max', accessor: 'maxMarks' },
                    { header: 'Graded', accessor: 'sheetsGraded' },
                    {
                        header: 'Avg %', accessor: 'avgPct', render: r => (
                            <div className="flex items-center gap-2"><div className="w-12 lux-progress h-[5px]"><div className="lux-progress-bar" style={{ width: `${r.avgPct}%` }} /></div><span className="text-xs font-bold text-text-secondary">{r.avgPct}%</span></div>
                        )
                    },
                ]} data={evaluatorData} pageSize={15} />
            </div>
        </div>
    );
}
