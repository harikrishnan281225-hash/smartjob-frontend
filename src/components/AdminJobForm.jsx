import React, { useState, useEffect } from 'react';
import UserSelectionModal from './UserSelectionModal';
import { Field } from './ui/Common';
import { Icon } from './ui/Icons';

const BASE_URL = import.meta.env.VITE_API_URL;

const AdminJobForm = ({ onClose, onJobPosted }) => {
    const [formData, setFormData] = useState({
        title: '', companyName: '', location: '', salary: '',
        experienceRequired: '', description: '', skillsRequired: '', url: ''
    });

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [allUsers, setAllUsers] = useState([]);
    const [selectedUserIds, setSelectedUserIds] = useState([]);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const response = await fetch(`${BASE_URL}/api/admin/users`, {
                    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
                });
                if (response.ok) {
                    const data = await response.json();
                    setAllUsers(data);
                }
            } catch (err) {
                console.error("Error fetching users:", err);
            }
        };
        fetchUsers();
    }, []);

    const handleInputChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        // FIX: Ensure ID is generated if missing, and all fields are mapped
        const payload = {
            userIds: selectedUserIds,
            job: {
                id: formData.title.toLowerCase().replace(/\s+/g, '-') + '-' + Date.now(),
                title: formData.title,
                companyName: formData.companyName,
                location: formData.location,
                salary: formData.salary,
                experienceRequired: formData.experienceRequired,
                description: formData.description || "No description provided.",
                skillsRequired: formData.skillsRequired,
                url: formData.url || ""
            }
        };

        try {
            const response = await fetch(`${BASE_URL}/api/admin/post-job`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify(payload)
            });
            
            if (response.ok) {
                alert("Job posted and assigned successfully!");
                onJobPosted(); 
                onClose();    
            } else {
                const text = await response.text();
                alert(`Failed to post job: ${text}`);
            }
        } catch (err) {
            alert("Error connecting to server.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="glass-card w-full max-w-5xl">
            {/* Card header */}
            <div className="flex items-center gap-4 border-b border-slate-100 px-4 py-5 sm:px-7 md:px-9">
                <span className="grid h-12 w-12 place-items-center rounded-2xl text-white" style={{ background: 'linear-gradient(135deg,#4F46E5,#7C3AED)', boxShadow: '0 12px 24px -10px rgba(79,70,229,.7)' }}>
                    <Icon name="filePlus" size={22} />
                </span>
                <div>
                    <h2 className="text-xl font-extrabold tracking-tight text-[#0B1220]">Post New Job</h2>
                    <p className="text-sm font-medium text-slate-400">Create a listing and assign it to the right candidates.</p>
                </div>
            </div>

            <div className="grid gap-x-10 gap-y-8 px-4 py-6 sm:px-7 md:px-9 lg:grid-cols-2">
                {/* Left column */}
                <div className="space-y-4">
                    <p className="eyebrow text-indigo-500">01 · Role details</p>
                    <Field required label="Job Title" onChange={(e) => handleInputChange('title', e.target.value)} />
                    <Field required label="Company Name" onChange={(e) => handleInputChange('companyName', e.target.value)} />
                    <Field required label="Location" onChange={(e) => handleInputChange('location', e.target.value)} />
                    <Field required label="Salary" onChange={(e) => handleInputChange('salary', e.target.value)} />
                    <Field required label="Experience Required" onChange={(e) => handleInputChange('experienceRequired', e.target.value)} />
                </div>

                {/* Right column */}
                <div className="space-y-4">
                    <p className="eyebrow text-indigo-500">02 · Description & requirements</p>
                    <Field as="textarea" required label="Description" onChange={(e) => handleInputChange('description', e.target.value)} />
                    <Field required label="Skills Required" onChange={(e) => handleInputChange('skillsRequired', e.target.value)} />
                    <Field label="Job URL (Optional)" onChange={(e) => handleInputChange('url', e.target.value)} />
                </div>
            </div>

            {/* Sticky footer */}
            <div className="sticky bottom-0 z-20 flex flex-col gap-3 rounded-b-[20px] border-t border-slate-100 bg-white/90 px-4 py-4 backdrop-blur-xl sm:px-7 md:flex-row md:items-center md:justify-between md:px-9">
                <button
                    type="button"
                    onClick={() => setIsModalOpen(true)}
                    className="btn btn-soft w-full md:w-auto md:self-start"
                >
                    <Icon name="users" size={16} />
                    {selectedUserIds.length > 0 ? `Selected ${selectedUserIds.length} users` : "+ Select Users to Assign"}
                </button>

                <div className="actions-m flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                    <button type="button" onClick={onClose} className="btn btn-secondary">Cancel</button>
                    <button type="submit" disabled={isLoading} className="btn btn-primary px-8">
                        {isLoading ? "Posting..." : "Post Job"}
                    </button>
                </div>
            </div>

            <UserSelectionModal 
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                users={allUsers}
                initialSelectedIds={selectedUserIds}
                onConfirm={(ids) => setSelectedUserIds(ids)}
            />
        </form>
    );
};

export default AdminJobForm;