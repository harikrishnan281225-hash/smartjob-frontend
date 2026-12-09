// src/components/StatCard.jsx
import React from 'react';
import { Tilt, AnimatedCounter } from './ui/Motion';
import { Icon } from './ui/Icons';

const THEMES = {
    blue:   { g1: '#1F7A8C', g2: '#72BFCD', icon: 'users',     tint: '#EAF6F8', fg: '#186474' },
    green:  { g1: '#7A4A33', g2: '#CFA583', icon: 'briefcase', tint: '#FAF4EF', fg: '#623A28' },
    yellow: { g1: '#B5805B', g2: '#E2C8B3', icon: 'clock',     tint: '#FAF4EF', fg: '#7A4A33' },
    red:    { g1: '#C41E3A', g2: '#F29AA8', icon: 'mail',      tint: '#FEF1F3', fg: '#A21730' },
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
                    <p className="mt-5 text-5xl font-extrabold tracking-tight text-[#2B1A12]">
                        <AnimatedCounter value={value ?? 0} />
                    </p>
                </div>
            </div>
        </Tilt>
    );
};

export default StatCard;
