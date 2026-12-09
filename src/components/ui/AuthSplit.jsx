import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { Icon } from './Icons';
import { FadeUp } from './Motion';

const FEATURES = [
    { icon: 'sparkles', title: 'AI Smart Match', text: 'Personalized job recommendations powered by AI' },
    { icon: 'shield', title: 'Verified Companies', text: 'All companies are vetted and verified for trust' },
    { icon: 'zap', title: '1-Click Apply', text: 'Apply to jobs instantly with your profile' },
];

const AVATARS = [
    { t: 'A', bg: 'linear-gradient(135deg,#2A8A9C,#134F5C)' },
    { t: 'R', bg: 'linear-gradient(135deg,#E5586F,#A21730)' },
    { t: 'M', bg: 'linear-gradient(135deg,#B5805B,#623A28)' },
    { t: 'S', bg: 'linear-gradient(135deg,#3FA0B3,#186474)' },
    { t: 'K', bg: 'linear-gradient(135deg,#98623F,#4B2C1F)' },
];

export const GoogleIcon = () => (
    <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z" />
        <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.13 0-5.78-2.11-6.73-4.96H1.18v3.15C3.15 21.32 7.22 24 12 24z" />
        <path fill="#FBBC05" d="M5.27 14.24c-.25-.72-.38-1.49-.38-2.24s.13-1.52.38-2.24V6.61H1.18C.43 8.13 0 9.87 0 11.75s.43 3.62 1.18 5.14l4.09-3.15z" />
        <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.22 0 3.15 2.68 1.18 6.61l4.09 3.15c.95-2.85 3.6-4.96 6.73-4.96z" />
    </svg>
);

const PANEL_BG = 'linear-gradient(150deg,#134F5C 0%,#1F7A8C 52%,#2A8A9C 100%)';

/**
 * Shared split layout for Login and Register.
 * Desktop: teal brand panel on the left, form on the right.
 * Mobile: same teal brand block on top, form sheet slides up below it.
 */
const AuthSplit = ({ headline, tagline, children }) => {
    const reduce = useReducedMotion();

    return (
        <div className="min-h-[100dvh] bg-white lg:grid lg:grid-cols-2">
            {/* ---------- Brand panel (desktop) ---------- */}
            <aside
                className="relative hidden overflow-hidden px-12 py-12 text-white lg:flex lg:flex-col lg:justify-between xl:px-16"
                style={{ background: PANEL_BG }}
            >
                <motion.div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full opacity-25 blur-[100px]" style={{ background: '#C41E3A' }}
                    animate={reduce ? undefined : { y: [0, 22, 0], x: [0, -14, 0] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }} />
                <motion.div aria-hidden="true" className="pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full opacity-25 blur-[100px]" style={{ background: '#7A4A33' }}
                    animate={reduce ? undefined : { y: [0, -20, 0], x: [0, 16, 0] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }} />
                <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: 'linear-gradient(135deg, rgba(255,255,255,.10), rgba(255,255,255,0) 45%)' }} />

                <FadeUp className="relative z-10">
                    <Link to="/" className="inline-flex items-center gap-3">
                        <span className="grid h-12 w-12 place-items-center rounded-2xl border border-white/40 bg-white/15 backdrop-blur">
                            <Icon name="briefcase" size={24} strokeWidth={2.2} />
                        </span>
                        <span className="text-3xl font-extrabold tracking-tight">JobSmart</span>
                    </Link>
                </FadeUp>

                <div className="relative z-10 max-w-xl">
                    <FadeUp delay={0.1}>
                        <span className="mb-6 block h-1.5 w-16 rounded-full bg-crimson-500" />
                        <h2 className="text-5xl font-extrabold leading-[1.08] tracking-tight xl:text-6xl">{headline}</h2>
                        <p className="mt-6 text-xl font-medium text-teal-100 xl:text-2xl">{tagline}</p>
                    </FadeUp>

                    <ul className="mt-10 space-y-6">
                        {FEATURES.map((f, i) => (
                            <FadeUp as="li" key={f.title} delay={0.22 + i * 0.1} className="flex items-start gap-4">
                                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-white/20 bg-white/15 backdrop-blur">
                                    <Icon name={f.icon} size={26} strokeWidth={1.9} />
                                </span>
                                <div>
                                    <p className="text-xl font-bold">{f.title}</p>
                                    <p className="mt-0.5 text-base font-medium text-teal-100">{f.text}</p>
                                </div>
                            </FadeUp>
                        ))}
                    </ul>
                </div>

                <FadeUp delay={0.6} className="relative z-10 flex items-center gap-4">
                    <div className="flex -space-x-3">
                        {AVATARS.map((a) => (
                            <span key={a.t} className="grid h-10 w-10 place-items-center rounded-full border-2 border-white/80 text-sm font-extrabold text-white" style={{ background: a.bg }}>{a.t}</span>
                        ))}
                    </div>
                    <p className="text-lg font-semibold">Trusted by 50,000+ Job Seekers</p>
                </FadeUp>
            </aside>

            {/* ---------- Brand header (mobile / tablet) ---------- */}
            <header className="relative overflow-hidden px-6 pb-14 pt-7 text-white sm:px-10 lg:hidden" style={{ background: PANEL_BG }}>
                <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full opacity-30 blur-[70px]" style={{ background: '#C41E3A' }} />
                <div aria-hidden="true" className="pointer-events-none absolute -bottom-20 -left-12 h-48 w-48 rounded-full opacity-25 blur-[70px]" style={{ background: '#7A4A33' }} />
                <Link to="/" className="relative inline-flex items-center gap-3">
                    <span className="grid h-11 w-11 place-items-center rounded-2xl border border-white/40 bg-white/15 backdrop-blur">
                        <Icon name="briefcase" size={22} strokeWidth={2.2} />
                    </span>
                    <span className="text-2xl font-extrabold tracking-tight">JobSmart</span>
                </Link>
                <div className="relative mt-7 max-w-md">
                    <span className="mb-4 block h-1.5 w-12 rounded-full bg-crimson-500" />
                    <h2 className="text-[30px] font-extrabold leading-[1.1] tracking-tight sm:text-4xl">{headline}</h2>
                    <p className="mt-3 text-base font-medium text-teal-100">{tagline}</p>
                </div>
                <div className="relative mt-6 flex items-center gap-3">
                    <div className="flex -space-x-2.5">
                        {AVATARS.map((a) => (
                            <span key={a.t} className="grid h-8 w-8 place-items-center rounded-full border-2 border-white/80 text-xs font-extrabold text-white" style={{ background: a.bg }}>{a.t}</span>
                        ))}
                    </div>
                    <p className="text-sm font-semibold">Trusted by 50,000+ Job Seekers</p>
                </div>
            </header>

            {/* ---------- Form ---------- */}
            <main
                className="relative z-10 -mt-7 flex items-start justify-center rounded-t-[28px] px-6 pb-10 pt-8 sm:px-10 lg:mt-0 lg:min-h-[100dvh] lg:items-center lg:rounded-none lg:py-10"
                style={{ background: 'linear-gradient(180deg,#FFFFFF 0%,#FAF6F2 100%)' }}
            >
                <FadeUp className="w-full max-w-[460px]">{children}</FadeUp>
            </main>
        </div>
    );
};

export default AuthSplit;
