import { useState, useMemo } from 'react';
import { getAnswerSheets, getExams } from '../../data/mockData';
import DataTable from '../../components/ui/DataTable';

export default function CandidateMarks() {
    const exams = getExams();
    const [selectedExam, setSelectedExam] = useState('all');

    const data = useMemo(() => {
        const sheets = selectedExam === 'all' ? getAnswerSheets() : getAnswerSheets(selectedExam);
        return sheets.filter(s => s.status === 'evaluated').map(s => {
            const exam = exams.find(e => e.id === s.examId);
            return {
                id: s.id, candidateName: s.candidateName, rollNo: s.rollNo,
                subject: exam?.subject || '', course: exam?.course || '',
                marks: s.marks, totalMarks: s.totalMarks,
                percentage: Math.round((s.marks / s.totalMarks) * 100),
                status: s.marks >= (exam?.passingMarks || 0) ? 'Pass' : 'Fail',
            };
        });
    }, [selectedExam]);

    return (
        <div className="space-y-5">
            <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-text-secondary">{data.length} results</p>
                <select value={selectedExam} onChange={e => setSelectedExam(e.target.value)} className="lux-input px-3.5 py-2.5 text-sm">
                    <option value="all">All Exams</option>
                    {exams.map(e => <option key={e.id} value={e.id}>{e.subject}</option>)}
                </select>
            </div>
            <div className="lux-card p-5">
                <DataTable columns={[
                    { header: 'Roll No', accessor: 'rollNo', render: r => <span className="font-mono text-xs font-bold">{r.rollNo}</span> },
                    { header: 'Name', accessor: 'candidateName' },
                    { header: 'Subject', accessor: 'subject', render: r => <span className="text-xs">{r.subject}</span> },
                    { header: 'Course', accessor: 'course', render: r => <span className="text-xs">{r.course}</span> },
                    { header: 'Marks', accessor: 'marks', render: r => <span className="font-bold">{r.marks}/{r.totalMarks}</span> },
                    { header: '%', accessor: 'percentage', render: r => <span className="font-bold">{r.percentage}%</span> },
                    {
                        header: 'Result', accessor: 'status', render: r => (
                            <span className="lux-badge" style={{
                                background: r.status === 'Pass' ? '#ECFDF5' : '#FFF1F2',
                                color: r.status === 'Pass' ? '#059669' : '#E11D48',
                                border: `1px solid ${r.status === 'Pass' ? '#A7F3D0' : '#FECDD3'}`,
                            }}>{r.status}</span>
                        )
                    },
                ]} data={data} />
            </div>
        </div>
    );
}
