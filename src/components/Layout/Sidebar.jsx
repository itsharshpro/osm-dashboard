import { NavLink, useLocation } from 'react-router-dom';
import { useState, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
    LayoutDashboard, FileText, Users, UserCheck, BarChart3,
    ClipboardList, ChevronDown, ChevronLeft, ChevronRight,
    Award, BookOpen, GraduationCap, RefreshCw, Bot, HelpCircle, Layers,
    Activity, Shuffle, PenTool, Home, Calculator
} from 'lucide-react';

const allNavItems = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'client', 'evaluator'] },
    { path: '/evaluator-home', label: 'My Evaluation', icon: Home, roles: ['evaluator'] },
    { path: '/exams', label: 'Examinations', icon: FileText, roles: ['admin', 'client', 'evaluator'] },
    { path: '/candidates', label: 'Candidates', icon: Users, roles: ['admin'] },
    { path: '/evaluators', label: 'Evaluators', icon: UserCheck, roles: ['admin'] },
    { path: '/evaluator-assignment', label: 'Assignment', icon: Shuffle, roles: ['admin'] },
    { path: '/live-monitoring', label: 'Live Monitoring', icon: Activity, roles: ['admin'] },
    {
        label: 'Results', icon: Award, roles: ['admin', 'client', 'evaluator'],
        children: [
            { path: '/results/candidate-marks', label: 'Candidate Marks', icon: GraduationCap, roles: ['admin', 'client', 'evaluator'] },
            { path: '/results/subject-wise', label: 'Subject Wise', icon: BookOpen, roles: ['admin', 'client'] },
            { path: '/results/course-wise', label: 'Course Wise', icon: Layers, roles: ['admin', 'client'] },
            { path: '/results/semester-wise', label: 'Semester Wise', icon: BarChart3, roles: ['admin', 'client'] },
            { path: '/results/re-evaluation', label: 'Re-Evaluation', icon: RefreshCw, roles: ['admin'] },
            { path: '/results/auto-evaluation', label: 'Auto Evaluation', icon: Bot, roles: ['admin'] },
            { path: '/results/question-wise', label: 'Question Wise', icon: HelpCircle, roles: ['admin', 'evaluator'] },
            { path: '/results/question-evaluator', label: 'Q. Evaluator', icon: UserCheck, roles: ['admin', 'evaluator'] },
            { path: '/results/processing', label: 'Result Processing', icon: Calculator, roles: ['admin'] },
        ]
    },
    { path: '/analytics', label: 'Analytics', icon: BarChart3, roles: ['admin', 'client'] },
    { path: '/reports', label: 'Reports', icon: ClipboardList, roles: ['admin', 'client', 'evaluator'] },
];

export default function Sidebar({ collapsed, setCollapsed }) {
    const [resultsOpen, setResultsOpen] = useState(false);
    const location = useLocation();
    const { currentUser } = useAuth();
    const role = currentUser?.role || 'admin';
    const isResultsActive = location.pathname.startsWith('/results');

    const navItems = useMemo(() => {
        return allNavItems
            .filter(item => item.roles.includes(role))
            .map(item => {
                if (item.children) {
                    return { ...item, children: item.children.filter(child => child.roles.includes(role)) };
                }
                return item;
            });
    }, [role]);

    return (
        <aside
            className={`fixed top-0 left-0 h-screen z-30 flex flex-col transition-all duration-300 ease-in-out ${collapsed ? 'w-[72px]' : 'w-[260px]'}`}
            style={{
                background: '#FFFFFF',
                borderRight: '1px solid #E2E8F0',
                boxShadow: '2px 0 12px rgba(0,0,0,0.03)',
            }}
        >
            {/* Logo */}
            <div className={`flex items-center h-16 px-4 ${collapsed ? 'justify-center' : 'gap-3'}`}>
                <div className="w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0"
                    style={{
                        background: '#6366F1',
                        boxShadow: '0 2px 8px rgba(99,102,241,0.3), inset 0 1px 0 rgba(255,255,255,0.2)',
                    }}>
                    <FileText className="w-5 h-5 text-white" />
                </div>
                {!collapsed && (
                    <div className="animate-fade-in">
                        <p className="text-sm font-bold text-text-primary tracking-tight">GradeView</p>
                        <p className="text-[9px] font-semibold text-text-muted tracking-widest uppercase">OSM Dashboard</p>
                    </div>
                )}
            </div>

            {/* Separator */}
            <div className="mx-4 h-px bg-border-light" />

            {/* Navigation */}
            <nav className="flex-1 overflow-y-auto py-3 px-3 space-y-0.5">
                {navItems.map(item => {
                    if (item.children) {
                        return (
                            <div key={item.label}>
                                <button
                                    onClick={() => !collapsed && setResultsOpen(!resultsOpen)}
                                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-200
                    ${isResultsActive ? 'text-primary font-semibold bg-primary-light' : 'text-text-secondary hover:bg-canvas hover:text-text-primary'}`}
                                >
                                    <item.icon className="w-[18px] h-[18px] flex-shrink-0" />
                                    {!collapsed && (
                                        <>
                                            <span className="flex-1 text-left">{item.label}</span>
                                            <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-300 ${resultsOpen ? 'rotate-180' : ''}`} />
                                        </>
                                    )}
                                </button>

                                {!collapsed && (
                                    <div className={`overflow-hidden transition-all duration-300 ease-in-out ${resultsOpen ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'}`}>
                                        <div className="ml-4 pl-4 border-l-2 border-border-light space-y-0.5 py-1">
                                            {item.children.map(child => (
                                                <NavLink
                                                    key={child.path}
                                                    to={child.path}
                                                    className={({ isActive }) =>
                                                        `flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs transition-all duration-200
                            ${isActive ? 'text-primary font-semibold bg-primary-light' : 'text-text-muted hover:text-text-secondary hover:bg-canvas'}`
                                                    }
                                                >
                                                    <child.icon className="w-3.5 h-3.5" />
                                                    <span>{child.label}</span>
                                                </NavLink>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    }

                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-200
                ${isActive ? 'sidebar-item-active' : 'text-text-secondary hover:bg-canvas hover:text-text-primary'}`
                            }
                        >
                            <item.icon className="w-[18px] h-[18px] flex-shrink-0" />
                            {!collapsed && <span>{item.label}</span>}
                        </NavLink>
                    );
                })}
            </nav>

            {/* Collapse Toggle */}
            <div className="p-3 border-t border-border-light">
                <button
                    onClick={() => setCollapsed(!collapsed)}
                    className="w-full flex items-center justify-center gap-2 py-2 rounded-xl text-xs text-text-muted hover:bg-canvas hover:text-text-secondary transition-all duration-200"
                >
                    {collapsed ? <ChevronRight className="w-4 h-4" /> : <><ChevronLeft className="w-4 h-4" /><span>Collapse</span></>}
                </button>
            </div>
        </aside>
    );
}
