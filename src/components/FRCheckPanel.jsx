import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { logFRCheck, getFRCheckLog } from '../data/mockData';
import { Camera, Check, X, AlertTriangle, Eye, Clock } from 'lucide-react';

export default function FRCheckPanel({ onClose }) {
    const { currentUser } = useAuth();
    const [stage, setStage] = useState('scanning'); // scanning | liveness | verified | failed
    const [livenessPrompt, setLivenessPrompt] = useState('');
    const prompts = ['Please blink your eyes', 'Turn your head slightly left', 'Smile briefly', 'Look up briefly'];

    useEffect(() => {
        // Simulate scanning
        const timer = setTimeout(() => {
            setStage('liveness');
            setLivenessPrompt(prompts[Math.floor(Math.random() * prompts.length)]);
        }, 2000);
        return () => clearTimeout(timer);
    }, []);

    const handleLivenessComplete = () => {
        setStage('verified');
        logFRCheck(currentUser?.id || 'unknown', 'verified');
        setTimeout(() => onClose(), 2500);
    };

    const handleFail = () => {
        setStage('failed');
        logFRCheck(currentUser?.id || 'unknown', 'failed');
    };

    const auditLog = getFRCheckLog(currentUser?.id).slice(-5);

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 modal-backdrop animate-fade-in" onClick={onClose}>
            <div className="w-full max-w-md animate-pop-in" onClick={e => e.stopPropagation()}
                style={{ background: '#FFFFFF', borderRadius: '24px', border: '1px solid #E2E8F0', boxShadow: '0 8px 32px rgba(0,0,0,0.15)' }}>

                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-border-light">
                    <h2 className="text-base font-bold text-text-primary flex items-center gap-2">
                        <Camera className="w-5 h-5 text-primary" /> Identity Verification
                    </h2>
                    <button onClick={onClose} className="w-8 h-8 rounded-xl flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-canvas transition-all duration-200" style={{ border: '1px solid #E2E8F0' }}>
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <div className="px-6 py-5 space-y-5">
                    {/* Webcam Placeholder */}
                    <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden" style={{ background: 'linear-gradient(135deg, #1E293B 0%, #0F172A 100%)' }}>
                        {/* Face outline */}
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-32 h-40 rounded-full border-2 border-dashed" style={{
                                borderColor: stage === 'verified' ? '#10B981' : stage === 'failed' ? '#F43F5E' : '#6366F1',
                                transition: 'border-color 0.3s ease',
                            }} />
                        </div>

                        {/* Status Indicator */}
                        <div className="absolute inset-0 flex items-center justify-center">
                            {stage === 'scanning' && (
                                <div className="text-center">
                                    <div className="w-10 h-10 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                                    <p className="text-xs text-white/80 font-medium">Scanning face...</p>
                                </div>
                            )}
                            {stage === 'liveness' && (
                                <div className="text-center">
                                    <Eye className="w-8 h-8 text-primary mx-auto mb-2 animate-pulse" />
                                    <p className="text-sm text-white font-bold">{livenessPrompt}</p>
                                    <p className="text-[10px] text-white/60 mt-1">Liveness detection active</p>
                                </div>
                            )}
                            {stage === 'verified' && (
                                <div className="text-center animate-pop-in">
                                    <div className="w-16 h-16 rounded-full mb-2 mx-auto flex items-center justify-center" style={{ background: '#ECFDF5', border: '3px solid #10B981' }}>
                                        <Check className="w-8 h-8 text-accent-emerald" />
                                    </div>
                                    <p className="text-sm text-white font-bold">Identity Verified ✓</p>
                                </div>
                            )}
                            {stage === 'failed' && (
                                <div className="text-center animate-pop-in">
                                    <div className="w-16 h-16 rounded-full mb-2 mx-auto flex items-center justify-center" style={{ background: '#FFF1F2', border: '3px solid #F43F5E' }}>
                                        <AlertTriangle className="w-8 h-8 text-accent-rose" />
                                    </div>
                                    <p className="text-sm text-white font-bold">Verification Failed</p>
                                </div>
                            )}
                        </div>

                        {/* Corner markers */}
                        {['top-2 left-2', 'top-2 right-2', 'bottom-2 left-2', 'bottom-2 right-2'].map((pos, i) => (
                            <div key={i} className={`absolute ${pos} w-4 h-4`} style={{
                                borderTop: i < 2 ? '2px solid rgba(99,102,241,0.5)' : 'none',
                                borderBottom: i >= 2 ? '2px solid rgba(99,102,241,0.5)' : 'none',
                                borderLeft: i % 2 === 0 ? '2px solid rgba(99,102,241,0.5)' : 'none',
                                borderRight: i % 2 === 1 ? '2px solid rgba(99,102,241,0.5)' : 'none',
                            }} />
                        ))}
                    </div>

                    {/* Action Buttons */}
                    {stage === 'liveness' && (
                        <div className="flex gap-3">
                            <button onClick={handleFail} className="lux-btn-ghost flex-1 py-2.5 text-sm text-accent-rose">Skip</button>
                            <button onClick={handleLivenessComplete} className="lux-btn flex-1 py-2.5 text-sm">I've Done It</button>
                        </div>
                    )}

                    {/* Audit Log */}
                    {auditLog.length > 0 && (
                        <div className="p-3 rounded-xl" style={{ background: '#F8FAFC', border: '1px solid #E2E8F0' }}>
                            <p className="text-[10px] font-bold text-text-muted uppercase tracking-wider mb-2 flex items-center gap-1">
                                <Clock className="w-3 h-3" /> Recent Verifications
                            </p>
                            <div className="space-y-1">
                                {auditLog.map(log => (
                                    <div key={log.id} className="flex items-center justify-between text-[10px]">
                                        <span className="text-text-muted">{new Date(log.timestamp).toLocaleTimeString()}</span>
                                        <span className={`font-bold ${log.status === 'verified' ? 'text-accent-emerald' : 'text-accent-rose'}`}>
                                            {log.status === 'verified' ? '✓ Verified' : '✘ Failed'}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
