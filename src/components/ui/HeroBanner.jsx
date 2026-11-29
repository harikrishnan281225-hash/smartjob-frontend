import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { FadeUp } from './Motion';

const THEMES = {
    user: { bg: 'linear-gradient(135deg,#6D28D9 0%,#4F46E5 50%,#2563EB 100%)', b1: '#22D3EE', b2: '#C084FC' },
    admin: { bg: 'linear-gradient(135deg,#1E1B4B 0%,#4C1D95 55%,#6D28D9 100%)', b1: '#8B5CF6', b2: '#EC4899' },
};

/**
 * Landing-style hero for the dashboards.
 * Blobs sit behind (z-0, 30% opacity, blur 80px, pointer-events none) so they never cover text or buttons.
 */
const HeroBanner = ({ variant = 'user', title, subtitle, actions, card }) => {
    const t = THEMES[variant] || THEMES.user;
    const reduce = useReducedMotion();
    return (
        <FadeUp className="relative mb-8 overflow-hidden rounded-[20px] text-white shadow-[0_30px_60px_-28px_rgba(79,70,229,.65)]" style={{ background: t.bg }}>
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
                <motion.div className="absolute -right-16 -top-20 h-72 w-72 rounded-full opacity-30 blur-[80px]" style={{ background: t.b1 }}
                    animate={reduce ? undefined : { y: [0, 18, 0], x: [0, -12, 0] }} transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }} />
                <motion.div className="absolute -bottom-24 left-1/4 h-72 w-72 rounded-full opacity-30 blur-[80px]" style={{ background: t.b2 }}
                    animate={reduce ? undefined : { y: [0, -16, 0], x: [0, 14, 0] }} transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }} />
            </div>

            <div className="relative z-10 flex flex-col items-start justify-between gap-6 p-6 sm:p-8 lg:flex-row lg:items-center lg:p-10">
                <div className="min-w-0 max-w-2xl flex-1">
                    <h2 className="text-[22px] font-extrabold leading-tight tracking-tight sm:text-3xl lg:text-4xl">{title}</h2>
                    <p className="mt-2 text-[15px] font-medium text-indigo-100 sm:text-base">{subtitle}</p>
                    <div className="actions-m mt-6 flex flex-wrap gap-3">{actions}</div>
                </div>

                {card && (
                    <motion.div
                        className="hidden w-72 shrink-0 rounded-2xl border border-white/30 bg-white/15 p-5 shadow-2xl backdrop-blur-xl lg:block"
                        animate={reduce ? undefined : { y: [0, -10, 0] }}
                        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                    >
                        {card}
                    </motion.div>
                )}
            </div>
        </FadeUp>
    );
};

export default HeroBanner;
