import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/UserService'; 
import { PageHeader, Avatar } from '../components/ui/Common';
import { FadeUp } from '../components/ui/Motion';
import { Icon } from '../components/ui/Icons';

const Profile = () => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [formData, setFormData] = useState({ fullName: '', phone: '', bio: '', linkedInUrl: '', githubUrl: '' });
    const [passwords, setPasswords] = useState({ current: '', new: '' });
    const [resume, setResume] = useState(null);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                setLoading(true);
                const response = await api.get('/profile/me');
                setUser(response.data);
                setFormData({
                    fullName: response.data.fullName || '',
                    phone: response.data.phone || '',
                    bio: response.data.bio || '',
                    linkedInUrl: response.data.linkedInUrl || '',
                    githubUrl: response.data.githubUrl || ''
                });
            } catch (err) {
                setError("Could not load profile.");
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, [navigate]);

    const handleUpdatePortfolio = async (e) => {
        e.preventDefault();
        try {
            await api.put('/profile/details', formData);
            alert("Portfolio updated successfully!");
        } catch (err) { alert("Failed to update profile."); }
    };

    const handleUpload = async () => {
        if (!resume) return alert("Please select a file first.");
        const data = new FormData();
        data.append('file', resume);
        try {
            await api.post('/profile/upload-resume', data);
            alert("Resume uploaded successfully!");
        } catch (err) { 
            console.error(err);
            alert("Upload failed."); 
        }
    };

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        try {
            await api.put('/profile/password', { currentPassword: passwords.current, newPassword: passwords.new });
            alert("Password updated!");
            setPasswords({ current: '', new: '' });
        } catch (err) { alert("Failed to update password."); }
    };

    if (loading) return <div className="flex min-h-[60vh] items-center justify-center"><div className="spinner" /><span className="sr-only">Loading...</span></div>;
    if (error) return <div className="flex min-h-[60vh] items-center justify-center font-bold text-red-600">{error}</div>;

    const sectionTitle = (color, text, icon) => (
        <h2 className="mb-6 flex items-center gap-3 text-lg font-extrabold tracking-tight text-slate-800">
            <span className="grid h-9 w-9 place-items-center rounded-xl text-white" style={{ background: color }}><Icon name={icon} size={17} /></span>
            {text}
        </h2>
    );

    return (
        <div className="mx-auto max-w-5xl">
            <PageHeader
                eyebrow="Account"
                title="Manage Portfolio"
                subtitle="Update your professional profile details"
                actions={
                    <button onClick={() => navigate('/dashboard')} className="btn btn-secondary">
                        <Icon name="back" size={16} /> Back to Dashboard
                    </button>
                }
            />

            {user && (
                <FadeUp delay={0.05} className="glass-card relative mb-8 flex items-center gap-5 overflow-hidden p-6">
                    <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5" style={{ background: 'linear-gradient(90deg,#1F7A8C,#C41E3A,#98623F)' }} />
                    <Avatar name={formData.fullName || user.username || user.email} size={64} />
                    <div className="min-w-0">
                        <p className="truncate text-xl font-extrabold tracking-tight text-[#2B1A12]">{formData.fullName || user.username}</p>
                        <p className="truncate text-sm font-medium text-slate-500">{user.email}</p>
                    </div>
                </FadeUp>
            )}

            <div className="grid gap-8 md:grid-cols-2">
                {/* Professional Details Section */}
                <FadeUp delay={0.1}>
                    <form onSubmit={handleUpdatePortfolio} className="glass-card h-full p-8">
                        {sectionTitle('linear-gradient(135deg,#1F7A8C,#C41E3A)', 'Professional Details', 'user')}
                        <div className="space-y-4">
                            <input type="text" placeholder="Full Name" className="input" value={formData.fullName} onChange={(e) => setFormData({...formData, fullName: e.target.value})} />
                            <input type="tel" placeholder="Phone Number" className="input" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} />
                            <textarea placeholder="Professional Bio" rows="4" className="input" value={formData.bio} onChange={(e) => setFormData({...formData, bio: e.target.value})} />
                            <input type="url" placeholder="LinkedIn URL" className="input" value={formData.linkedInUrl} onChange={(e) => setFormData({...formData, linkedInUrl: e.target.value})} />
                            <input type="url" placeholder="GitHub URL" className="input" value={formData.githubUrl} onChange={(e) => setFormData({...formData, githubUrl: e.target.value})} />
                            <button type="submit" className="btn btn-primary mt-2 w-full py-3">
                                Save Portfolio
                            </button>
                        </div>
                    </form>
                </FadeUp>

                {/* Side Panel: Resume & Security */}
                <div className="space-y-8">
                    {/* Resume Upload */}
                    <FadeUp delay={0.2}>
                        <div className="glass-card p-8">
                            {sectionTitle('linear-gradient(135deg,#1F7A8C,#98623F)', 'Resume', 'upload')}
                            <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white/60 p-6 text-center transition-colors hover:border-indigo-300">
                                <input type="file" className="text-sm text-slate-500" onChange={(e) => setResume(e.target.files[0])} />
                            </div>
                            <button onClick={handleUpload} className="btn btn-success mt-4 w-full">
                                Upload Resume
                            </button>
                        </div>
                    </FadeUp>

                    {/* Password Change */}
                    <FadeUp delay={0.3}>
                        <form onSubmit={handlePasswordChange} className="glass-card p-8">
                            {sectionTitle('linear-gradient(135deg,#C41E3A,#A21730)', 'Change Password', 'lock')}
                            <div className="space-y-4">
                                <input type="password" placeholder="Current Password" className="input" value={passwords.current} onChange={(e) => setPasswords({...passwords, current: e.target.value})} />
                                <input type="password" placeholder="New Password" className="input" value={passwords.new} onChange={(e) => setPasswords({...passwords, new: e.target.value})} />
                                <button type="submit" className="btn btn-danger w-full py-3">
                                    Update Password
                                </button>
                            </div>
                        </form>
                    </FadeUp>
                </div>
            </div>
        </div>
    );
};

export default Profile;
