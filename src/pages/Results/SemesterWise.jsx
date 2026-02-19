import { useMemo } from 'react';
import { getSemesterWiseResults } from '../../data/mockData';
import DataTable from '../../components/ui/DataTable';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend, LineChart, Line } from 'recharts';

const chartTooltip = { borderRadius: 14, border: '1px solid #E2E8F0', boxShadow: '0 4px 16px rgba(0,0,0,0.08)', background: '#FFFFFF' };

export default function SemesterWise() {
    const data = useMemo(() => getSemesterWiseResults(), []);
    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="lux-card p-6">
                    <h3 className="text-sm font-bold text-text-primary mb-5">Semester-wise Pass/Fail</h3>
                    <ResponsiveContainer width="100%" height={240}>
                        <BarChart data={data}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                            <XAxis dataKey="semester" tick={{ fontSize: 10, fill: '#94A3B8' }} />
                            <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} />
                            <Tooltip contentStyle={chartTooltip} />
                            <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
                            <Bar dataKey="passed" name="Passed" fill="#10B981" radius={[6, 6, 0, 0]} barSize={16} />
                            <Bar dataKey="failed" name="Failed" fill="#F43F5E" radius={[6, 6, 0, 0]} barSize={16} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
                <div className="lux-card p-6">
                    <h3 className="text-sm font-bold text-text-primary mb-5">Average Marks Trend</h3>
                    <ResponsiveContainer width="100%" height={240}>
                        <LineChart data={data}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                            <XAxis dataKey="semester" tick={{ fontSize: 10, fill: '#94A3B8' }} />
                            <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} />
                            <Tooltip contentStyle={chartTooltip} />
                            <Line type="monotone" dataKey="avgMarks" stroke="#6366F1" strokeWidth={2.5} dot={{ fill: '#6366F1', r: 4 }} activeDot={{ r: 6 }} />
                            <Line type="monotone" dataKey="passRate" stroke="#10B981" strokeWidth={2} dot={{ fill: '#10B981', r: 4 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>
            <div className="lux-card p-5">
                <DataTable columns={[
                    { header: 'Semester', accessor: 'semester' },
                    { header: 'Students', accessor: 'totalStudents', render: r => <span className="font-bold">{r.totalStudents}</span> },
                    { header: 'Avg', accessor: 'avgMarks', render: r => <span className="font-bold">{r.avgMarks}</span> },
                    { header: 'Passed', accessor: 'passed', render: r => <span className="text-accent-emerald font-bold">{r.passed}</span> },
                    { header: 'Failed', accessor: 'failed', render: r => <span className="text-accent-rose font-bold">{r.failed}</span> },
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
