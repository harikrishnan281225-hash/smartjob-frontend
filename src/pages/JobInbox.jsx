import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { PageHeader, Avatar } from '../components/ui/Common';
import { FadeUp, Tilt } from '../components/ui/Motion';
import { InboxIllustration } from '../components/ui/Illustrations';
import { Icon } from '../components/ui/Icons';
import { meaningful } from '../components/ui/helpers';

const JobInbox = () => {
    const [assignedJobs, setAssignedJobs] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchJobs = async () => {
            try {
                const response = await api.get('/jobs/assigned');
                setAssignedJobs(Array.isArray(response.data) ? response.data : []);
            } catch (err) {
                console.error("Error fetching assignments", err);
            }
        };
        fetchJobs();
    }, []);

    const handleAction = async (jobId, status) => {
        try {
            // FIX: Send status as a JSON object, not a raw string
            await api.put(`/jobs/${jobId}/status`, { status: status }, {
                headers: { 'Content-Type': 'application/json' }
            });
            
            // Remove the job from the list locally after successful update
            setAssignedJobs(prev => prev.filter(j => j.id !== jobId));
            
            // Notify other components (like UserLayout) to re-fetch the count
            window.dispatchEvent(new CustomEvent('jobUpdate'));
            
        } catch (err) {
            console.error("Status update error:", err);
            alert("Failed to update status. Please try again.");
        }
    };

    return (
        <div className="mx-auto max-w-4xl">
            <PageHeader eyebrow="Assigned to you" title="Job Assignments" subtitle="Accept roles sent by your admin to add them to your board." />
            {assignedJobs.length === 0 ? (
                <FadeUp delay={0.1} className="glass-card relative overflow-hidden px-6 py-12 text-center">
                    <div aria-hidden="true" className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full opacity-20 blur-3xl" style={{ background: '#7C3AED' }} />
                    <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -right-16 h-64 w-64 rounded-full opacity-20 blur-3xl" style={{ background: '#06B6D4' }} />
                    <div className="relative flex flex-col items-center">
                        <InboxIllustration />
                        <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0B1220]">No assignments yet</h2>
                        <p className="mt-2 max-w-sm font-medium text-slate-500">
                            No new job assignments at this time.
                        </p>
                        <button onClick={() => navigate('/search-jobs')} className="btn btn-primary mt-6 px-7">
                            <Icon name="search" size={16} /> Search Jobs
                        </button>
                    </div>
                </FadeUp>
            ) : (
                <div className="space-y-4">
                    {assignedJobs.map((job, i) => (
                        <FadeUp key={job.id} delay={Math.min(i, 8) * 0.07}>
                            <Tilt max={4} lift={4}>
                                <div className="glass-card hoverable flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
                                    <div className="flex min-w-0 items-center gap-4">
                                        <Avatar name={job.companyName} size={52} round={false} />
                                        <div className="min-w-0">
                                            <h4 className="truncate text-lg font-extrabold tracking-tight text-[#0B1220]">{job.title}</h4>
                                            <p className="text-sm font-semibold text-slate-500">{job.companyName}</p>
                                            <div className="mt-2 flex flex-wrap gap-1.5">
                                                {meaningful(job.location) && <span className="chip"><Icon name="pin" size={12} /><span>{job.location}</span></span>}
                                                {meaningful(job.salary) && <span className="chip"><Icon name="dollar" size={12} /><span>{job.salary}</span></span>}
                                                {meaningful(job.jobType || job.employmentType) && <span className="pill pill-indigo">{String(job.jobType || job.employmentType).replace(/_/g, ' ')}</span>}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="actions-m flex gap-2">
                                        <button 
                                            onClick={() => handleAction(job.id, "APPLIED")} 
                                            className="btn btn-success"
                                        >
                                            <Icon name="check" size={16} /> Accept
                                        </button>
                                        <button 
                                            onClick={() => handleAction(job.id, "REJECTED")} 
                                            className="btn btn-danger"
                                        >
                                            <Icon name="x" size={16} /> Decline
                                        </button>
                                    </div>
                                </div>
                            </Tilt>
                        </FadeUp>
                    ))}
                </div>
            )}
        </div>
    );
};

export default JobInbox;
