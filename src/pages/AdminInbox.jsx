import React, { useEffect, useState } from 'react';
import { getAllMessagesForAdmin, getAllUsers } from '../services/api';
import { FadeUp } from '../components/ui/Motion';
import { Avatar, PageHeader, PageSpinner } from '../components/ui/Common';
import { timeAgo, displayNameOf } from '../components/ui/helpers';

const AdminInbox = () => {
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [userNames, setUserNames] = useState({}); // UI only: receiverId -> name

    useEffect(() => {
        fetchStatus();
        getAllUsers()
            .then((res) => {
                const map = {};
                (Array.isArray(res.data) ? res.data : []).forEach((u) => { map[u.id] = displayNameOf(u); });
                setUserNames(map);
            })
            .catch(() => { /* names are optional */ });
    }, []);

    const receiverName = (msg) => msg.receiverName || userNames[msg.receiverId] || `User #${msg.receiverId}`;
    const senderName = (msg) => msg.senderName || msg.sender || 'Admin';

    const fetchStatus = async () => {
        setLoading(true);
        try {
            const response = await getAllMessagesForAdmin();
            // Ensure response.data is an array before processing
            const data = Array.isArray(response.data) ? response.data : [];
            
            // Sort by timestamp descending (newest first)
            const sorted = [...data].sort((a, b) => 
                new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
            );
            setMessages(sorted);
        } catch (error) {
            console.error("Error fetching admin message reports:", error);
        } finally {
            setLoading(false);
        }
    };

    // Safe date formatter
    const formatDate = (timestamp) => {
        if (!timestamp) return "N/A";
        return new Date(timestamp).toLocaleString(undefined, { 
            year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
        });
    };

    const readCount = messages.filter(m => m.read).length;

    return (
        <div>
            <PageHeader
                eyebrow="Messaging"
                title="Message Delivery Status"
                subtitle="Track which broadcasts and direct messages were read."
                actions={messages.length > 0 && (
                    <>
                        <span className="pill pill-slate">{messages.length} total</span>
                        <span className="pill pill-green pill-dot">{readCount} read</span>
                        <span className="pill pill-red pill-dot">{messages.length - readCount} unread</span>
                    </>
                )}
            />
            
            {loading ? (
                <div className="glass-card" aria-live="polite">
                    <PageSpinner label="Loading delivery reports..." />
                </div>
            ) : messages.length === 0 ? (
                <div className="glass-card p-10 text-center font-medium text-slate-500">
                    No messages found in the system.
                </div>
            ) : (
                <>
                    {/* Mobile: card list */}
                    <div className="space-y-3 md:hidden">
                        {messages.map((msg, i) => (
                            <div key={msg.id} className="glass-card rise p-4" style={{ '--i': Math.min(i, 8) }}>
                                <div className="flex items-start gap-3">
                                    <Avatar name={receiverName(msg)} size={44} />
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-extrabold text-slate-900">
                                            {senderName(msg)} <span className="text-slate-400">→</span> {receiverName(msg)}
                                        </p>
                                        <p className="text-sm font-medium text-slate-400">ID {msg.receiverId} • {timeAgo(msg.timestamp) || formatDate(msg.timestamp)}</p>
                                    </div>
                                    {msg.read ? <span className="pill pill-green pill-dot">Read</span> : <span className="pill pill-red pill-dot">Unread</span>}
                                </div>
                                <p className="line-clamp-2m mt-3 text-[15px] font-medium text-slate-700">{msg.content}</p>
                            </div>
                        ))}
                    </div>

                    {/* Desktop / tablet: table */}
                    <FadeUp delay={0.1} className="glass-card overflow-hidden max-md:hidden">
                        <div className="overflow-x-auto">
                            <table className="tbl zebra text-left">
                                <thead>
                                    <tr>
                                        <th>Receiver ID</th>
                                        <th>Content</th>
                                        <th>Sent At</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {messages.map((msg, i) => (
                                        <tr key={msg.id} className="rise" style={{ '--i': Math.min(i, 12) }}>
                                            <td>
                                                <div className="flex items-center gap-3">
                                                    <Avatar name={receiverName(msg)} size={38} />
                                                    <div className="min-w-0">
                                                        <p className="truncate font-bold text-slate-900">{receiverName(msg)}</p>
                                                        <p className="text-xs font-semibold text-slate-400">ID {msg.receiverId}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="max-w-md">
                                                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">From {senderName(msg)}</p>
                                                <p className="line-clamp-2m font-medium text-slate-700">{msg.content}</p>
                                            </td>
                                            <td className="whitespace-nowrap text-sm font-medium text-slate-500">
                                                <span title={formatDate(msg.timestamp)}>{timeAgo(msg.timestamp) || formatDate(msg.timestamp)}</span>
                                            </td>
                                            <td>
                                                {msg.read ? (
                                                    <span className="pill pill-green pill-dot">Read</span>
                                                ) : (
                                                    <span className="pill pill-red pill-dot">Unread</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </FadeUp>
                </>
            )}
        </div>
    );
};

export default AdminInbox;
