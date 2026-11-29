import React, { useEffect, useState } from 'react';
import { getAllUsers, deleteUser, sendBroadcast, sendMessage } from '../services/api'; 
import { useNavigate } from 'react-router-dom';
import { FadeUp, AnimatedCounter, ModalShell } from '../components/ui/Motion';
import { Avatar, PageHeader, PageSpinner } from '../components/ui/Common';
import { displayNameOf } from '../components/ui/helpers';
import { Icon } from '../components/ui/Icons';

const ManageUsers = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true); // UI only: spinner while the list loads
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedUserIds, setSelectedUserIds] = useState([]);
    
    const [isMessageModalOpen, setIsMessageModalOpen] = useState(false);
    const [messageContent, setMessageContent] = useState('');
    const [targetUser, setTargetUser] = useState(null);
    
    const navigate = useNavigate();

    useEffect(() => { fetchUsers(); }, []);

    const fetchUsers = async () => {
        try {
            const response = await getAllUsers();
            setUsers(Array.isArray(response.data) ? response.data : []);
        } catch (error) { console.error("Error loading users", error); }
        finally { setLoading(false); }
    };

    const handleDelete = async (userId) => {
        if (!window.confirm("Are you sure you want to delete this user?")) return;
        try {
            await deleteUser(userId);
            fetchUsers();
        } catch (err) { alert("Failed to delete user."); }
    };

    const toggleUserSelection = (userId) => {
        setSelectedUserIds(prev => 
            prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]
        );
    };

    const handleSendAction = async () => {
        try {
            if (targetUser) {
                await sendMessage({ receiverId: targetUser.id, content: messageContent });
            } else {
                await sendBroadcast({ userIds: selectedUserIds, content: messageContent });
                setSelectedUserIds([]);
            }
            setIsMessageModalOpen(false);
            setMessageContent('');
            setTargetUser(null);
            alert("Message sent!");
        } catch (err) { alert("Action failed."); }
    };

    const filteredUsers = users.filter(user => 
        (user.username?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
        (user.email?.toLowerCase() || "").includes(searchTerm.toLowerCase())
    );

    const roleOf = (user) => String(user.role || 'USER').replace('ROLE_', '').toUpperCase();

    return (
        <div>
            {/* Header Area */}
            <PageHeader
                eyebrow="Administration"
                title="User Registry"
                subtitle="Manage your portal's user base and communication."
                actions={
                    <div className="glass-card flex items-center gap-4 px-6 py-3">
                        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-indigo-50 text-indigo-600"><Icon name="users" size={20} /></span>
                        <div>
                            <span className="eyebrow">Total Users</span>
                            <p className="text-3xl font-extrabold leading-none tracking-tight text-indigo-600"><AnimatedCounter value={users.length} /></p>
                        </div>
                    </div>
                }
            />
            
            {/* Toolbar */}
            <FadeUp delay={0.1} className="glass-card mb-6 flex items-center gap-4 p-2.5">
                <div className="input-wrap flex-grow">
                    <Icon name="search" className="lead" />
                    <input 
                        type="text" 
                        placeholder="Filter users by name or email..." 
                        className="w-full rounded-xl bg-transparent py-3 pl-12 pr-3 font-medium text-slate-700 outline-none placeholder:text-slate-400" 
                        onChange={(e) => setSearchTerm(e.target.value)} 
                    />
                </div>
                {selectedUserIds.length > 0 && (
                    <button onClick={() => { setTargetUser(null); setIsMessageModalOpen(true); }} className="btn btn-primary max-sm:hidden">
                        <Icon name="send" size={16} /> Broadcast ({selectedUserIds.length})
                    </button>
                )}
            </FadeUp>

            {selectedUserIds.length > 0 && (
                <button onClick={() => { setTargetUser(null); setIsMessageModalOpen(true); }} className="btn btn-primary mb-6 w-full sm:hidden">
                    <Icon name="send" size={16} /> Broadcast ({selectedUserIds.length})
                </button>
            )}

            {loading && <PageSpinner label="Loading users..." />}

            {/* Mobile: one card per user */}
            {!loading && (
                <div className="space-y-4 md:hidden">
                    {filteredUsers.map((user, i) => (
                        <div key={user.id} className="glass-card rise p-4" style={{ '--i': Math.min(i, 8) }}>
                            <div className="flex items-start gap-3">
                                <input type="checkbox" aria-label={`Select ${displayNameOf(user)}`} className="mt-3 h-6 w-6 shrink-0 cursor-pointer rounded accent-indigo-600" onChange={() => toggleUserSelection(user.id)} />
                                <Avatar name={displayNameOf(user)} size={48} />
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-base font-extrabold text-slate-900">{displayNameOf(user)}</p>
                                    <p className="truncate text-sm font-medium text-slate-500">{user.email}</p>
                                    <span className={`pill mt-2 ${roleOf(user) === 'ADMIN' ? 'pill-indigo' : 'pill-cyan'}`}>{roleOf(user)}</span>
                                </div>
                            </div>
                            <div className="mt-4 flex flex-col gap-2.5">
                                <button onClick={() => navigate(`/admin/user-profile/${user.id}`)} className="btn btn-secondary w-full"><Icon name="eye" size={16} /> View Profile</button>
                                <button onClick={() => { setTargetUser(user); setIsMessageModalOpen(true); }} className="btn btn-soft w-full"><Icon name="mail" size={16} /> Message</button>
                                <button onClick={() => handleDelete(user.id)} className="btn btn-danger-soft w-full"><Icon name="trash" size={16} /> Delete</button>
                            </div>
                        </div>
                    ))}
                    {filteredUsers.length === 0 && (
                        <div className="glass-card p-8 text-center text-sm font-medium text-slate-400">No users match your filter.</div>
                    )}
                </div>
            )}

            {/* Desktop / tablet: table */}
            <FadeUp delay={0.2} className={`glass-card overflow-hidden max-md:hidden ${loading ? 'hidden' : ''}`}>
                <div className="overflow-x-auto">
                    <table className="tbl">
                        <thead>
                            <tr>
                                <th>Select</th>
                                <th>User Details</th>
                                <th className="text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredUsers.map((user, i) => (
                                <tr key={user.id} className="rise group" style={{ '--i': Math.min(i, 12) }}>
                                    <td><input type="checkbox" className="h-5 w-5 cursor-pointer rounded accent-indigo-600" onChange={() => toggleUserSelection(user.id)} /></td>
                                    <td>
                                        <div className="flex items-center gap-4">
                                            <Avatar name={displayNameOf(user)} size={46} />
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <p className="font-bold text-slate-900">{displayNameOf(user)}</p>
                                                    <span className={`pill ${roleOf(user) === 'ADMIN' ? 'pill-indigo' : 'pill-cyan'}`}>{roleOf(user)}</span>
                                                </div>
                                                <p className="text-sm text-slate-500">{user.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <div className="flex flex-wrap justify-center gap-2.5">
                                            <button onClick={() => navigate(`/admin/user-profile/${user.id}`)} className="btn btn-secondary btn-sm"><Icon name="eye" size={14} /> View Profile</button>
                                            <button onClick={() => { setTargetUser(user); setIsMessageModalOpen(true); }} className="btn btn-soft btn-sm"><Icon name="mail" size={14} /> Message</button>
                                            <button onClick={() => handleDelete(user.id)} className="btn btn-danger-soft btn-sm"><Icon name="trash" size={14} /> Delete</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filteredUsers.length === 0 && (
                                <tr><td colSpan={3} className="py-14 text-center text-sm font-medium text-slate-400">No users match your filter.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </FadeUp>

            {/* Modal */}
            <ModalShell open={isMessageModalOpen} onClose={() => setIsMessageModalOpen(false)}>
                <div className="rounded-3xl border border-white bg-white p-6 pt-8 shadow-2xl sm:p-8">
                    <div className="mb-6 flex items-center gap-3">
                        <span className="grid h-11 w-11 place-items-center rounded-2xl text-white" style={{ background: 'linear-gradient(135deg,#4F46E5,#7C3AED)' }}>
                            <Icon name={targetUser ? 'mail' : 'send'} size={20} />
                        </span>
                        <h2 className="text-2xl font-extrabold tracking-tight">{targetUser ? "Direct Message" : "New Broadcast"}</h2>
                    </div>
                    <textarea className="input mb-6 flex-1 sm:flex-none" rows="5" value={messageContent} onChange={(e) => setMessageContent(e.target.value)} placeholder="What would you like to send?" />
                    <div className="actions-m flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                        <button onClick={() => setIsMessageModalOpen(false)} className="btn btn-ghost">Cancel</button>
                        <button onClick={handleSendAction} className="btn btn-primary px-7">Send Message</button>
                    </div>
                </div>
            </ModalShell>
        </div>
    );
};

export default ManageUsers;
