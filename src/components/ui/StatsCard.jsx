import AnimatedCounter from './AnimatedCounter';
import { TrendingUp, TrendingDown } from 'lucide-react';

const colorMap = {
    purple: { bg: '#EEF2FF', text: '#6366F1', border: '#C7D2FE' },
    emerald: { bg: '#ECFDF5', text: '#059669', border: '#A7F3D0' },
    rose: { bg: '#FFF1F2', text: '#E11D48', border: '#FECDD3' },
    sky: { bg: '#F0F9FF', text: '#0284C7', border: '#BAE6FD' },
    amber: { bg: '#FFFBEB', text: '#D97706', border: '#FDE68A' },
    orange: { bg: '#FFF7ED', text: '#EA580C', border: '#FED7AA' },
    teal: { bg: '#F0FDFA', text: '#0D9488', border: '#99F6E4' },
};

export default function StatsCard({ icon: Icon, label, value, suffix = '', trend, trendLabel, color = 'purple' }) {
    const c = colorMap[color] || colorMap.purple;
    const isUp = trend > 0;

    return (
        <div className="lux-card p-5 flex items-start gap-4">
            {/* Icon */}
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
                style={{
                    background: c.bg,
                    border: `1.5px solid ${c.border}`,
                    boxShadow: `inset 0 1px 0 rgba(255,255,255,0.8), 0 2px 4px ${c.border}40`,
                }}>
                <Icon className="w-5 h-5" style={{ color: c.text }} />
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-text-muted uppercase tracking-wider mb-1">{label}</p>
                <p className="text-2xl font-extrabold text-text-primary tracking-tight">
                    <AnimatedCounter value={value} />{suffix}
                </p>
                {trend !== undefined && (
                    <div className="flex items-center gap-1 mt-1.5">
                        <div className={`flex items-center gap-0.5 text-[11px] font-bold ${isUp ? 'text-accent-emerald' : 'text-accent-rose'}`}>
                            {isUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                            {Math.abs(trend)}%
                        </div>
                        {trendLabel && <span className="text-[10px] text-text-muted">{trendLabel}</span>}
                    </div>
                )}
            </div>
        </div>
    );
}
