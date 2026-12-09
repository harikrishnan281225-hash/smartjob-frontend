import React from 'react';
import { Icon } from './Icons';
import { timeAgo, meaningful } from './helpers';

const fmtType = (t) => String(t || '').replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());

/** Chips for a JSearch result: location, salary, job type, posted time (display only). */
export const SearchResultMeta = ({ job }) => {
    const loc = [job.job_city, job.job_country].filter(Boolean).join(', ');
    let salary = '';
    if (job.job_min_salary || job.job_max_salary) {
        const cur = job.job_salary_currency || '';
        salary = `${cur} ${job.job_min_salary || ''}${job.job_max_salary ? ` - ${job.job_max_salary}` : ''}`.trim();
    } else if (meaningful(job.job_salary)) salary = job.job_salary;
    const type = job.job_employment_type;
    const posted = timeAgo(job.job_posted_at_datetime_utc);
    if (!loc && !salary && !type && !posted) return null;
    return (
        <div className="mt-2 flex flex-wrap gap-1.5">
            {loc && <span className="chip"><Icon name="pin" size={12} /><span>{loc}</span></span>}
            {salary && <span className="chip"><Icon name="dollar" size={12} /><span>{salary}</span></span>}
            {type && <span className="pill pill-indigo">{fmtType(type)}</span>}
            {posted && <span className="chip"><Icon name="clock" size={12} /><span>{posted}</span></span>}
        </div>
    );
};
