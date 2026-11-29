import React, { useState, useEffect } from 'react';
import { ModalShell } from './ui/Motion';
import { Avatar } from './ui/Common';
import { Icon } from './ui/Icons';

/**
 * UserSelectionModal component
 * Handles selection of multiple users for job assignment.
 */
const UserSelectionModal = ({ isOpen, onClose, users, onConfirm, initialSelectedIds = [] }) => {
    const [selectedIds, setSelectedIds] = useState(initialSelectedIds);
    const [searchTerm, setSearchTerm] = useState('');

    // Updated useEffect: Using JSON.stringify ensures the effect only runs 
    // when the CONTENT of the initialSelectedIds array actually changes,
    // preventing infinite loops caused by new object references.
    useEffect(() => {
        if (isOpen) {
            setSelectedIds(initialSelectedIds);
        }
    }, [isOpen, JSON.stringify(initialSelectedIds)]); 

    const toggleUser = (id) => {
        setSelectedIds(prev => 
            prev.includes(id) ? prev.filter(uid => uid !== id) : [...prev, id]
        );
    };

    // Filter logic for search bar
    const filteredUsers = (users || []).filter(user => 
        (user.username && user.username.toLowerCase().includes(searchTerm.toLowerCase())) || 
        (user.email && user.email.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    // ModalShell renders nothing while closed (same as returning null)
    return (
        <ModalShell open={isOpen} onClose={onClose}>
            <div className="overflow-hidden rounded-3xl bg-white shadow-2xl max-sm:flex max-sm:flex-col">
                {/* Header */}
                <div className="relative overflow-hidden p-6 text-white" style={{ background: 'linear-gradient(135deg,#4F46E5,#7C3AED)' }}>
                    <div aria-hidden="true" className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-white/15 blur-2xl" />
                    <h2 className="relative pr-12 text-xl font-extrabold tracking-tight">Select Users to Assign</h2>
                    <p className="relative text-sm font-medium text-indigo-100">Pick users from the list to assign this job</p>
                </div>

                {/* Search Bar */}
                <div className="bg-slate-50 px-6 py-4">
                    <div className="input-wrap">
                        <Icon name="search" className="lead" />
                        <input 
                            type="text" 
                            placeholder="Search by name or email..." 
                            className="input input-icon"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                {/* User List */}
                <div className="max-h-72 space-y-1 overflow-y-auto px-3 py-3 max-sm:max-h-none max-sm:flex-1">
                    {filteredUsers.length > 0 ? (
                        filteredUsers.map(user => (
                            <div 
                                key={user.id} 
                                onClick={() => toggleUser(user.id)}
                                className={`flex min-h-[56px] cursor-pointer items-center gap-4 rounded-2xl p-3 transition-all duration-200 ${
                                    selectedIds.includes(user.id) ? 'bg-indigo-50 ring-1 ring-indigo-200' : 'hover:bg-slate-50'
                                }`}
                            >
                                <input 
                                    type="checkbox" 
                                    checked={selectedIds.includes(user.id)} 
                                    readOnly
                                    className="h-6 w-6 cursor-pointer rounded accent-indigo-600"
                                />
                                <Avatar name={user.username || user.email} size={36} />
                                <div className="flex min-w-0 flex-col">
                                    <span className="truncate font-bold text-slate-800">{user.username}</span>
                                    <span className="truncate text-xs text-slate-500">{user.email}</span>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="p-8 text-center text-slate-400">
                            <p>No users found matching "{searchTerm}"</p>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="actions-m flex flex-col-reverse gap-3 border-t border-slate-100 p-5 sm:flex-row sm:justify-end">
                    <button type="button" onClick={onClose} className="btn btn-ghost">
                        Cancel
                    </button>
                    <button type="button" onClick={() => { onConfirm(selectedIds); onClose(); }} className="btn btn-primary">
                        Confirm Selection ({selectedIds.length})
                    </button>
                </div>
            </div>
        </ModalShell>
    );
};

export default UserSelectionModal;
