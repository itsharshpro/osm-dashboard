import { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Bell, LogOut, ChevronDown, Settings } from 'lucide-react';

const pageTitles = {
    '/dashboard': 'Dashboard',
    '/exams': 'Examinations',
    '/candidates': 'Candidates',
    '/evaluators': 'Evaluators',
    '/evaluator-assignment': 'Evaluator Assignment',
    '/live-monitoring': 'Live Monitoring',
    '/evaluator-home': 'My Evaluation',
    '/analytics': 'Analytics',
    '/reports': 'Reports',
    '/results/candidate-marks': 'Candidate Marks',
    '/results/subject-wise': 'Subject Wise Results',
    '/results/course-wise': 'Course Wise Results',
    '/results/semester-wise': 'Semester Wise Results',
    '/results/re-evaluation': 'Re-Evaluation',
    '/results/auto-evaluation': 'Auto Evaluation',
    '/results/question-wise': 'Question Analysis',
    '/results/question-evaluator': 'Evaluator Question Analysis',
    '/results/processing': 'Result Processing',
};

export default function Topbar() {
    const { currentUser, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const [showMenu, setShowMenu] = useState(false);
    const menuRef = useRef(null);

    const pageTitle = pageTitles[location.pathname] || (location.pathname.startsWith('/exams/') ? 'Exam Details' : location.pathname.startsWith('/osm-marking') ? 'On-Screen Marking' : 'Dashboard');

    useEffect(() => {
        const handler = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setShowMenu(false); };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <header className="h-16 flex items-center justify-between px-6"
            style={{
                background: '#FFFFFF',
                borderBottom: '1px solid #E2E8F0',
                boxShadow: '0 1px 4px rgba(0,0,0,0.02)',
            }}>

            {/* Page Title */}
            <div>
                <h1 className="text-lg font-bold text-text-primary tracking-tight">{pageTitle}</h1>
            </div>

            {/* Right Section */}
            <div className="flex items-center gap-3">
                {/* Notification Bell */}
                <button className="relative w-9 h-9 rounded-xl flex items-center justify-center hover:bg-canvas transition-colors duration-200">
                    <Bell className="w-[18px] h-[18px] text-text-muted" />
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full"
                        style={{ background: '#F97316', boxShadow: '0 0 0 2px white' }} />
                </button>

                {/* Divider */}
                <div className="w-px h-7 bg-border" />

                {/* User Menu */}
                <div ref={menuRef} className="relative">
                    <button
                        onClick={() => setShowMenu(!showMenu)}
                        className="flex items-center gap-2.5 py-1.5 pl-1.5 pr-3 rounded-2xl hover:bg-canvas transition-all duration-200"
                    >
                        <div className="w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold text-white"
                            style={{
                                background: '#6366F1',
                                boxShadow: '0 2px 6px rgba(99,102,241,0.25)',
                            }}>
                            {currentUser?.name?.charAt(0) || 'A'}
                        </div>
                        <div className="text-left hidden sm:block">
                            <p className="text-xs font-semibold text-text-primary leading-tight">{currentUser?.name || 'Admin'}</p>
                            <p className="text-[10px] text-text-muted leading-tight">{currentUser?.role || 'Administrator'}</p>
                        </div>
                        <ChevronDown className={`w-3.5 h-3.5 text-text-muted transition-transform duration-200 ${showMenu ? 'rotate-180' : ''}`} />
                    </button>

                    {showMenu && (
                        <div className="absolute right-0 top-full mt-2 w-52 py-2 animate-pop-in"
                            style={{
                                background: '#FFFFFF',
                                borderRadius: '16px',
                                border: '1px solid #E2E8F0',
                                boxShadow: '0 4px 16px rgba(0,0,0,0.08), 0 12px 40px rgba(0,0,0,0.06)',
                                zIndex: 50,
                            }}>
                            <div className="px-4 py-2.5 border-b border-border-light">
                                <p className="text-sm font-semibold text-text-primary">{currentUser?.name}</p>
                                <p className="text-[11px] text-text-muted">{currentUser?.email}</p>
                            </div>
                            <div className="py-1">
                                <button className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-text-secondary hover:bg-canvas transition-colors duration-150">
                                    <Settings className="w-4 h-4" /> Settings
                                </button>
                                <button onClick={handleLogout}
                                    className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-accent-rose hover:bg-red-50 transition-colors duration-150">
                                    <LogOut className="w-4 h-4" /> Sign Out
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}
