import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import api, { getAssignedJobs } from '../services/api';
import { getUserProfile } from '../services/UserService';
import { deleteJob, updateJobStatus } from '../services/JobService';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { 
    BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, Cell,
    PieChart, Pie, AreaChart, Area
} from 'recharts';
import { Tilt, FadeUp, FloatingShapes, AnimatedCounter } from '../components/ui/Motion';
import { Avatar, PageSpinner } from '../components/ui/Common';
import { meaningful, timeAgo, displayNameOf } from '../components/ui/helpers';
import HeroBanner from '../components/ui/HeroBanner';
import { Icon } from '../components/ui/Icons';

const tooltipStyle = {
    borderRadius: 14, border: 'none', boxShadow: '0 16px 32px -12px rgba(43,26,18,.35)',
    fontFamily: "'Plus Jakarta Sans', Inter, system-ui, sans-serif", fontWeight: 700, fontSize: 12,
};

const Dashboard = () => {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [expandedColumns, setExpandedColumns] = useState({});
    const [searchTerm, setSearchTerm] = useState(""); 
    const [activeFilter, setActiveFilter] = useState("All");
    const [sortBy, setSortBy] = useState("newest"); 
    const navigate = useNavigate();
    const [assigned, setAssigned] = useState([]); // read-only, powers the hero summary
    const [profileName, setProfileName] = useState(''); // read-only, for the hero greeting

    const isAdmin = localStorage.getItem('role') === 'ADMIN';

    // Must match Backend Enum values exactly
    const statuses = ["APPLIED", "INTERVIEWING", "OFFER", "REJECTED"];
    const statusColors = {
        "APPLIED": "border-blue-500",
        "INTERVIEWING": "border-yellow-500",
        "OFFER": "border-green-500",
        "REJECTED": "border-red-500"
    };
    // Visual-only extras per column
    const statusTint = {
        "APPLIED": { dot: '#2A8A9C', bg: 'rgba(59,130,246,.07)' },
        "INTERVIEWING": { dot: '#B5805B', bg: 'rgba(234,179,8,.08)' },
        "OFFER": { dot: '#1F7A8C', bg: 'rgba(34,197,94,.07)' },
        "REJECTED": { dot: '#C41E3A', bg: 'rgba(196,30,58,.07)' },
    };

    const chartData = statuses.map(s => ({
        name: s,
        count: jobs.filter(j => j.status === s).length
    }));
    const barColors = ['#2A8A9C', '#B5805B', '#1F7A8C', '#C41E3A'];

    const toggleColumn = (status) => {
        setExpandedColumns(prev => ({ ...prev, [status]: !prev[status] }));
    };

    const filteredJobs = jobs
        .filter(job => {
            const matchesSearch = job.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                                  job.companyName.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesFilter = activeFilter === "All" || job.status === activeFilter;
            return matchesSearch && matchesFilter;
        })
        .sort((a, b) => {
            if (sortBy === "newest") return b.id - a.id;
            if (sortBy === "oldest") return a.id - b.id;
            if (sortBy === "title") return a.title.localeCompare(b.title);
            return 0;
        });

    const fetchAllJobs = useCallback(async () => {
        setLoading(true);
        try {
            const response = await api.get('/jobs/my-jobs');
            setJobs(Array.isArray(response.data) ? response.data : []);
        } catch (err) {
            if (err.response?.status === 403) navigate('/login');
            console.error("Fetch error:", err);
        } finally {
            setLoading(false);
        }
    }, [navigate]);

    useEffect(() => {
        if (!localStorage.getItem('token')) { navigate('/login'); return; }
        fetchAllJobs();

        // Sync with other components
        window.addEventListener('jobUpdate', fetchAllJobs);
        return () => window.removeEventListener('jobUpdate', fetchAllJobs);
    }, [fetchAllJobs]);

    useEffect(() => {
        getAssignedJobs()
            .then((res) => setAssigned(Array.isArray(res.data) ? res.data : []))
            .catch(() => setAssigned([]));
    }, []);

    const inProgress = jobs.filter(j => j.status === 'APPLIED' || j.status === 'INTERVIEWING').length;
    const latest = assigned[0];
    const userName = (profileName || displayNameOf({ username: localStorage.getItem('username') || '' })).split(' ')[0];

    useEffect(() => {
        getUserProfile()
            .then((res) => setProfileName(displayNameOf({ fullName: res.data?.fullName, username: localStorage.getItem('username') || '', email: res.data?.email })))
            .catch(() => { /* greeting falls back to the stored username */ });
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        navigate('/login');
    };

    const onDragEnd = async (result) => {
        if (!result.destination) return;
        const { draggableId, destination } = result;
        const newStatus = destination.droppableId;
        const originalJobs = [...jobs];

        setJobs(jobs.map(job => String(job.id) === String(draggableId) ? { ...job, status: newStatus } : job));
        try {
            await updateJobStatus(draggableId, newStatus);
        } catch (err) {
            alert("Failed to update status.");
            setJobs(originalJobs);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Delete this application?")) {
            await deleteJob(id);
            setJobs(jobs.filter(job => job.id !== id));
        }
    };

    const chartCard = (icon, title, accent, children, delay) => (
        <FadeUp delay={delay} className="h-full">
            <div className="glow-wrap h-full" style={{ '--g1': accent, '--g2': '#98623F' }}>
                <div className="glass-card flex h-64 flex-col p-5 sm:h-72 sm:p-6">
                    <div className="mb-2 flex items-center gap-3">
                        <span className="grid h-9 w-9 place-items-center rounded-xl" style={{ background: `${accent}18`, color: accent }}><Icon name={icon} size={17} /></span>
                        <h3 className="eyebrow">{title}</h3>
                    </div>
                    <div className="relative min-h-0 flex-1">{children}</div>
                </div>
            </div>
        </FadeUp>
    );

    return (
        <div className="relative">
            <FloatingShapes />
            <div className="relative z-10">
                <HeroBanner
                    variant="user"
                    title={`Welcome back, ${userName} 👋`}
                    subtitle={`You have ${assigned.length} new job${assigned.length === 1 ? '' : 's'} assigned to you • ${inProgress} job${inProgress === 1 ? '' : 's'} in progress`}
                    actions={(
                        <>
                            <button onClick={() => navigate('/search-jobs')} className="btn btn-white"><Icon name="search" size={16} /> Search Jobs</button>
                        </>
                    )}
                    card={latest ? (
                        <>
                            <p className="text-xs font-bold uppercase tracking-widest text-indigo-100">New Job</p>
                            <p className="mt-1 truncate text-lg font-extrabold">{latest.title}</p>
                            <p className="truncate text-sm font-medium text-indigo-100">
                                {latest.companyName}{meaningful(latest.salary) ? ` - ${latest.salary}` : ''}
                            </p>
                        </>
                    ) : (
                        <>
                            <p className="text-xs font-bold uppercase tracking-widest text-indigo-100">Tip</p>
                            <p className="mt-1 text-lg font-extrabold">Find your next role</p>
                            <p className="text-sm font-medium text-indigo-100">Search live jobs and add them to your board.</p>
                        </>
                    )}
                />

                <header className="mb-8 flex flex-col items-start justify-between gap-4 xl:flex-row xl:items-center">
                    <FadeUp>
                        <p className="eyebrow mb-2 text-indigo-500">Workspace</p>
                        <h1 className="h-page">My Dashboard</h1>
                        <p className="sub-page">Track and visualize your career progress</p>
                    </FadeUp>
                    <FadeUp delay={0.1} className="actions-m flex flex-wrap gap-3">
                        {isAdmin && (
                            <button onClick={() => navigate('/admin')} className="btn btn-dark">
                                <Icon name="shield" size={16} /> Admin Panel
                            </button>
                        )}
                        <button onClick={() => navigate('/search-jobs')} className="btn btn-secondary"><Icon name="search" size={16} /> Search</button>
                        <button onClick={() => navigate('/profile')} className="btn btn-secondary"><Icon name="user" size={16} /> My Profile</button>
                        <button onClick={handleLogout} className="btn btn-danger-soft"><Icon name="logout" size={16} /> Logout</button>
                        <button onClick={() => navigate('/add-job')} className="btn btn-primary"><Icon name="plus" size={16} /> Add Job</button>
                    </FadeUp>
                </header>

                {/* --- Charts --- */}
                <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {chartCard('bar', 'Status Distribution', '#1F7A8C', (
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData}>
                                <defs>
                                    {barColors.map((c, i) => (
                                        <linearGradient key={i} id={`barGrad${i}`} x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="0%" stopColor={c} stopOpacity={1} />
                                            <stop offset="100%" stopColor={c} stopOpacity={0.45} />
                                        </linearGradient>
                                    ))}
                                </defs>
                                <XAxis dataKey="name" hide />
                                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(42,138,156,.08)' }} />
                                <Bar dataKey="count" radius={[10, 10, 4, 4]} animationDuration={1000}>
                                    {chartData.map((e, i) => <Cell key={i} fill={`url(#barGrad${i})`} />)}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    ), 0.1)}

                    {chartCard('pie', 'Status Ratio', '#C41E3A', (
                        <>
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie data={chartData} innerRadius={48} outerRadius={70} paddingAngle={3} cornerRadius={6} dataKey="count" stroke="none" animationDuration={1000}>
                                        {chartData.map((e, i) => <Cell key={i} fill={barColors[i]} />)}
                                    </Pie>
                                    <Tooltip contentStyle={tooltipStyle} />
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="pointer-events-none absolute inset-0 grid place-items-center">
                                <div className="text-center">
                                    <p className="text-2xl font-extrabold leading-none text-[#2B1A12]"><AnimatedCounter value={jobs.length} /></p>
                                    <p className="eyebrow !text-[9px]">Total</p>
                                </div>
                            </div>
                        </>
                    ), 0.2)}

                    {chartCard('trend', 'App Trend', '#98623F', (
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartData}>
                                <defs>
                                    <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#2A8A9C" stopOpacity={0.55} />
                                        <stop offset="100%" stopColor="#2A8A9C" stopOpacity={0.02} />
                                    </linearGradient>
                                </defs>
                                <Area type="monotone" dataKey="count" stroke="#2A8A9C" strokeWidth={3} fill="url(#areaGrad)" animationDuration={1200} />
                                <Tooltip contentStyle={tooltipStyle} />
                            </AreaChart>
                        </ResponsiveContainer>
                    ), 0.3)}
                </div>

                {/* --- Search and Filter --- */}
                <FadeUp delay={0.35} className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center">
                    <div className="input-wrap flex-grow">
                        <Icon name="search" className="lead" />
                        <input 
                            type="text"
                            placeholder="Search by title or company..."
                            className="input input-icon !py-3.5"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="flex max-w-full gap-1.5 overflow-x-auto rounded-full max-sm:flex-wrap max-sm:justify-center max-sm:rounded-3xl border border-slate-200 bg-white/80 p-1.5 shadow-sm backdrop-blur">
                        {["All", ...statuses].map((filter) => (
                            <button
                                key={filter}
                                onClick={() => setActiveFilter(filter)}
                                className={`relative min-h-[40px] whitespace-nowrap rounded-full px-4 py-2 text-[13px] font-extrabold tracking-wide transition-colors duration-200 ${
                                    activeFilter === filter ? "text-white" : "text-slate-500 hover:text-indigo-600"
                                }`}
                            >
                                {activeFilter === filter && (
                                    <motion.span
                                        layoutId="filter-pill"
                                        className="absolute inset-0 rounded-full"
                                        style={{ background: 'linear-gradient(135deg,#1F7A8C,#186474)', boxShadow: '0 8px 18px -6px rgba(31,122,140,.6)' }}
                                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                    />
                                )}
                                <span className="relative z-10">{filter}</span>
                            </button>
                        ))}
                    </div>
                    <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="input cursor-pointer !py-3 text-sm font-bold lg:!w-auto">
                        <option value="newest">Newest</option>
                        <option value="oldest">Oldest</option>
                        <option value="title">Title (A-Z)</option>
                    </select>
                </FadeUp>

                {/* --- Drag and Drop --- */}
                {loading && <PageSpinner label="Loading your jobs..." />}
                <DragDropContext onDragEnd={onDragEnd}>
                    <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-2 xl:grid-cols-4">
                        {statuses.map((status, colIndex) => {
                            const columnJobs = filteredJobs.filter(j => j.status === status);
                            const displayJobs = expandedColumns[status] ? columnJobs : columnJobs.slice(0, 3);
                            return (
                                // CSS entrance (no lingering transform) keeps drag & drop positioning exact
                                <div key={status} className="rise" style={{ '--i': colIndex + 4 }}>
                                <Droppable droppableId={status}>
                                    {(provided, snapshot) => (
                                        <div
                                            {...provided.droppableProps}
                                            ref={provided.innerRef}
                                            className={`rounded-3xl border border-l-4 p-4 transition-all duration-200 ${snapshot.isDraggingOver ? 'ring-4 ring-indigo-100' : ''}`}
                                            style={{
                                                background: snapshot.isDraggingOver ? 'rgba(238,242,255,.9)' : statusTint[status].bg,
                                                backdropFilter: 'blur(8px)',
                                                borderTopColor: snapshot.isDraggingOver ? '#72BFCD' : 'rgba(255,255,255,.7)',
                                                borderRightColor: snapshot.isDraggingOver ? '#72BFCD' : 'rgba(255,255,255,.7)',
                                                borderBottomColor: snapshot.isDraggingOver ? '#72BFCD' : 'rgba(255,255,255,.7)',
                                                borderLeftColor: statusTint[status].dot,
                                                borderStyle: snapshot.isDraggingOver ? 'dashed' : 'solid',
                                            }}
                                        >
                                            <div className="mb-4 flex items-center justify-between px-2">
                                                <h3 className="flex items-center gap-2 text-[11px] font-black uppercase tracking-widest text-slate-600">
                                                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: statusTint[status].dot, boxShadow: `0 0 10px ${statusTint[status].dot}` }} />
                                                    {status} ({columnJobs.length})
                                                </h3>
                                            </div>
                                            {columnJobs.length > 0 ? (
                                                displayJobs.map((job, index) => (
                                                    <Draggable key={job.id} draggableId={String(job.id)} index={index}>
                                                        {(provided, snapshot) => (
                                                            <div ref={provided.innerRef} {...provided.draggableProps} {...provided.dragHandleProps} className="mb-3">
                                                                <Tilt max={6} lift={3} radius={18} disabled={snapshot.isDragging} glare={false}>
                                                                    <div className={`rounded-2xl border-l-4 bg-white p-4 transition-shadow duration-200 ${statusColors[status]} ${snapshot.isDragging ? 'rotate-2 shadow-2xl ring-2 ring-indigo-300' : 'shadow-[0_8px_24px_-14px_rgba(43,26,18,.35)] hover:shadow-[0_18px_34px_-14px_rgba(31,122,140,.4)]'}`}>
                                                                        <div className="flex items-start gap-3">
                                                                            <Avatar name={job.companyName} size={38} round={false} />
                                                                            <div className="min-w-0 flex-1">
                                                                                <h4 className="truncate text-sm font-extrabold leading-tight text-slate-800">{job.title}</h4>
                                                                                <p className="mt-1 truncate text-[10px] font-bold uppercase tracking-wider text-slate-400">{job.companyName}</p>
                                                                            </div>
                                                                        </div>
                                                                        {(meaningful(job.location) || meaningful(job.salary) || meaningful(job.jobType || job.employmentType) || job.postedDate) && (
                                                                            <div className="mt-3 flex flex-wrap gap-1.5">
                                                                                {meaningful(job.location) && <span className="chip"><Icon name="pin" size={11} /><span>{job.location}</span></span>}
                                                                                {meaningful(job.salary) && <span className="chip"><Icon name="dollar" size={11} /><span>{job.salary}</span></span>}
                                                                                {meaningful(job.jobType || job.employmentType) && <span className="pill pill-indigo">{String(job.jobType || job.employmentType).replace(/_/g, ' ')}</span>}
                                                                                {job.postedDate && <span className="chip"><Icon name="clock" size={11} /><span>{timeAgo(job.postedDate)}</span></span>}
                                                                            </div>
                                                                        )}
                                                                        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                                                                            <a href={job.url} target="_blank" rel="noreferrer" className="icon-btn view" title="VIEW" aria-label="VIEW">
                                                                                <Icon name="eye" size={15} />
                                                                            </a>
                                                                            <button onClick={() => handleDelete(job.id)} className="icon-btn del" title="DELETE" aria-label="DELETE">
                                                                                <Icon name="trash" size={15} />
                                                                            </button>
                                                                        </div>
                                                                    </div>
                                                                </Tilt>
                                                            </div>
                                                        )}
                                                    </Draggable>
                                                ))
                                            ) : (
                                                <div className="flex flex-col items-center rounded-2xl border-2 border-dashed border-slate-300/80 px-4 py-10 text-center">
                                                    <p className="text-[11px] font-bold text-slate-400">No {status.toLowerCase()} jobs</p>
                                                </div>
                                            )}
                                            {provided.placeholder}
                                            {columnJobs.length > 3 && (
                                                <button onClick={() => toggleColumn(status)} className="mt-1 w-full rounded-xl py-2 text-[11px] font-extrabold text-slate-500 transition hover:bg-white/70 hover:text-indigo-600">
                                                    {expandedColumns[status] ? "Show Less" : `See All (${columnJobs.length})`}
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </Droppable>
                                </div>
                            );
                        })}
                    </div>
                </DragDropContext>
            </div>
        </div>
    );
};

export default Dashboard;
