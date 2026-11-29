import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from './ui/Icons';
import { Avatar } from './ui/Common';

/**
 * Sticky glass header shown on every page except /login and /register.
 * 64px on desktop, 56px on mobile.
 */
const Header = ({ open, onToggle, pageTitle, isAdmin, name, notifCount, onLogout }) => {
    const navigate = useNavigate();
    const [q, setQ] = useState('');

    const goSearch = (e) => {
        e.preventDefault();
        const base = isAdmin ? '/admin/search-jobs' : '/search-jobs';
        navigate(q.trim() ? `${base}?q=${encodeURIComponent(q.trim())}` : base);
        setQ('');
    };

    return (
        <header
            className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-white/70 bg-white/80 px-2 shadow-[0_8px_30px_-18px_rgba(15,23,42,.35)] backdrop-blur-xl sm:gap-3 sm:px-4 md:h-16"
        >
            {/* Left */}
            <div className="flex min-w-0 items-center gap-1 sm:gap-2 md:flex-1">
                <button
                    type="button"
                    onClick={onToggle}
                    aria-label={open ? 'Close menu' : 'Open menu'}
                    aria-expanded={open}
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-600 active:scale-90"
                >
                    <Icon name={open ? 'x' : 'menu'} size={22} />
                </button>
                <span className="flex shrink-0 items-center gap-1.5 text-base font-extrabold tracking-tight text-[#0B1220]">
                    <span aria-hidden="true">💼</span>
                    <span className="hidden sm:inline">Smart Job</span>
                </span>
                {pageTitle && (
                    <>
                        <span className="mx-1 hidden h-5 w-px bg-slate-200 sm:block" aria-hidden="true" />
                        <p className="m-0 truncate text-sm font-bold text-slate-500 sm:text-base">{pageTitle}</p>
                    </>
                )}
            </div>

            {/* Center: search (desktop only) */}
            <form onSubmit={goSearch} className="hidden w-full max-w-md md:block" role="search">
                <div className="input-wrap">
                    <Icon name="search" size={16} className="lead" />
                    <input
                        type="text" value={q} onChange={(e) => setQ(e.target.value)}
                        placeholder={isAdmin ? 'Search jobs to assign...' : 'Search jobs...'}
                        className="input input-icon !min-h-[42px] !rounded-full !bg-slate-50 !py-2"
                        aria-label="Search jobs"
                    />
                </div>
            </form>

            {/* Right */}
            <div className="flex flex-1 items-center justify-end gap-1 sm:gap-2">
                <button
                    type="button"
                    onClick={() => navigate(isAdmin ? '/admin/inbox' : '/inbox')}
                    aria-label={notifCount > 0 ? `${notifCount} notifications` : 'Notifications'}
                    className="relative grid h-11 w-11 place-items-center rounded-xl text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-600 active:scale-90"
                >
                    <Icon name="bell" size={21} />
                    {notifCount > 0 && <span className="badge-pulse absolute right-2.5 top-2.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-red-500" />}
                </button>

                <div className="flex items-center gap-2.5 rounded-full py-1 pl-1 pr-1 md:pr-3">
                    <Avatar name={name} size={36} />
                    <div className="hidden min-w-0 leading-tight md:block">
                        <p className="max-w-[140px] truncate text-sm font-bold text-slate-800">{name}</p>
                        <p className="text-xs font-bold uppercase tracking-wider text-indigo-500">{isAdmin ? 'Admin' : 'User'}</p>
                    </div>
                </div>

                <button
                    type="button" onClick={onLogout} aria-label="Logout" title="Logout"
                    className="hidden h-11 w-11 place-items-center rounded-xl text-slate-500 transition hover:bg-rose-50 hover:text-rose-500 active:scale-90 sm:grid"
                >
                    <Icon name="logout" size={20} />
                </button>
            </div>
        </header>
    );
};

export default Header;
