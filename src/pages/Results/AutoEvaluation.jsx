import { useMemo } from 'react';
import { getAnswerSheets, getExams } from '../../data/mockData';
import DataTable from '../../components/ui/DataTable';
import StatsCard from '../../components/ui/StatsCard';
import { Bot, CheckCircle, AlertCircle, Clock } from 'lucide-react';

export default function AutoEvaluation() {
    const exams = getExams();
    const data = useMemo(() => {
        const sheets = getAnswerSheets().filter(s => s.status === 'evaluated');
        return sheets.slice(0, 60).map((s) => {
            const exam = exams.find(e => e.id === s.examId);
            const confidence = Math.round(70 + Math.random() * 30);
            return {
                id: s.id, candidateName: s.candidateName, rollNo: s.rollNo,
                subject: exam?.subject || '',
                autoMarks: Math.max(0, s.marks - Math.floor(Math.random() * 5)),
                manualMarks: s.marks, totalMarks: s.totalMarks, confidence,
                match: Math.abs(s.marks - (s.marks - Math.floor(Math.random() * 5))) <= 3 ? 'Match' : 'Mismatch',
            };
        });
    }, []);

    const matchCount = data.filter(d => d.match === 'Match').length;
    const avgConfidence = Math.round(data.reduce((a, d) => a + d.confidence, 0) / data.length);

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <StatsCard icon={Bot} label="Auto Evaluated" value={data.length} color="purple" />
                <StatsCard icon={CheckCircle} label="Matching" value={matchCount} color="emerald" />
                <StatsCard icon={AlertCircle} label="Mismatches" value={data.length - matchCount} color="rose" />
                <StatsCard icon={Clock} label="Avg Confidence" value={avgConfidence} suffix="%" color="sky" />
            </div>
            <div className="lux-card p-5">
                <DataTable columns={[
                    { header: 'Roll No', accessor: 'rollNo', render: r => <span className="font-mono text-xs font-bold">{r.rollNo}</span> },
                    { header: 'Name', accessor: 'candidateName' },
                    { header: 'Subject', accessor: 'subject', render: r => <span className="text-xs">{r.subject}</span> },
                    { header: 'Auto', accessor: 'autoMarks', render: r => <span className="font-bold">{r.autoMarks}/{r.totalMarks}</span> },
                    { header: 'Manual', accessor: 'manualMarks', render: r => <span className="font-bold">{r.manualMarks}/{r.totalMarks}</span> },
                    {
                        header: 'Confidence', accessor: 'confidence', render: r => (
                            <div className="flex items-center gap-2">
                                <div className="w-12 lux-progress h-[5px]">
                                    <div className="lux-progress-bar" style={{ width: `${r.confidence}%`, background: r.confidence >= 90 ? '#10B981' : r.confidence >= 75 ? '#F59E0B' : '#F43F5E', boxShadow: 'none' }} />
                                </div>
                                <span className="text-xs font-bold text-text-secondary">{r.confidence}%</span>
                            </div>
                        )
                    },
                    {
                        header: 'Result', accessor: 'match', render: r => (
                            <span className="lux-badge" style={{
                                background: r.match === 'Match' ? '#ECFDF5' : '#FFF1F2',
                                color: r.match === 'Match' ? '#059669' : '#E11D48',
                                border: `1px solid ${r.match === 'Match' ? '#A7F3D0' : '#FECDD3'}`,
                            }}>{r.match}</span>
                        )
                    },
                ]} data={data} />
            </div>
        </div>
    );
}
