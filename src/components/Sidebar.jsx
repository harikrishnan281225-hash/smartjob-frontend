import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Icon } from './ui/Icons';
import { Avatar } from './ui/Common';

/**
 * Collapsible sidebar. Closed by default.
 * Desktop (>=1024px): pushes the page content. Mobile: drawer (280px) over content + dark overlay.
 */
const Sidebar = ({ open, onClose, items, activeKey, user, onLogout, isAdmin }) => {
    const ref = useRef(null);

    // closed drawer must not be tabbable
    useEffect(() => { if (ref.current) ref.current.inert = !open; }, [open]);

    return (
        <>
            {/* Dark overlay (mobile / tablet only) */}
            <motion.div
                aria-hidden="true"
                onClick={onClose}
                initial={false}
                animate={{ opacity: open ? 1 : 0 }}
                transition={{ duration: 0.3 }}
                className={`fixed inset-0 z-40 bg-[#0B1220]/60 backdrop-blur-[2px] lg:hidden ${open ? 'pointer-events-auto' : 'pointer-events-none'}`}
            />

            <motion.aside
                ref={ref}
                initial={false}
                animate={{ x: open ? 0 : '-100%' }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                aria-label="Main navigation"
                aria-hidden={!open}
                className="fixed left-0 top-0 z-50 flex h-[100dvh] w-[280px] max-w-[88vw] flex-col overflow-hidden text-white"
                style={{
                    background: 'linear-gradient(180deg, rgba(11,18,32,.98), rgba(11,18,32,.95))',
                    borderRight: '1px solid rgba(255,255,255,.06)',
                    boxShadow: '12px 0 40px -20px rgba(11,18,32,.7)',
                }}
            >
                <div aria-hidden="true" className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full opacity-30 blur-[80px]" style={{ background: 'linear-gradient(135deg,#4F46E5,#7C3AED)' }} />
                <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -right-24 h-64 w-64 rounded-full opacity-20 blur-[80px]" style={{ background: '#06B6D4' }} />

                {/* Brand + close */}
                <div className="relative flex items-center justify-between gap-3 border-b border-white/5 px-5 py-4">
                    <div className="flex items-center gap-3">
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl text-white"
                            style={{ background: 'linear-gradient(135deg,#4F46E5,#7C3AED)', boxShadow: '0 10px 24px -8px rgba(124,58,237,.8)' }}>
                            <Icon name={isAdmin ? 'shield' : 'briefcase'} size={20} />
                        </span>
                        <div>
                            <p className="text-lg font-extrabold leading-none tracking-tight">{isAdmin ? 'Admin Portal' : 'Job Portal'}</p>
                            <p className="mt-1 text-xs font-bold uppercase tracking-[.14em] text-slate-400">{isAdmin ? 'Smart Job Platform' : 'Career workspace'}</p>
                        </div>
                    </div>
                    <button type="button" onClick={onClose} aria-label="Close menu"
                        className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-slate-400 transition hover:bg-white/10 hover:text-white active:scale-90">
                        <Icon name="x" size={20} />
                    </button>
                </div>

                {/* Links */}
                <nav className="relative flex-1 space-y-1.5 overflow-y-auto px-3 py-4">
                    {items.map((item) => {
                        const active = activeKey === item.key;
                        return (
                            <Link
                                key={item.key}
                                to={item.to}
                                className={`group relative flex min-h-[48px] items-center gap-3 rounded-2xl px-4 py-3 text-[15px] font-semibold transition-all duration-200 ${
                                    active ? 'text-white' : 'text-slate-400 hover:translate-x-1 hover:bg-white/5 hover:text-white'
                                }`}
                            >
                                {active && (
                                    <motion.span
                                        layoutId="shell-active-pill"
                                        className="absolute inset-0 rounded-2xl"
                                        style={{
                                            background: 'linear-gradient(135deg, rgba(79,70,229,.98), rgba(124,58,237,.9))',
                                            boxShadow: '0 12px 28px -8px rgba(124,58,237,.75), inset 0 1px 0 rgba(255,255,255,.25)',
                                        }}
                                        transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                                    />
                                )}
                                <Icon name={item.icon} className="relative z-10 transition-transform duration-200 group-hover:scale-110" />
                                <span className="relative z-10 flex-1">{item.label}</span>
                                {item.badge > 0 && (
                                    <span className={`relative z-10 rounded-full px-2 py-0.5 text-xs font-extrabold text-white ${item.badgeColor || 'bg-red-500'}`}>{item.badge}</span>
                                )}
                            </Link>
                        );
                    })}

                    <button
                        type="button" onClick={onLogout}
                        className="flex min-h-[48px] w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-[15px] font-semibold text-rose-300 transition-all duration-200 hover:bg-rose-500/15 hover:text-rose-200 active:scale-95"
                    >
                        <Icon name="logout" />
                        <span>Logout</span>
                    </button>
                </nav>

                {/* User card */}
                <div className="relative border-t border-white/5 p-4">
                    <div className="flex items-center gap-3 rounded-2xl bg-white/5 p-3">
                        <Avatar name={user.name} size={42} />
                        <div className="min-w-0">
                            <p className="truncate text-sm font-bold">{user.name}</p>
                            {user.email && <p className="truncate text-xs font-medium text-slate-400">{user.email}</p>}
                            <p className="mt-0.5 text-xs font-bold uppercase tracking-widest text-cyan-300">{isAdmin ? 'Admin' : 'User'}</p>
                        </div>
                    </div>
                </div>
            </motion.aside>
        </>
    );
};

export default Sidebar;
