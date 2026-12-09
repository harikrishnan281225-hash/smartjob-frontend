import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { Avatar } from './ui/Common';
import { Icon } from './ui/Icons';
import { timeAgo } from './ui/helpers';

const RecentActivity = () => {
    const [activities, setActivities] = useState([]);

    useEffect(() => {
        const fetchActivity = async () => {
            try {
                const res = await api.get('/admin/recent-activity');
                setActivities(res.data);
            } catch (err) {
                console.error("Failed to load activity", err);
            }
        };
        fetchActivity();
    }, []);

    return (
        <div className="glass-card p-6">
            <div className="mb-4 flex items-center gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-cyan-50 text-cyan-600"><Icon name="activity" size={18} /></span>
                <h2 className="text-lg font-extrabold tracking-tight text-[#2B1A12]">Recent Activity</h2>
            </div>
            {/* shows ~5 items, scrolls inside the card after that (max 400px) */}
            <ul className="max-h-[400px] space-y-1 overflow-y-auto pr-1">
                {activities.length > 0 ? (
                    activities.map((act, idx) => {
                        // time label only if the API provides a date field
                        const when = timeAgo(act.appliedAt || act.appliedDate || act.createdAt || act.timestamp || act.postedDate || act.date);
                        return (
                            // Changed rendering to access the flat fields from ApplicationDTO
                            <li key={act.id || idx} className="rise flex items-center gap-3 rounded-2xl p-2.5 transition-colors hover:bg-indigo-50/60" style={{ '--i': Math.min(idx, 8) }}>
                                <Avatar name={act.userName || "User"} size={38} />
                                <p className="min-w-0 flex-1 text-sm text-slate-500">
                                    <strong className="font-bold text-slate-800">{act.userName || "User"}</strong> applied to
                                    <span className="font-semibold text-indigo-600"> {act.jobTitle || "a job"}</span>
                                </p>
                                {when && <span className="shrink-0 whitespace-nowrap text-xs font-semibold text-slate-400">{when}</span>}
                            </li>
                        );
                    })
                ) : (
                    <li className="rounded-2xl border border-dashed border-slate-200 p-5 text-center text-sm font-medium text-slate-400">No recent activity found.</li>
                )}
            </ul>
        </div>
    );
};

export default RecentActivity;
