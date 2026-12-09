import React, { useState, useEffect } from 'react';
import { getMyMessages, markMessageAsRead } from '../services/api';
import { PageHeader, Avatar, PageSpinner } from '../components/ui/Common';
import { timeAgo } from '../components/ui/helpers';
import { FadeUp, Tilt } from '../components/ui/Motion';
import { Icon } from '../components/ui/Icons';

const UserInbox = () => {
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchMessages();
    }, []);

    const fetchMessages = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await getMyMessages();
            // Verify structure: ensure response.data exists and is an array
            const data = response && Array.isArray(response.data) ? response.data : [];
            
            // Sort by timestamp
            const sorted = [...data].sort((a, b) => {
                return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
            });
            
            setMessages(sorted);
        } catch (error) {
            console.error("Error fetching messages:", error);
            setError("Failed to load messages. Please ensure you are logged in.");
        } finally {
            setLoading(false);
        }
    };

    const handleRead = async (id, isRead) => {
        if (isRead) return; 

        try {
            await markMessageAsRead(id);
            setMessages(prev => prev.map(msg => 
                msg.id === id ? { ...msg, read: true } : msg
            ));
            window.dispatchEvent(new CustomEvent('messageRead'));
        } catch (error) {
            console.error("Error marking as read:", error);
        }
    };

    const formatDate = (timestamp) => {
        if (!timestamp) return "";
        return new Date(timestamp).toLocaleString(undefined, { 
            year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
        });
    };

    const unread = messages.filter(m => !m.read).length;

    return (
        <div className="mx-auto max-w-4xl">
            <PageHeader
                eyebrow="Messages"
                title="My Inbox"
                subtitle="Updates and announcements from the portal team."
                actions={!loading && messages.length > 0 && (
                    <span className={`pill ${unread ? 'pill-indigo pill-dot' : 'pill-green'}`}>{unread ? `${unread} new` : 'All caught up'}</span>
                )}
            />
            
            {loading ? (
                <PageSpinner label="Loading your messages..." />
            ) : error ? (
                <div className="rounded-2xl border border-red-200 bg-red-50 p-4 font-medium text-red-600">{error}</div>
            ) : messages.length === 0 ? (
                <div className="glass-card p-10 text-center font-medium text-slate-500">
                    No messages at this time.
                </div>
            ) : (
                <div className="space-y-3">
                    {messages.map((msg, i) => (
                        <FadeUp key={msg.id} delay={Math.min(i, 10) * 0.05}>
                            <Tilt max={3} lift={3} radius={20}>
                                <div
                                    onClick={() => handleRead(msg.id, msg.read)}
                                    className={`flex cursor-pointer items-start gap-3 rounded-[20px] border p-4 transition-shadow duration-200 sm:items-center sm:gap-4 sm:p-5 ${
                                        msg.read
                                            ? 'border-slate-100 bg-white shadow-sm hover:shadow-md'
                                            : 'border-indigo-200 shadow-[0_16px_34px_-16px_rgba(31,122,140,.5)]'
                                    }`}
                                    style={msg.read ? undefined : { background: 'linear-gradient(135deg, rgba(31,122,140,.12), rgba(59,130,246,.14) 55%, rgba(152,98,63,.14))' }}
                                >
                                    <div className="relative">
                                        <Avatar name={msg.senderName || msg.sender || 'Admin'} size={48} />
                                        {!msg.read && <span className="badge-pulse absolute -right-0.5 -top-0.5 h-3.5 w-3.5 rounded-full border-2 border-white bg-blue-500" />}
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <div className="mb-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                            <span className="text-sm font-extrabold text-slate-800">{msg.senderName || msg.sender || 'Admin'}</span>
                                            <span className="text-slate-300" aria-hidden="true">→</span>
                                            <span className="text-sm font-semibold text-slate-500">{msg.receiverName || 'You'}</span>
                                            {!msg.read && (
                                                <span className="rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white" style={{ background: 'linear-gradient(135deg,#1F7A8C,#2A8A9C)' }}>New</span>
                                            )}
                                        </div>
                                        <p className={`line-clamp-2m text-[15px] ${msg.read ? 'font-medium text-slate-500' : 'font-bold text-slate-900'}`}>
                                            {msg.content}
                                        </p>
                                    </div>

                                    <div className="flex shrink-0 flex-col items-end gap-1.5 text-right">
                                        <span className="flex items-center gap-1 whitespace-nowrap text-xs font-semibold text-slate-400" title={formatDate(msg.timestamp)}>
                                            <Icon name="clock" size={12} />{timeAgo(msg.timestamp) || formatDate(msg.timestamp)}
                                        </span>
                                        {msg.read ? (
                                            <span className="flex items-center gap-1 text-xs font-bold text-emerald-500"><Icon name="check" size={13} strokeWidth={3} /> Read</span>
                                        ) : (
                                            <span className="hidden text-[10px] font-extrabold uppercase tracking-widest text-blue-600 sm:inline">Click to mark read</span>
                                        )}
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

export default UserInbox;
