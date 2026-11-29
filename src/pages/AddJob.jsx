import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { addJob } from '../services/JobService';
import { Field, PageHeader } from '../components/ui/Common';
import { FadeUp } from '../components/ui/Motion';

const AddJob = () => {
    const [job, setJob] = useState({ 
        title: '', companyName: '', location: '', salary: '', 
        experienceRequired: '', description: '', skillsRequired: ''
    });
    
    const [isSubmitting, setIsSubmitting] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isSubmitting) return; 

        setIsSubmitting(true);
        try {
            await addJob(job);
            navigate('/dashboard');
        } catch (error) {
            console.error("Error adding job:", error);
            alert("Failed to save. Please try again.");
            setIsSubmitting(false); 
        }
    };

    return (
        <div className="mx-auto max-w-2xl">
            <PageHeader eyebrow="Track" title="Add New Job Application" subtitle="Log a role you've applied to and follow it on your board." />
            <FadeUp delay={0.1}>
                <form onSubmit={handleSubmit} className="glass-card space-y-4 p-7 md:p-9">
                    <Field label="Job Title" required onChange={(e) => setJob({...job, title: e.target.value})} />
                    <Field label="Company Name" required onChange={(e) => setJob({...job, companyName: e.target.value})} />
                    <div className="grid gap-4 md:grid-cols-2">
                        <Field label="Location" required onChange={(e) => setJob({...job, location: e.target.value})} />
                        <Field label="Salary" onChange={(e) => setJob({...job, salary: e.target.value})} />
                    </div>
                    <Field label="Experience Required (e.g., 2 years)" onChange={(e) => setJob({...job, experienceRequired: e.target.value})} />
                    <Field as="textarea" label="Job Description" onChange={(e) => setJob({...job, description: e.target.value})} />
                    <Field label="Skills (comma separated)" onChange={(e) => setJob({...job, skillsRequired: e.target.value})} />

                    <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                        <button type="button" onClick={() => navigate('/dashboard')} className="btn btn-secondary">
                            Cancel
                        </button>
                        <button 
                            type="submit"
                            disabled={isSubmitting} 
                            className="btn btn-primary px-8"
                        >
                            {isSubmitting ? "Saving Application..." : "Save Job"}
                        </button>
                    </div>
                </form>
            </FadeUp>
        </div>
    );
};

export default AddJob;
