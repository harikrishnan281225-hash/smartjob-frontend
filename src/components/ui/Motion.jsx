import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import useMedia from './useMedia';
import {
    motion, AnimatePresence, animate, useReducedMotion,
    useMotionValue, useSpring, useTransform, useMotionTemplate,
} from 'framer-motion';

/* ------------------------------------------------------------------
 * Tilt — 3D tilt + lift + cursor glare on hover.
 * Lightweight: pointer events only on the wrapper, never blocks clicks.
 * ---------------------------------------------------------------- */
export const Tilt = ({ children, className = '', max = 7, lift = 6, glare = true, disabled = false, radius = 20, style, ...rest }) => {
    const reduce = useReducedMotion();
    const ref = useRef(null);
    const px = useMotionValue(0.5);
    const py = useMotionValue(0.5);
    const hover = useMotionValue(0);
    const spx = useSpring(px, { stiffness: 220, damping: 22, mass: 0.4 });
    const spy = useSpring(py, { stiffness: 220, damping: 22, mass: 0.4 });
    const rotateY = useTransform(spx, [0, 1], [-max, max]);
    const rotateX = useTransform(spy, [0, 1], [max, -max]);
    const gx = useTransform(px, (v) => `${v * 100}%`);
    const gy = useTransform(py, (v) => `${v * 100}%`);
    const glareBg = useMotionTemplate`radial-gradient(260px circle at ${gx} ${gy}, rgba(255,255,255,0.6), rgba(255,255,255,0) 65%)`;
    const glareOpacity = useSpring(hover, { stiffness: 200, damping: 25 });

    if (reduce) {
        return <div className={className} style={{ borderRadius: radius, ...style }} {...rest}>{children}</div>;
    }

    const onMove = (e) => {
        if (disabled || e.pointerType === 'touch' || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        px.set((e.clientX - r.left) / r.width);
        py.set((e.clientY - r.top) / r.height);
        hover.set(1);
    };
    const onLeave = () => { px.set(0.5); py.set(0.5); hover.set(0); };

    return (
        <motion.div
            ref={ref}
            className={`relative ${className}`}
            style={{ borderRadius: radius, transformPerspective: 900, rotateX: disabled ? 0 : rotateX, rotateY: disabled ? 0 : rotateY, ...style }}
            whileHover={disabled ? undefined : { y: -lift, scale: 1.012 }}
            transition={{ type: 'spring', stiffness: 300, damping: 22 }}
            onPointerMove={onMove}
            onPointerLeave={onLeave}
            {...rest}
        >
            {children}
            {glare && !disabled && (
                <motion.div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-20"
                    style={{ borderRadius: radius, background: glareBg, opacity: glareOpacity, mixBlendMode: 'soft-light' }}
                />
            )}
        </motion.div>
    );
};

/* Staggered fade-up entrance. Use delay={i * 0.07}. */
export const FadeUp = ({ children, delay = 0, y = 18, duration = 0.55, className = '', as = 'div', ...rest }) => {
    const reduce = useReducedMotion();
    const Comp = motion[as] || motion.div;
    return (
        <Comp
            className={className}
            initial={reduce ? false : { opacity: 0, y }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration, delay, ease: [0.2, 0.8, 0.2, 1] }}
            {...rest}
        >
            {children}
        </Comp>
    );
};

/* Animated number counter (counts from previous value to new value). */
export const AnimatedCounter = ({ value = 0, duration = 1.2, className = '' }) => {
    const ref = useRef(null);
    const prev = useRef(0);
    const reduce = useReducedMotion();
    const target = Number(value) || 0;

    useEffect(() => {
        const node = ref.current;
        if (!node) return undefined;
        if (reduce) {
            node.textContent = target.toLocaleString();
            prev.current = target;
            return undefined;
        }
        const controls = animate(prev.current, target, {
            duration,
            ease: 'easeOut',
            onUpdate: (v) => { node.textContent = Math.round(v).toLocaleString(); },
        });
        prev.current = target;
        return () => controls.stop();
    }, [target, duration, reduce]);

    return <span ref={ref} className={className}>0</span>;
};

/* One floating shape with mouse parallax depth. */
const Shape = ({ sx, sy, depth, pos, size, children, float = 8, delay = 0, className = '' }) => {
    const x = useTransform(sx, (v) => v * depth);
    const y = useTransform(sy, (v) => v * depth);
    return (
        <motion.div style={{ x, y, ...pos, width: size, height: size }} className={`absolute ${className}`}>
            <motion.div
                className="h-full w-full"
                animate={{ y: [0, -float, 0], rotate: [0, 6, 0] }}
                transition={{ duration: 7 + delay, repeat: Infinity, ease: 'easeInOut', delay }}
            >
                {children}
            </motion.div>
        </motion.div>
    );
};

/* Background gradient blobs + glass shapes with subtle parallax on mouse move. */
export const FloatingShapes = () => {
    const reduce = useReducedMotion();
    const mx = useMotionValue(0);
    const my = useMotionValue(0);
    const sx = useSpring(mx, { stiffness: 40, damping: 18, mass: 0.8 });
    const sy = useSpring(my, { stiffness: 40, damping: 18, mass: 0.8 });

    useEffect(() => {
        if (reduce) return undefined;
        const onMove = (e) => {
            mx.set(e.clientX / window.innerWidth - 0.5);
            my.set(e.clientY / window.innerHeight - 0.5);
        };
        window.addEventListener('pointermove', onMove, { passive: true });
        return () => window.removeEventListener('pointermove', onMove);
    }, [reduce, mx, my]);

    const glass = {
        background: 'linear-gradient(135deg, rgba(255,255,255,.75), rgba(255,255,255,.18))',
        border: '1px solid rgba(255,255,255,.85)',
        boxShadow: '0 24px 50px -20px rgba(31,122,140,.45), inset 0 1px 0 rgba(255,255,255,.9)',
        backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)',
    };

    return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
            <Shape sx={sx} sy={sy} depth={-40} pos={{ top: -140, right: -100 }} size={420} float={10}>
                <div className="h-full w-full rounded-full opacity-30 blur-[80px]" style={{ background: 'linear-gradient(135deg,#1F7A8C,#C41E3A)' }} />
            </Shape>
            <Shape sx={sx} sy={sy} depth={50} pos={{ top: 360, left: -140 }} size={380} float={12} delay={1}>
                <div className="h-full w-full rounded-full opacity-30 blur-[80px]" style={{ background: 'linear-gradient(135deg,#98623F,#1F7A8C)' }} />
            </Shape>
            <Shape sx={sx} sy={sy} depth={90} pos={{ top: 120, right: '14%' }} size={92} float={14} delay={0.5} className="hidden sm:block">
                <div className="h-full w-full rounded-[28px] rotate-12 opacity-60" style={glass} />
            </Shape>
        </div>
    );
};

/* Animated modal shell. Phones: full-screen sheet that slides up from the bottom
 * with a Close X. Larger screens: centred spring panel. Behaviour stays with the caller. */
export const ModalShell = ({ open, children, maxWidth = 'max-w-lg', onClose }) => {
    const isPhone = useMedia('(max-width: 639px)');
    // portal to <body> so the sheet sits above the sticky header and sidebar
    return createPortal(
        <AnimatePresence>
            {open && (
                <motion.div
                    className="fixed inset-0 z-[60] flex items-end justify-center bg-[#2B1A12]/50 backdrop-blur-sm sm:items-center sm:p-4"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                >
                    <motion.div
                        className={`modal-panel h-full w-full overflow-y-auto overscroll-contain sm:h-auto sm:max-h-[92vh] sm:rounded-3xl ${maxWidth}`}
                        initial={isPhone ? { y: '100%' } : { opacity: 0, y: 24, scale: 0.96 }}
                        animate={isPhone ? { y: 0 } : { opacity: 1, y: 0, scale: 1 }}
                        exit={isPhone ? { y: '100%' } : { opacity: 0, y: 12, scale: 0.97 }}
                        transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                        role="dialog" aria-modal="true"
                    >
                        {onClose && (
                            <button type="button" onClick={onClose} aria-label="Close"
                                className="modal-close absolute right-3 top-3 z-20 grid h-11 w-11 place-items-center rounded-full bg-white/95 text-slate-600 shadow-lg transition hover:text-rose-500 active:scale-90">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
                            </button>
                        )}
                        {children}
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>,
        document.body
    );
};
