import { useMemo } from 'react';
import { getCourseWiseResults } from '../../data/mockData';
import DataTable from '../../components/ui/DataTable';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';

const chartTooltip = { borderRadius: 14, border: '1px solid #E2E8F0', boxShadow: '0 4px 16px rgba(0,0,0,0.08)', background: '#FFFFFF' };

export default function CourseWise() {
    const data = useMemo(() => getCourseWiseResults(), []);
    return (
        <div className="space-y-6">
            <div className="lux-card p-6">
                <h3 className="text-sm font-bold text-text-primary mb-5">Course-wise Performance</h3>
                <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                        <XAxis dataKey="course" tick={{ fontSize: 9, fill: '#94A3B8' }} angle={-20} textAnchor="end" height={80} />
                        <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} />
                        <Tooltip contentStyle={chartTooltip} />
                        <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
                        <Bar dataKey="passed" name="Passed" fill="#10B981" radius={[6, 6, 0, 0]} barSize={16} />
                        <Bar dataKey="failed" name="Failed" fill="#F43F5E" radius={[6, 6, 0, 0]} barSize={16} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
            <div className="lux-card p-5">
                <DataTable columns={[
                    { header: 'Course', accessor: 'course' },
                    { header: 'Exams', accessor: 'exams', render: r => <span className="font-bold">{r.exams}</span> },
                    { header: 'Students', accessor: 'totalStudents', render: r => <span className="font-bold">{r.totalStudents}</span> },
                    { header: 'Avg', accessor: 'avgMarks', render: r => <span className="font-bold">{r.avgMarks}</span> },
                    {
                        header: 'Pass Rate', accessor: 'passRate', render: r => (
                            <div className="flex items-center gap-2"><div className="w-14 lux-progress h-[5px]"><div className="lux-progress-bar" style={{ width: `${r.passRate}%` }} /></div><span className="text-xs font-bold text-text-secondary">{r.passRate}%</span></div>
                        )
                    },
                ]} data={data} />
            </div>
        </div>
    );
}
