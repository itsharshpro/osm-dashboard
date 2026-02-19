import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import { useAuth } from '../../context/AuthContext';
import { Navigate } from 'react-router-dom';

export default function AppLayout() {
    const [collapsed, setCollapsed] = useState(false);
    const { isAuthenticated } = useAuth();

    if (!isAuthenticated) return <Navigate to="/login" replace />;

    return (
        <div className="min-h-screen" style={{ background: '#F1F5F9' }}>
            <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
            <div className={`transition-all duration-300 ${collapsed ? 'ml-[72px]' : 'ml-[260px]'}`}>
                <Topbar />
                <main className="p-6">
                    <div className="stagger-children">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
}
