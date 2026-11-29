import React from 'react';
import AdminJobForm from '../components/AdminJobForm';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../components/ui/Common';
import { FadeUp } from '../components/ui/Motion';

const AdminPostJob = () => {
    const navigate = useNavigate();

    const handleJobPosted = () => {
        alert("Job posted and assigned successfully!");
        // Redirect to dashboard after success
        navigate('/admin/dashboard'); 
    };

    return (
        <div>
            <PageHeader eyebrow="Recruiting" title="Post a New Job" subtitle="Publish a role and assign it to selected users." />
            {/* Ensure your AdminJobForm component is collecting these fields:
               id, title, companyName, location, description, 
               salary, experienceRequired, skillsRequired, url
            */}
            <FadeUp delay={0.1}>
                <AdminJobForm 
                    onClose={() => navigate(-1)} 
                    onJobPosted={handleJobPosted} 
                />
            </FadeUp>
        </div>
    );
};

export default AdminPostJob;
