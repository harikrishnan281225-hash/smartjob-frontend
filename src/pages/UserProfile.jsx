import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Avatar } from '../components/ui/Common';
import { FadeUp, Tilt } from '../components/ui/Motion';
import { Icon } from '../components/ui/Icons';

const UserProfile = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchUserData = async () => {
            try {
                const token = localStorage.getItem('token');
                const res = await axios.get(`https://smartjob-backend-duuz.onrender.com/api/admin/user-profile-stats/${id}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                setStats(res.data);
            } catch (err) {
                console.error("Error fetching user profile", err);
            } finally {
                setLoading(false);
            }
        };
        fetchUserData();
    }, [id]);

    if (loading) return <div className="flex min-h-[50vh] items-center justify-center"><div className="spinner" /><span className="sr-only">Loading profile...</span></div>;
    if (!stats || !stats.user) return <div className="p-8 text-center font-bold text-red-500">User not found.</div>;

    const { user } = stats;

    return (
        <div>
            <button onClick={() => navigate(-1)} className="btn btn-ghost mb-6">
                <Icon name="back" size={16} /> Back to Manage Users
            </button>

            <FadeUp className="glass-card max-w-3xl overflow-hidden">
                {/* Header Section */}
                <div className="relative overflow-hidden p-8 text-white" style={{ background: 'linear-gradient(135deg,#2B1A12,#5A3626 60%,#1F7A8C)' }}>
                    <div aria-hidden="true" className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-cyan-400/30 blur-3xl" />
                    <div className="relative flex items-center gap-5">
                        <Avatar name={user.fullName || user.username} size={72} />
                        <div className="min-w-0">
                            <h1 className="truncate text-3xl font-extrabold tracking-tight">{user.fullName || user.username}</h1>
                            <p className="mt-1 truncate font-medium text-indigo-200">{user.email}</p>
                        </div>
                    </div>
                </div>

                {/* Content Section */}
                <div className="space-y-8 p-7">
                    
                    {/* Portfolio & Socials */}
                    <section>
                        <h2 className="eyebrow mb-4">Portfolio & Socials</h2>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            {user.portfolioUrl && <SocialLink label="Portfolio" url={user.portfolioUrl} />}
                            {user.linkedInUrl && <SocialLink label="LinkedIn" url={user.linkedInUrl} />}
                            {user.githubUrl && <SocialLink label="GitHub" url={user.githubUrl} />}
                            {!user.portfolioUrl && !user.linkedInUrl && !user.githubUrl && <p className="italic text-slate-400">No links provided.</p>}
                        </div>
                    </section>

                    {/* Resume Section */}
                    <section className="border-t border-slate-100 pt-8">
                        <h2 className="eyebrow mb-4">Resume</h2>
                        {user.resumePath ? (
                            <div className="flex flex-wrap gap-3">
                                <a href={`https://smartjob-backend-duuz.onrender.com/${user.resumePath}`} target="_blank" rel="noopener noreferrer" 
                                   className="btn btn-primary">
                                    View PDF
                                </a>
                                <a href={`https://smartjob-backend-duuz.onrender.com/${user.resumePath}`} download 
                                   className="btn btn-secondary">
                                    Download PDF
                                </a>
                            </div>
                        ) : (
                            <p className="italic text-slate-400">No resume uploaded.</p>
                        )}
                    </section>
                </div>
            </FadeUp>
        </div>
    );
};

// Simple helper component for consistent links
const SocialLink = ({ label, url }) => (
    <Tilt max={5} lift={3} radius={16} glare={false}>
        <a href={url} target="_blank" rel="noopener noreferrer" 
           className="block rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-indigo-300 hover:bg-indigo-50/50">
            <span className="eyebrow">{label}</span>
            <p className="truncate font-bold text-indigo-600">{url.replace(/^https?:\/\//, '')}</p>
        </a>
    </Tilt>
);

export default UserProfile;