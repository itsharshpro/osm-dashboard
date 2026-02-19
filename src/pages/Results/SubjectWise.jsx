import { useMemo } from 'react';
import { getSubjectWiseResults } from '../../data/mockData';
import DataTable from '../../components/ui/DataTable';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';

const COLORS = ['#6366F1', '#10B981', '#F59E0B', '#F43F5E', '#0EA5E9', '#8B5CF6'];
const chartTooltip = { borderRadius: 14, border: '1px solid #E2E8F0', boxShadow: '0 4px 16px rgba(0,0,0,0.08)', background: '#FFFFFF' };

export default function SubjectWise() {
    const data = useMemo(() => getSubjectWiseResults(), []);
    return (
        <div className="space-y-6">
            <div className="lux-card p-6">
                <h3 className="text-sm font-bold text-text-primary mb-5">Subject-wise Average Marks</h3>
                <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={data.slice(0, 12)}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                        <XAxis dataKey="subject" tick={{ fontSize: 9, fill: '#94A3B8' }} angle={-25} textAnchor="end" height={80} />
                        <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} />
                        <Tooltip contentStyle={chartTooltip} />
                        <Bar dataKey="average" name="Avg Marks" radius={[8, 8, 0, 0]} barSize={24}>
                            {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
            <div className="lux-card p-5">
                <DataTable columns={[
                    { header: 'Subject', accessor: 'subject' },
                    { header: 'Students', accessor: 'count', render: r => <span className="font-bold">{r.count}</span> },
                    { header: 'Avg', accessor: 'average', render: r => <span className="font-bold">{r.average}</span> },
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
