import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { searchJobs } from '../services/SearchService';
import { getAllUsers, assignJob } from '../services/api'; // Use the named import from api.js
import UserSelectionModal from '../components/UserSelectionModal';
import SearchHero from '../components/ui/SearchHero';
import useRecentSearches from '../components/ui/useRecentSearches';
import { FadeUp, Tilt, FloatingShapes } from '../components/ui/Motion';
import { Avatar, PageSpinner } from '../components/ui/Common';
import { Icon } from '../components/ui/Icons';
import { SearchResultMeta } from '../components/ui/JobMeta';

const AdminSearchJobs = () => {
    const [query, setQuery] = useState("");
    const [location, setLocation] = useState(""); 
    const [results, setResults] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedJob, setSelectedJob] = useState(null);
    
    const navigate = useNavigate();
    const routeLocation = useLocation();
    const { recent, remember, clear } = useRecentSearches('sjp_recent_admin');

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const response = await getAllUsers();
                setUsers(response.data);
            } catch (err) {
                console.error("Error fetching users:", err);
            }
        };
        fetchUsers();
    }, []);

    // UI-only: header search hands over ?q=... (prefills the box, does not auto-search)
    useEffect(() => {
        const q = new URLSearchParams(routeLocation.search).get('q');
        if (q) setQuery(q);
    }, [routeLocation.search]);

    // UI-only: remember a search once it has returned results (handleSearch is untouched)
    useEffect(() => {
        if (results.length > 0) remember(query, location);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [results]);

    const handleSearch = async () => {
        if (!query.trim()) return;
        setLoading(true);
        try {
            const data = await searchJobs(query, location);
            setResults(data || []);
        } catch (err) {
            alert("Failed to fetch jobs. Please check your search service.");
        } finally {
            setLoading(false);
        }
    };

    const initiateAssignment = (job) => {
        setSelectedJob(job);
        setIsModalOpen(true);
    };

    const performAssignment = async (userIds) => {
        if (!selectedJob) return;
        
        // Strict mapping to your Backend JobAssignmentRequest DTO
        const payload = {
            userIds: userIds,
            job: {
                id: selectedJob.job_id || selectedJob.id,
                title: selectedJob.job_title || selectedJob.title || "Untitled Job",
                companyName: selectedJob.employer_name || selectedJob.companyName || "Unknown",
                location: selectedJob.job_city || selectedJob.location || "Remote",
                description: selectedJob.job_description || selectedJob.description || "",
                url: selectedJob.job_apply_link || selectedJob.url || ""
            }
        };

        try {
            // Using the assignJob method defined in api.js
            await assignJob(payload);
            alert(`Job assigned successfully to ${userIds.length} users!`);
            setIsModalOpen(false);
        } catch (err) {
            console.error("Assignment Error:", err.response?.data);
            alert("Assignment failed: " + (err.response?.data || "Check console for details"));
        }
    };

    return (
        <div className="relative">
            <FloatingShapes />
            <div className="relative z-10">
                <FadeUp as="header" className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div>
                        <p className="eyebrow mb-2 text-indigo-500">Recruiting</p>
                        <h1 className="h-page">Search & Assign Jobs</h1>
                    </div>
                    <button onClick={() => navigate('/admin/dashboard')} className="btn btn-dark self-start max-sm:w-full">
                        <Icon name="back" size={16} /> Back to Dashboard
                    </button>
                </FadeUp>

                <SearchHero
                    eyebrow="Smart search"
                    heading="Find the right role for your team,"
                    text="Search live listings, then assign any job to one or many users in a single click."
                    query={query} setQuery={setQuery}
                    location={location} setLocation={setLocation}
                    onSearch={handleSearch} loading={loading}
                    queryPlaceholder="Job title..." locationPlaceholder="Location..."
                    recent={recent} onClearRecent={clear}
                />

                {loading && <PageSpinner label="Searching jobs..." />}

                <ul className="space-y-4">
                    {results.map((job, index) => (
                        <FadeUp as="li" key={job.job_id || index} delay={Math.min(index, 8) * 0.06}>
                            <Tilt max={4} lift={4}>
                                <div className="glass-card hoverable flex flex-col items-stretch justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
                                    <div className="flex min-w-0 items-center gap-4">
                                        <Avatar name={job.employer_name || "Unknown Company"} size={52} round={false} />
                                        <div className="min-w-0">
                                            <h3 className="text-lg font-extrabold leading-snug tracking-tight text-[#2B1A12]">{job.job_title}</h3>
                                            <p className="font-medium text-slate-500">{job.employer_name || "Unknown Company"}</p>
                                            <SearchResultMeta job={job} />
                                        </div>
                                    </div>
                                    <button onClick={() => initiateAssignment(job)} className="btn btn-success w-full !min-h-[52px] !text-base sm:w-auto">
                                        <Icon name="users" size={16} /> Assign to Users
                                    </button>
                                </div>
                            </Tilt>
                        </FadeUp>
                    ))}
                </ul>

                {results.length === 0 && !loading && (
                    <div className="grid gap-5 md:grid-cols-3">
                        {[
                            ['search', 'Search', 'Enter a job title and optional location.'],
                            ['eye', 'Review', 'Browse live listings with company details.'],
                            ['users', 'Assign', 'Send the role to any users you pick.'],
                        ].map(([icon, title, text], i) => (
                            <FadeUp key={title} delay={0.2 + i * 0.1}>
                                <div className="glass-card h-full p-6">
                                    <span className="mb-4 grid h-11 w-11 place-items-center rounded-2xl bg-indigo-50 text-indigo-600"><Icon name={icon} size={20} /></span>
                                    <p className="eyebrow text-indigo-400">Step {i + 1}</p>
                                    <h3 className="mt-1 text-lg font-extrabold text-[#2B1A12]">{title}</h3>
                                    <p className="mt-1 text-sm font-medium text-slate-500">{text}</p>
                                </div>
                            </FadeUp>
                        ))}
                    </div>
                )}

                <UserSelectionModal 
                    isOpen={isModalOpen} 
                    onClose={() => setIsModalOpen(false)} 
                    users={users} 
                    onConfirm={performAssignment} 
                />
            </div>
        </div>
    );
};

export default AdminSearchJobs;
