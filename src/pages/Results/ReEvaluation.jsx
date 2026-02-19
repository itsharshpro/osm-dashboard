import { useMemo, useState } from 'react';
import { getAnswerSheets, getExams } from '../../data/mockData';
import DataTable from '../../components/ui/DataTable';
import { RefreshCw } from 'lucide-react';

export default function ReEvaluation() {
    const exams = getExams();
    const [requests] = useState(() => {
        const sheets = getAnswerSheets().filter(s => s.status === 'evaluated');
        return sheets.slice(0, 40).map((s, i) => {
            const exam = exams.find(e => e.id === s.examId);
            const statuses = ['pending', 'approved', 'in-progress', 'completed', 'rejected'];
            return {
                id: `RE-${String(i + 1).padStart(3, '0')}`,
                candidateName: s.candidateName, rollNo: s.rollNo,
                subject: exam?.subject || '',
                originalMarks: s.marks, totalMarks: s.totalMarks,
                revisedMarks: statuses[i % 5] === 'completed' ? s.marks + Math.floor(Math.random() * 10) : null,
                reason: ['Marking error', 'Totaling mistake', 'Unevaluated question', 'Re-check requested', 'Answer not considered'][i % 5],
                status: statuses[i % 5], requestDate: s.evaluatedAt,
            };
        });
    });

    const statusStyle = {
        pending: { bg: '#FFFBEB', text: '#D97706', border: '#FDE68A' },
        approved: { bg: '#F0F9FF', text: '#0284C7', border: '#BAE6FD' },
        'in-progress': { bg: '#F5F3FF', text: '#7C3AED', border: '#DDD6FE' },
        completed: { bg: '#ECFDF5', text: '#059669', border: '#A7F3D0' },
        rejected: { bg: '#FFF1F2', text: '#E11D48', border: '#FECDD3' },
    };

    return (
        <div className="space-y-5">
            <div className="flex items-center gap-2.5">
                <RefreshCw className="w-5 h-5 text-primary" />
                <span className="text-sm font-semibold text-text-secondary">{requests.length} re-evaluation requests</span>
            </div>
            <div className="lux-card p-5">
                <DataTable columns={[
                    { header: 'ID', accessor: 'id', render: r => <span className="font-mono text-xs font-bold">{r.id}</span> },
                    { header: 'Candidate', accessor: 'candidateName' },
                    { header: 'Roll No', accessor: 'rollNo', render: r => <span className="text-xs">{r.rollNo}</span> },
                    { header: 'Subject', accessor: 'subject', render: r => <span className="text-xs">{r.subject}</span> },
                    { header: 'Original', accessor: 'originalMarks', render: r => <span className="font-bold">{r.originalMarks}/{r.totalMarks}</span> },
                    { header: 'Revised', accessor: 'revisedMarks', render: r => r.revisedMarks ? <span className="font-bold text-accent-emerald">{r.revisedMarks}/{r.totalMarks}</span> : <span className="text-text-muted text-xs">—</span> },
                    { header: 'Reason', accessor: 'reason', render: r => <span className="text-xs">{r.reason}</span> },
                    {
                        header: 'Status', accessor: 'status', render: r => {
                            const s = statusStyle[r.status] || statusStyle.pending;
                            return <span className="lux-badge" style={{ background: s.bg, color: s.text, border: `1px solid ${s.border}` }}>{r.status}</span>;
                        }
                    },
                ]} data={requests} />
            </div>
        </div>
    );
}
