import React, { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';
import api, { getMyMessages, getAssignedJobs } from '../services/api';
import { getUserProfile } from '../services/UserService';
import Header from './Header';
import Sidebar from './Sidebar';
import Footer from './Footer';
import { displayNameOf } from './ui/helpers';

const USER_ITEMS = [
    { key: 'dashboard', label: 'Dashboard', to: '/dashboard', icon: 'dashboard' },
    { key: 'search', label: 'Search Jobs', to: '/search-jobs', icon: 'search' },
    { key: 'jobinbox', label: 'Job Inbox', to: '/job-inbox', icon: 'assign' },
    { key: 'inbox', label: 'Inbox', to: '/inbox', icon: 'chat' },
    { key: 'profile', label: 'Profile', to: '/profile', icon: 'user' },
];

// "Manage Jobs" opens the existing Post-a-Job page (no separate jobs-list route exists).
const ADMIN_ITEMS = [
    { key: 'dashboard', label: 'Dashboard', to: '/admin/dashboard', icon: 'dashboard' },
    { key: 'users', label: 'Manage Users', to: '/admin/manage-users', icon: 'users' },
    { key: 'jobs', label: 'Manage Jobs', to: '/admin/post-job', icon: 'filePlus' },
    { key: 'search', label: 'Search & Assign', to: '/admin/search-jobs', icon: 'search' },
    { key: 'inbox', label: 'Admin Inbox', to: '/admin/inbox', icon: 'inbox' },
];

const TITLES = {
    '/dashboard': 'Dashboard', '/add-job': 'Add Job', '/profile': 'Profile', '/search-jobs': 'Search Jobs',
    '/job-inbox': 'Job Inbox', '/inbox': 'Inbox',
    '/admin': 'Dashboard', '/admin/dashboard': 'Dashboard', '/admin/manage-users': 'Manage Users',
    '/admin/search-jobs': 'Search & Assign', '/admin/inbox': 'Admin Inbox', '/admin/post-job': 'Manage Jobs',
};

const keyFor = (path, isAdmin) => {
    if (isAdmin) {
        if (path === '/admin' || path === '/admin/dashboard') return 'dashboard';
        if (path.startsWith('/admin/manage-users') || path.startsWith('/admin/user-profile')) return 'users';
        if (path.startsWith('/admin/post-job')) return 'jobs';
        if (path.startsWith('/admin/search-jobs')) return 'search';
        if (path.startsWith('/admin/inbox')) return 'inbox';
        return '';
    }
    if (path === '/dashboard' || path === '/add-job') return 'dashboard';
    if (path.startsWith('/search-jobs')) return 'search';
    if (path.startsWith('/job-inbox')) return 'jobinbox';
    if (path.startsWith('/inbox')) return 'inbox';
    if (path.startsWith('/profile')) return 'profile';
    return '';
};

/** Header + collapsible Sidebar + Footer around every logged-in page. */
const AppShell = ({ variant, children }) => {
    const isAdmin = variant === 'admin';
    const navigate = useNavigate();
    const location = useLocation();
    const [open, setOpen] = useState(false); // closed by default
    const [counts, setCounts] = useState({ messages: 0, jobs: 0 });
    const [profile, setProfile] = useState({ email: '', fullName: '' });

    const fetchCounts = useCallback(async () => {
        if (isAdmin) {
            try {
                const res = await api.get('/admin/dashboard-stats');
                setCounts({ messages: res.data?.unreadMessages || 0, jobs: 0 });
            } catch { /* silent */ }
            return;
        }
        let messages = 0; let jobs = 0;
        try {
            const res = await getMyMessages();
            if (res && Array.isArray(res.data)) messages = res.data.filter((m) => m.read === false).length;
        } catch { /* no messages yet */ }
        try {
            const res = await getAssignedJobs();
            jobs = Array.isArray(res.data) ? res.data.length : 0;
        } catch { /* no assignments yet */ }
        setCounts({ messages, jobs });
    }, [isAdmin]);

    useEffect(() => { fetchCounts(); }, [fetchCounts, location.pathname]);

    useEffect(() => {
        window.addEventListener('messageRead', fetchCounts);
        window.addEventListener('jobUpdate', fetchCounts);
        return () => {
            window.removeEventListener('messageRead', fetchCounts);
            window.removeEventListener('jobUpdate', fetchCounts);
        };
    }, [fetchCounts]);

    // email for the sidebar card (UserService instance: no auto-logout interceptor)
    useEffect(() => {
        let cancelled = false;
        getUserProfile()
            .then((r) => { if (!cancelled && r?.data) setProfile({ email: r.data.email || '', fullName: r.data.fullName || '' }); })
            .catch(() => { /* optional info only */ });
        return () => { cancelled = true; };
    }, []);

    // phones/tablets: close the drawer after navigating
    useEffect(() => {
        if (window.matchMedia('(max-width: 1023px)').matches) setOpen(false);
    }, [location.pathname]);

    // Escape closes; lock page scroll while the mobile drawer is open
    useEffect(() => {
        const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, []);
    useEffect(() => {
        const mobile = window.matchMedia('(max-width: 1023px)').matches;
        if (open && mobile) {
            const prev = document.body.style.overflow;
            document.body.style.overflow = 'hidden';
            return () => { document.body.style.overflow = prev; };
        }
        return undefined;
    }, [open]);

    const handleLogout = () => {
        localStorage.clear();
        navigate('/login');
    };

    const username = localStorage.getItem('username') || (isAdmin ? 'Admin' : 'User');
    const name = displayNameOf({ fullName: profile.fullName, username, email: profile.email });

    const baseItems = isAdmin ? ADMIN_ITEMS : USER_ITEMS;
    const items = baseItems.map((i) => {
        if (isAdmin && i.key === 'inbox') return { ...i, badge: counts.messages };
        if (!isAdmin && i.key === 'jobinbox') return { ...i, badge: counts.jobs, badgeColor: 'bg-amber-500' };
        if (!isAdmin && i.key === 'inbox') return { ...i, badge: counts.messages };
        return i;
    });

    const path = location.pathname;
    const pageTitle = TITLES[path] || (path.startsWith('/admin/user-profile') ? 'User Profile' : '');

    return (
        <div className="relative flex min-h-screen flex-col bg-[#F6F7FB]">
            <Sidebar
                open={open} onClose={() => setOpen(false)} items={items}
                activeKey={keyFor(path, isAdmin)}
                user={{ name, email: profile.email }} onLogout={handleLogout} isAdmin={isAdmin}
            />

            {/* content shifts right on desktop when the sidebar is open, full width otherwise */}
            <div className={`flex min-h-screen min-w-0 flex-1 flex-col transition-[margin] duration-300 ease-out ${open ? 'lg:ml-[280px]' : 'lg:ml-0'}`}>
                <Header
                    open={open} onToggle={() => setOpen((o) => !o)} pageTitle={pageTitle}
                    isAdmin={isAdmin} name={name} notifCount={counts.messages + counts.jobs} onLogout={handleLogout}
                />
                <main className="relative z-10 min-w-0 flex-1 px-4 py-5 sm:px-6 md:px-8 md:py-8">
                    <motion.div key={path} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }} className="mx-auto w-full max-w-7xl">
                        {children}
                    </motion.div>
                </main>
                <Footer />
            </div>
        </div>
    );
};

export default AppShell;
