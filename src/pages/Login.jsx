import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff, LogIn, FileText, AlertTriangle } from 'lucide-react';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPw, setShowPw] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const demoCredentials = [
        { role: 'Admin', email: 'admin@osm.com', password: 'admin123', color: '#6366F1' },
        { role: 'Client', email: 'client@osm.com', password: 'client123', color: '#0284C7' },
        { role: 'Evaluator', email: 'eval@osm.com', password: 'eval123', color: '#059669' },
    ];

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        setTimeout(() => {
            const result = login(email, password);
            if (result.success) { navigate('/dashboard'); }
            else { setError(result.error || 'Invalid email or password'); setLoading(false); }
        }, 500);
    };

    const fillCredentials = (cred) => {
        setEmail(cred.email);
        setPassword(cred.password);
        setError('');
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
            style={{ background: '#F1F5F9' }}>

            {/* Decorative shapes — solid, no gradients */}
            <div className="absolute top-[-120px] right-[-80px] w-[300px] h-[300px] rounded-full opacity-[0.06]"
                style={{ background: '#6366F1' }} />
            <div className="absolute bottom-[-100px] left-[-60px] w-[250px] h-[250px] rounded-full opacity-[0.04]"
                style={{ background: '#F97316' }} />
            <div className="absolute top-[40%] left-[15%] w-[180px] h-[180px] rounded-full opacity-[0.03]"
                style={{ background: '#6366F1' }} />

            {/* Login Card */}
            <div className="w-full max-w-[420px] animate-pop-in"
                style={{
                    background: '#FFFFFF',
                    borderRadius: '28px',
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 4px 16px rgba(0,0,0,0.06), 0 16px 48px rgba(0,0,0,0.06)',
                    padding: '40px',
                }}>

                {/* Logo */}
                <div className="text-center mb-8">
                    <div className="w-16 h-16 rounded-3xl flex items-center justify-center mx-auto mb-4"
                        style={{
                            background: '#6366F1',
                            boxShadow: '0 4px 16px rgba(99,102,241,0.3), inset 0 1px 0 rgba(255,255,255,0.2)',
                        }}>
                        <FileText className="w-7 h-7 text-white" />
                    </div>
                    <h1 className="text-2xl font-extrabold text-text-primary tracking-tight">Welcome Back</h1>
                    <p className="text-sm text-text-muted mt-1">Sign in to your OSM Dashboard</p>
                </div>

                {/* Error */}
                {error && (
                    <div className="mb-5 px-4 py-3 rounded-2xl flex items-center gap-2.5 animate-fade-up"
                        style={{ background: '#FFF1F2', border: '1px solid #FECDD3' }}>
                        <AlertTriangle className="w-4 h-4 text-accent-rose flex-shrink-0" />
                        <p className="text-xs font-medium text-accent-rose">{error}</p>
                    </div>
                )}

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-semibold text-text-secondary mb-1.5">Email</label>
                        <input
                            type="email" value={email} onChange={e => setEmail(e.target.value)}
                            placeholder="admin@osm.com"
                            className="lux-input w-full px-4 py-3 text-sm" required
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-text-secondary mb-1.5">Password</label>
                        <div className="relative">
                            <input
                                type={showPw ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)}
                                placeholder="••••••••"
                                className="lux-input w-full px-4 py-3 pr-10 text-sm" required
                            />
                            <button type="button" onClick={() => setShowPw(!showPw)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary transition-colors">
                                {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                        </div>
                    </div>

                    <button type="submit" disabled={loading}
                        className="lux-btn w-full py-3.5 text-sm flex items-center justify-center gap-2 mt-2">
                        {loading ? (
                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                            <><LogIn className="w-4 h-4" /> Sign In</>
                        )}
                    </button>
                </form>

                {/* Demo Credentials */}
                <div className="mt-6 p-4 rounded-2xl"
                    style={{
                        background: '#F8FAFC',
                        border: '1px solid #E2E8F0',
                        boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.03)',
                    }}>
                    <p className="text-[10px] font-bold text-text-muted uppercase tracking-wider mb-3">Demo Credentials — Click to fill</p>
                    <div className="space-y-2">
                        {demoCredentials.map(cred => (
                            <button key={cred.role} type="button" onClick={() => fillCredentials(cred)}
                                className="w-full flex items-center gap-3 p-2.5 rounded-xl text-left transition-all duration-200 hover:bg-white"
                                style={{ border: '1px solid #E2E8F0' }}>
                                <div className="w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0"
                                    style={{ background: cred.color }}>
                                    {cred.role.charAt(0)}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-[11px] font-bold text-text-primary">{cred.role}</p>
                                    <p className="text-[10px] font-mono text-text-muted">{cred.email} / {cred.password}</p>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
