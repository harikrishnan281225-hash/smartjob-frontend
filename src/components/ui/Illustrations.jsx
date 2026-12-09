import React from 'react';
import { motion, useMotionValue, useSpring, useTransform, useReducedMotion } from 'framer-motion';

/* Shared 3D scene wrapper: perspective + mouse-driven rotation. */
const Scene = ({ children, className = '' }) => {
    const reduce = useReducedMotion();
    const px = useMotionValue(0.5);
    const py = useMotionValue(0.5);
    const sx = useSpring(px, { stiffness: 90, damping: 16 });
    const sy = useSpring(py, { stiffness: 90, damping: 16 });
    const rotateY = useTransform(sx, [0, 1], [-16, 16]);
    const rotateX = useTransform(sy, [0, 1], [12, -12]);

    const onMove = (e) => {
        if (reduce) return;
        const r = e.currentTarget.getBoundingClientRect();
        px.set((e.clientX - r.left) / r.width);
        py.set((e.clientY - r.top) / r.height);
    };
    const onLeave = () => { px.set(0.5); py.set(0.5); };

    return (
        <div className={`relative ${className}`} style={{ perspective: 1100 }} onPointerMove={onMove} onPointerLeave={onLeave} aria-hidden="true">
            <motion.div className="absolute inset-0" style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}>
                {children}
            </motion.div>
        </div>
    );
};

const Layer = ({ z = 0, rotate = 0, className = '', style, children, float = 8, delay = 0 }) => (
    <div className={`absolute ${className}`} style={{ transform: `translateZ(${z}px) rotate(${rotate}deg)`, ...style }}>
        <motion.div
            className="h-full w-full"
            animate={{ y: [0, -float, 0] }}
            transition={{ duration: 5 + delay, repeat: Infinity, ease: 'easeInOut', delay }}
        >
            {children}
        </motion.div>
    </div>
);

const glass = {
    background: 'linear-gradient(145deg, rgba(255,255,255,.95), rgba(255,255,255,.7))',
    border: '1px solid rgba(255,255,255,.95)',
    boxShadow: '0 30px 50px -22px rgba(31,122,140,.5), 0 2px 6px rgba(43,26,18,.06)',
};

/* Search hero illustration: stacked job cards + magnifier. */
export const SearchIllustration = ({ className = 'h-72 w-full' }) => (
    <Scene className={className}>
        <div className="absolute left-1/2 top-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-40 blur-3xl"
            style={{ background: 'linear-gradient(135deg,#1F7A8C,#98623F)', transform: 'translateZ(-90px)' }} />

        <Layer z={-30} rotate={-9} className="left-[10%] top-[16%] h-[58%] w-[58%] rounded-[28px]" float={6}
            style={{ background: 'linear-gradient(135deg,#1F7A8C,#186474)', boxShadow: '0 30px 50px -20px rgba(31,122,140,.7)' }} />

        <Layer z={20} rotate={3} className="left-[26%] top-[8%] h-[56%] w-[62%] rounded-[24px] p-4" float={9} delay={0.6}>
            <div className="h-full w-full rounded-[24px] p-4" style={glass}>
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-2xl" style={{ background: 'linear-gradient(135deg,#98623F,#2A8A9C)' }} />
                    <div className="flex-1 space-y-2">
                        <div className="h-3 w-4/5 rounded-full bg-slate-800/80" />
                        <div className="h-2.5 w-1/2 rounded-full bg-slate-300" />
                    </div>
                </div>
                <div className="mt-4 space-y-2">
                    <div className="h-2.5 w-full rounded-full bg-slate-200" />
                    <div className="h-2.5 w-5/6 rounded-full bg-slate-200" />
                </div>
                <div className="mt-4 flex gap-2">
                    <span className="h-5 w-14 rounded-full bg-indigo-100" />
                    <span className="h-5 w-12 rounded-full bg-cyan-100" />
                </div>
            </div>
        </Layer>

        <Layer z={70} rotate={-4} className="bottom-[10%] right-[8%] h-[26%] w-[42%]" float={11} delay={1.2}>
            <div className="flex h-full w-full items-center gap-3 rounded-2xl px-4" style={glass}>
                <span className="grid h-9 w-9 place-items-center rounded-xl text-white" style={{ background: 'linear-gradient(135deg,#1F7A8C,#186474)' }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                </span>
                <div>
                    <p className="text-[11px] font-extrabold text-slate-800">98% match</p>
                    <p className="text-[10px] font-semibold text-slate-400">Top pick</p>
                </div>
            </div>
        </Layer>

        <Layer z={110} rotate={0} className="bottom-[6%] left-[8%] h-24 w-24" float={12} delay={0.3}>
            <svg viewBox="0 0 100 100" className="h-full w-full drop-shadow-[0_18px_18px_rgba(31,122,140,.45)]">
                <defs>
                    <linearGradient id="lens" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".95" /><stop offset="1" stopColor="#A5D8E1" stopOpacity=".55" /></linearGradient>
                    <linearGradient id="handle" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#1F7A8C" /><stop offset="1" stopColor="#C41E3A" /></linearGradient>
                </defs>
                <line x1="62" y1="62" x2="90" y2="90" stroke="url(#handle)" strokeWidth="12" strokeLinecap="round" />
                <circle cx="42" cy="42" r="30" fill="url(#lens)" stroke="url(#handle)" strokeWidth="9" />
                <path d="M26 36a18 18 0 0 1 14-12" stroke="#fff" strokeWidth="5" strokeLinecap="round" fill="none" opacity=".9" />
            </svg>
        </Layer>

        <Layer z={60} rotate={6} className="right-[4%] top-[6%] h-9 w-20" float={7} delay={0.9}>
            <span className="flex h-full w-full items-center justify-center rounded-full text-[11px] font-extrabold text-white" style={{ background: 'linear-gradient(135deg,#98623F,#2A8A9C)', boxShadow: '0 14px 20px -10px rgba(152,98,63,.7)' }}>Remote</span>
        </Layer>
    </Scene>
);

/* Empty inbox illustration: tray with floating cards. */
export const InboxIllustration = ({ className = 'h-64 w-80 max-w-full' }) => (
    <Scene className={className}>
        <div className="absolute left-1/2 top-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-40 blur-3xl"
            style={{ background: 'linear-gradient(135deg,#C41E3A,#98623F)', transform: 'translateZ(-80px)' }} />

        <Layer z={-10} className="bottom-[14%] left-[14%] h-[34%] w-[72%] rounded-[26px]" float={0}
            style={{ background: 'linear-gradient(135deg,#5A3626,#1F7A8C)', boxShadow: '0 30px 40px -18px rgba(90,54,38,.7)' }} />

        <Layer z={20} rotate={-8} className="left-[18%] top-[10%] h-[40%] w-[40%]" float={10} delay={0.2}>
            <div className="h-full w-full rounded-2xl p-3" style={glass}>
                <div className="mb-2 h-2.5 w-3/4 rounded-full bg-slate-300" />
                <div className="h-2 w-1/2 rounded-full bg-slate-200" />
            </div>
        </Layer>
        <Layer z={40} rotate={7} className="right-[16%] top-[4%] h-[44%] w-[44%]" float={12} delay={0.9}>
            <div className="h-full w-full rounded-2xl p-3" style={glass}>
                <div className="mb-2 flex items-center gap-2">
                    <span className="h-5 w-5 rounded-lg" style={{ background: 'linear-gradient(135deg,#C41E3A,#1F7A8C)' }} />
                    <span className="h-2.5 w-2/3 rounded-full bg-slate-800/80" />
                </div>
                <div className="mb-1.5 h-2 w-full rounded-full bg-slate-200" />
                <div className="h-2 w-2/3 rounded-full bg-slate-200" />
            </div>
        </Layer>

        <Layer z={70} className="bottom-[12%] left-[10%] h-[30%] w-[80%] rounded-[26px]" float={0}
            style={{ background: 'linear-gradient(160deg, rgba(42,138,156,.92), rgba(31,122,140,.97))', boxShadow: '0 -10px 30px -12px rgba(43,26,18,.35), inset 0 2px 0 rgba(255,255,255,.35)' }}>
            <div className="mx-auto mt-4 h-2.5 w-24 rounded-full bg-white/35" />
        </Layer>

        <Layer z={100} rotate={0} className="left-[44%] top-[2%] h-7 w-7" float={14} delay={0.5}>
            <svg viewBox="0 0 24 24" className="h-full w-full text-amber-400 drop-shadow-lg" fill="currentColor"><path d="m12 2 2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4z" /></svg>
        </Layer>
    </Scene>
);
