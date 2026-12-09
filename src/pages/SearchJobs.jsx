import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { searchJobs } from '../services/SearchService';
import { addJob } from '../services/JobService';
import SearchHero from '../components/ui/SearchHero';
import useRecentSearches from '../components/ui/useRecentSearches';
import { FadeUp, Tilt, FloatingShapes } from '../components/ui/Motion';
import { Avatar, PageSpinner } from '../components/ui/Common';
import { Icon } from '../components/ui/Icons';
import { SearchResultMeta } from '../components/ui/JobMeta';

const SearchJobs = () => {
    const [query, setQuery] = useState("");
    const [location, setLocation] = useState("");
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const routeLocation = useLocation();
    const { recent, remember, clear } = useRecentSearches('sjp_recent_user');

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
        if (!query.trim()) {
            alert("Please enter a job title");
            return;
        }
        setLoading(true);
        try {
            const data = await searchJobs(query, location);
            setResults(data || []);
            if (!data || data.length === 0) {
                alert("No jobs found");
            }
        } catch (err) {
            console.error(err);
            alert("Failed to fetch jobs. Please check your API key or connection.");
        } finally {
            setLoading(false);
        }
    };

    const handleAddJob = async (job) => {
        const user = localStorage.getItem("username") || localStorage.getItem("user") || "anonymous";

        // FIXED: Map to match your Spring Boot Job entity exactly
        const jobData = {
            externalId: job.job_id?.toString() || "", // FIXED: was jobId, backend needs externalId
            title: job.job_title || "No Title",
            companyName: job.employer_name || "UNKNOWN",
            location: job.job_city? `${job.job_city}, ${job.job_country}` : (job.job_country || job.job_city || "Remote"),
            url: job.job_apply_link || job.job_google_link || "",
            description: job.job_description? job.job_description.substring(0, 10000) : "No description provided.",
            salary: job.job_salary || job.job_min_salary? `${job.job_min_salary || ''} - ${job.job_max_salary || ''}` : "Not specified",
            skillsRequired: job.job_highlights?.Qualifications?.join(', ') || job.job_highlights?.Responsibilities?.join(', ') || "Not specified",
            experienceRequired: job.job_required_experience?.required_experience_in_months
                               ? `${job.job_required_experience.required_experience_in_months} months`
                                : (job.job_required_experience?.no_experience_required? "Fresher" : "Not specified"),
            username: user,
            status: "Applied",
            postedDate: new Date().toISOString().split('T')[0],
            postedBy: "USER_SEARCH"
        };

        console.log("Sending to backend:", jobData);

        try {
            await addJob(jobData);
            alert("Job added to your dashboard!");
            navigate('/dashboard');
        } catch (err) {
            console.error("Submission Error:", err.response?.data || err);
            alert("Error adding job: " + (err.response?.data?.message || err.message));
        }
    };

    return (
        <div className="relative">
            <FloatingShapes />
            <div className="relative z-10">
                <FadeUp as="header" className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div>
                        <p className="eyebrow mb-2 text-indigo-500">Discover</p>
                        <h1 className="h-page">Find Opportunities</h1>
                        <p className="sub-page">Search for jobs and add them to your board</p>
                    </div>
                    <button onClick={() => navigate('/dashboard')} className="btn btn-dark self-start max-sm:w-full">
                        <Icon name="back" size={16} /> Back to Dashboard
                    </button>
                </FadeUp>

                <SearchHero
                    eyebrow="Smart search"
                    heading="Land your next role"
                    text="Search thousands of live listings and drop the best ones straight onto your Kanban board."
                    query={query} setQuery={setQuery}
                    location={location} setLocation={setLocation}
                    onSearch={handleSearch} loading={loading} enterToSearch
                    queryPlaceholder="Job title (e.g., Full Stack Developer)"
                    locationPlaceholder="Location (e.g., Chennai)"
                    recent={recent} onClearRecent={clear}
                />

                {loading? (
                    <PageSpinner label="Searching jobs..." />
                ) : (
                    <ul className="space-y-4">
                        {results.map((job, index) => (
                            <FadeUp as="li" key={job.job_id} delay={Math.min(index, 8) * 0.06}>
                                <Tilt max={4} lift={4}>
                                    <div className="glass-card hoverable flex flex-col justify-between gap-4 p-5 sm:p-6 md:flex-row md:items-center">
                                        <div className="flex min-w-0 flex-1 items-start gap-4">
                                            <Avatar name={job.employer_name} size={54} round={false} />
                                            <div className="min-w-0 flex-1">
                                                <h3 className="text-lg font-extrabold tracking-tight text-[#2B1A12]">{job.job_title}</h3>
                                                <p className="font-medium text-slate-500">{job.employer_name}</p>
                                                <SearchResultMeta job={job} />
                                                <div className="mb-1" />
                                                <a href={job.job_apply_link} target="_blank" rel="noreferrer" className="mt-2 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-indigo-600 hover:text-indigo-800">
                                                    View Original Posting <Icon name="link" size={13} />
                                                </a>
                                            </div>
                                        </div>
                                        <button onClick={() => handleAddJob(job)} className="btn btn-success w-full md:w-auto md:self-center">
                                            <Icon name="plus" size={16} /> Add to Dashboard
                                        </button>
                                    </div>
                                </Tilt>
                            </FadeUp>
                        ))}
                    </ul>
                )}

                {results.length === 0 && !loading && (
                    <div className="grid gap-5 md:grid-cols-3">
                        {[
                            ['search', 'Search', 'Type a role and optional city.'],
                            ['eye', 'Review', 'Open the original posting to read more.'],
                            ['plus', 'Track', 'Add it to your board and follow progress.'],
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
            </div>
        </div>
    );
};

export default SearchJobs;
