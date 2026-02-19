import { useState, useMemo } from 'react';
import { getStats, getExams, getEvaluatorProgress } from '../data/mockData';
import StatsCard from '../components/ui/StatsCard';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, AreaChart, Area } from 'recharts';
import { FileText, Users, UserCheck, CheckCircle, Clock, TrendingUp, Activity, Calendar as CalendarIcon } from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, isToday, isSameMonth } from 'date-fns';

const COLORS = ['#6366F1', '#10B981', '#F59E0B', '#F43F5E', '#0EA5E9', '#8B5CF6'];

const chartTooltip = {
    borderRadius: 14,
    border: '1px solid #E2E8F0',
    boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
    background: '#FFFFFF',
    padding: '8px 12px',
};

export default function Dashboard() {
    const stats = getStats();
    const exams = getExams();
    const [activityPeriod, setActivityPeriod] = useState('week');
    const activity = useMemo(() => [
        { user: 'Dr. Sharma', action: 'evaluated 5 answer sheets', time: '2 min ago' },
        { user: 'Admin', action: 'created new exam', time: '15 min ago' },
        { user: 'Dr. Patel', action: 'completed evaluation batch', time: '1 hr ago' },
        { user: 'System', action: 'auto-evaluated 12 sheets', time: '2 hrs ago' },
        { user: 'Dr. Kumar', action: 'assigned to Mathematics', time: '3 hrs ago' },
        { user: 'Admin', action: 'uploaded 20 answer sheets', time: '4 hrs ago' },
        { user: 'Dr. Singh', action: 'started evaluation', time: '5 hrs ago' },
        { user: 'System', action: 'generated progress report', time: '6 hrs ago' },
    ], []);
    const evaluatorProgress = getEvaluatorProgress().slice(0, 6);

    const statusData = useMemo(() => [
        { name: 'Evaluated', value: stats.evaluatedSheets, fill: '#10B981' },
        { name: 'In Progress', value: stats.inProgressSheets, fill: '#F59E0B' },
        { name: 'Pending', value: stats.pendingSheets, fill: '#F43F5E' },
    ], [stats]);

    const weeklyData = useMemo(() => {
        const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        return days.map(d => ({
            day: d,
            evaluated: Math.floor(Math.random() * 40) + 10,
            uploaded: Math.floor(Math.random() * 30) + 5,
        }));
    }, []);

    const monthlyData = useMemo(() => {
        return Array.from({ length: 30 }, (_, i) => ({
            day: `${i + 1}`,
            evaluated: Math.floor(Math.random() * 50) + 8,
            uploaded: Math.floor(Math.random() * 35) + 3,
        }));
    }, []);

    const chartData = activityPeriod === 'week' ? weeklyData : monthlyData;

    // Calendar
    const today = new Date();
    const monthStart = startOfMonth(today);
    const monthEnd = endOfMonth(today);
    const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });
    const startDay = getDay(monthStart);
    const dayNames = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

    return (
        <div className="space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <StatsCard icon={FileText} label="Total Exams" value={stats.totalExams} color="purple" trend={12} trendLabel="vs last month" />
                <StatsCard icon={Users} label="Candidates" value={stats.totalCandidates} color="sky" trend={8} trendLabel="vs last month" />
                <StatsCard icon={UserCheck} label="Evaluators" value={stats.totalEvaluators} color="orange" trend={5} trendLabel="vs last month" />
                <StatsCard icon={CheckCircle} label="Evaluated" value={stats.evaluatedSheets} color="emerald" trend={-3} trendLabel="vs last week" />
            </div>

            {/* Row 2: Pie + Area */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {/* Pie Chart */}
                <div className="lux-card p-6">
                    <h3 className="text-sm font-bold text-text-primary mb-5">Evaluation Status</h3>
                    <div className="flex items-center gap-6">
                        <ResponsiveContainer width="55%" height={170}>
                            <PieChart>
                                <Pie data={statusData} innerRadius={45} outerRadius={70} paddingAngle={4} dataKey="value" stroke="none">
                                    {statusData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                                </Pie>
                                <Tooltip contentStyle={chartTooltip} />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="space-y-3">
                            {statusData.map(d => (
                                <div key={d.name} className="flex items-center gap-2.5">
                                    <div className="w-2.5 h-2.5 rounded-full" style={{ background: d.fill }} />
                                    <div>
                                        <p className="text-sm font-bold text-text-primary">{d.value.toLocaleString()}</p>
                                        <p className="text-[10px] text-text-muted">{d.name}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Area Chart */}
                <div className="lux-card p-6 lg:col-span-2">
                    <div className="flex items-center justify-between mb-5">
                        <h3 className="text-sm font-bold text-text-primary">{activityPeriod === 'week' ? 'Weekly' : 'Monthly'} Activity</h3>
                        <div className="lux-segmented">
                            <button className={activityPeriod === 'week' ? 'active' : ''} onClick={() => setActivityPeriod('week')}>Week</button>
                            <button className={activityPeriod === 'month' ? 'active' : ''} onClick={() => setActivityPeriod('month')}>Month</button>
                        </div>
                    </div>
                    <ResponsiveContainer width="100%" height={200}>
                        <AreaChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                            <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#94A3B8' }} />
                            <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} />
                            <Tooltip contentStyle={chartTooltip} />
                            <Area type="monotone" dataKey="evaluated" stroke="#6366F1" strokeWidth={2} fill="#6366F1" fillOpacity={0.08} dot={false} />
                            <Area type="monotone" dataKey="uploaded" stroke="#F97316" strokeWidth={2} fill="#F97316" fillOpacity={0.06} dot={false} />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Row 3: Bar Chart + Calendar + Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {/* Evaluator Bar */}
                <div className="lux-card p-6">
                    <h3 className="text-sm font-bold text-text-primary mb-5 flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-primary" /> Evaluator Progress
                    </h3>
                    <ResponsiveContainer width="100%" height={220}>
                        <BarChart data={evaluatorProgress} layout="vertical">
                            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" horizontal={false} />
                            <XAxis type="number" tick={{ fontSize: 10, fill: '#94A3B8' }} />
                            <YAxis dataKey="name" type="category" tick={{ fontSize: 10, fill: '#64748B' }} width={70} />
                            <Tooltip contentStyle={chartTooltip} />
                            <Bar dataKey="evaluated" fill="#6366F1" radius={[0, 6, 6, 0]} barSize={14} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Calendar */}
                <div className="lux-card p-6">
                    <h3 className="text-sm font-bold text-text-primary mb-4 flex items-center gap-2">
                        <CalendarIcon className="w-4 h-4 text-secondary" /> {format(today, 'MMMM yyyy')}
                    </h3>
                    <div className="grid grid-cols-7 gap-0.5">
                        {dayNames.map(d => (
                            <div key={d} className="text-center text-[10px] font-bold text-text-muted py-1.5">{d}</div>
                        ))}
                        {Array.from({ length: startDay }, (_, i) => <div key={`empty-${i}`} />)}
                        {daysInMonth.map(day => (
                            <div key={day.toISOString()}
                                className={`text-center text-xs py-2 rounded-lg font-medium transition-all duration-150 cursor-default
                  ${isToday(day) ? 'text-white font-bold' : 'text-text-secondary hover:bg-canvas'}`}
                                style={isToday(day) ? {
                                    background: '#6366F1',
                                    boxShadow: '0 2px 8px rgba(99,102,241,0.3)',
                                } : {}}
                            >
                                {format(day, 'd')}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Activity Feed */}
                <div className="lux-card p-6">
                    <h3 className="text-sm font-bold text-text-primary mb-4 flex items-center gap-2">
                        <Activity className="w-4 h-4 text-accent-emerald" /> Recent Activity
                    </h3>
                    <div className="space-y-3 max-h-[260px] overflow-y-auto pr-1">
                        {activity.slice(0, 8).map((a, i) => (
                            <div key={i} className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-canvas transition-colors duration-150">
                                <div className="w-8 h-8 rounded-xl flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0 mt-0.5"
                                    style={{ background: COLORS[i % COLORS.length] }}>
                                    {a.user.charAt(0)}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs text-text-primary">
                                        <span className="font-semibold">{a.user}</span>{' '}
                                        <span className="text-text-muted">{a.action}</span>
                                    </p>
                                    <p className="text-[10px] text-text-muted mt-0.5">{a.time}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Row 4: Overall Progress */}
            <div className="lux-card p-6">
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <h3 className="text-sm font-bold text-text-primary">Overall Evaluation Progress</h3>
                        <p className="text-xs text-text-muted mt-0.5">{stats.evaluatedSheets} of {stats.totalSheets} answer sheets evaluated</p>
                    </div>
                    <span className="text-2xl font-extrabold text-primary">{stats.evaluationPercentage}%</span>
                </div>
                <div className="lux-progress h-3">
                    <div className="lux-progress-bar" style={{
                        width: `${stats.evaluationPercentage}%`,
                        boxShadow: '0 1px 4px rgba(99,102,241,0.3)',
                    }} />
                </div>
            </div>
        </div>
    );
}
