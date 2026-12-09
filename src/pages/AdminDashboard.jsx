import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import StatCard from '../components/StatCard';
import JobStatusChart from '../components/JobStatusChart';
import RecentActivity from '../components/RecentActivity';
import api from '../services/api';
import { FadeUp, FloatingShapes } from '../components/ui/Motion';
import { Icon } from '../components/ui/Icons';
import HeroBanner from '../components/ui/HeroBanner';

const AdminDashboard = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalJobs: 0,
        pendingAssignments: 0,
        unreadMessages: 0
    });

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const res = await api.get('/admin/dashboard-stats');
                setStats(res.data);
            } catch (err) {
                console.error("Failed to load dashboard data", err);
            }
        };
        fetchDashboardData();
    }, []);

    return (
        <div className="relative">
            <FloatingShapes />
            <div className="relative z-10">
                <HeroBanner
                    variant="admin"
                    title="Admin Control Center 🛡️"
                    subtitle={`${stats.totalUsers ?? 0} Users • ${stats.totalJobs ?? 0} Jobs • ${stats.pendingAssignments ?? 0} Pending Assignments`}
                    actions={(
                        <>
                            <button onClick={() => navigate('/admin/post-job')} className="btn btn-white"><Icon name="plus" size={16} /> Add New Job</button>
                            <button onClick={() => navigate('/admin/manage-users')} className="btn btn-outline-white"><Icon name="users" size={16} /> Manage Users</button>
                        </>
                    )}
                    card={(
                        <>
                            <p className="text-xs font-bold uppercase tracking-widest text-indigo-100">Pending</p>
                            <p className="mt-1 text-3xl font-extrabold">{stats.pendingAssignments ?? 0}</p>
                            <p className="text-sm font-medium text-indigo-100">
                                {(stats.pendingAssignments ?? 0) === 1 ? 'assignment needs' : 'assignments need'} your action
                            </p>
                        </>
                    )}
                />

                {/* KPI Cards */}
                <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
                    {[
                        { title: 'Total Users', value: stats.totalUsers, color: 'blue' },
                        { title: 'Total Jobs Posted', value: stats.totalJobs, color: 'green' },
                        { title: 'Pending Assignments', value: stats.pendingAssignments, color: 'yellow' },
                        { title: 'Unread Messages', value: stats.unreadMessages, color: 'red' },
                    ].map((s, i) => (
                        <FadeUp key={s.title} delay={0.08 * i + 0.1}>
                            <StatCard title={s.title} value={s.value} color={s.color} />
                        </FadeUp>
                    ))}
                </div>

                {/* Row 3: 2fr / 1fr grid. Cards grow naturally, no fixed heights, nothing clipped */}
                <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[2fr_1fr]">

                    {/* Left: Job Status Overview */}
                    <FadeUp delay={0.45} className="min-w-0">
                        <div className="glow-wrap">
                            <div className="glass-card p-5 sm:p-6">
                                <div className="mb-5 flex items-center justify-between gap-3">
                                    <div className="flex min-w-0 items-center gap-3">
                                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-indigo-50 text-indigo-600"><Icon name="bar" size={20} /></span>
                                        <div className="min-w-0">
                                            <h2 className="text-xl font-extrabold tracking-tight text-[#2B1A12]">Job Status Overview</h2>
                                            <p className="text-sm font-medium text-slate-400">Live distribution of every posted job</p>
                                        </div>
                                    </div>
                                    <span className="pill pill-green pill-dot shrink-0">Live</span>
                                </div>
                                <JobStatusChart />
                            </div>
                        </div>
                    </FadeUp>

                    {/* Right: Assignment Queue + Recent Activity, stacked */}
                    <div className="flex min-w-0 flex-col gap-6">
                        <FadeUp delay={0.55}>
                            <div className="glass-card p-6">
                                <div className="mb-4 flex items-center gap-3">
                                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-amber-50 text-amber-600"><Icon name="assign" size={18} /></span>
                                    <div>
                                        <h2 className="text-lg font-extrabold tracking-tight text-[#2B1A12]">Assignment Queue</h2>
                                        <p className="text-sm font-medium text-slate-400">{stats.pendingAssignments ?? 0} pending</p>
                                    </div>
                                </div>
                                <Link to="/admin/search-jobs" className="btn btn-primary w-full">
                                    Go to Assignment Portal
                                </Link>
                            </div>
                        </FadeUp>

                        <FadeUp delay={0.65}>
                            <RecentActivity />
                        </FadeUp>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
