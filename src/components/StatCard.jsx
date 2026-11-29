// src/components/StatCard.jsx
import React from 'react';
import { Tilt, AnimatedCounter } from './ui/Motion';
import { Icon } from './ui/Icons';

const THEMES = {
    blue:   { g1: '#4F46E5', g2: '#06B6D4', icon: 'users',     tint: '#EEF2FF', fg: '#4338CA' },
    green:  { g1: '#10B981', g2: '#06B6D4', icon: 'briefcase', tint: '#ECFDF5', fg: '#047857' },
    yellow: { g1: '#F59E0B', g2: '#F97316', icon: 'clock',     tint: '#FFFBEB', fg: '#B45309' },
    red:    { g1: '#F43F5E', g2: '#EC4899', icon: 'mail',      tint: '#FEF2F2', fg: '#B91C1C' },
};

const StatCard = ({ title, value, color }) => {
    const t = THEMES[color] || THEMES.blue;

    return (
        <Tilt className="h-full" max={9} radius={20}>
            <div className="glow-wrap h-full" style={{ '--g1': t.g1, '--g2': t.g2 }}>
                <div className="glass-card h-full overflow-hidden p-6">
                    <div className="absolute inset-x-0 top-0 h-1.5" style={{ background: `linear-gradient(90deg, ${t.g1}, ${t.g2})` }} />
                    <div className="flex items-start justify-between gap-3">
                        <p className="eyebrow">{title}</p>
                        <span className="grid h-11 w-11 place-items-center rounded-2xl"
                            style={{ background: t.tint, color: t.fg, boxShadow: `0 10px 20px -10px ${t.g1}` }}>
                            <Icon name={t.icon} size={20} />
                        </span>
                    </div>
                    <p className="mt-5 text-5xl font-extrabold tracking-tight text-[#0B1220]">
                        <AnimatedCounter value={value ?? 0} />
                    </p>
                </div>
            </div>
        </Tilt>
    );
};

export default StatCard;
