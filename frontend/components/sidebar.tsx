'use client';

import React, { useState } from 'react';
import { Search, MoreVertical, Plus, X } from 'lucide-react';
import { Avatar } from './avatar';
import { Conversation, User } from '@/types';

interface SidebarProps {
    isOpen: boolean;
    conversations: Conversation[];
    activeConversationId: string | null;
    currentUserId: string;
    onConversationSelect: (conversation: Conversation) => void;
    onNewChat: (user: User) => void;
    users: User[];
}

export const Sidebar: React.FC<SidebarProps> = ({
    isOpen,
    conversations,
    activeConversationId,
    currentUserId,
    onConversationSelect,
    onNewChat,
    users,
}) => {
    const [search, setSearch] = useState('');
    const [showUsers, setShowUsers] = useState(false);

    const getOtherParticipant = (conv: Conversation) =>
        conv.participants.find(p => p._id !== currentUserId);

    const filtered = conversations.filter(conv => {
        const other = getOtherParticipant(conv);
        return other?.username.toLowerCase().includes(search.toLowerCase());
    });

    const formatTime = (dateStr?: string) => {
        if (!dateStr) return '';
        const d = new Date(dateStr);
        const now = new Date();
        if (d.toDateString() === now.toDateString()) {
            return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        }
        return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
    };

    return (
        <div className={`${isOpen ? 'w-80' : 'w-0'} bg-white border-r border-gray-200 flex flex-col transition-all duration-300 overflow-hidden`}>
            {/* Header */}
            <div className="p-4 border-b border-gray-200">
                <div className="flex items-center justify-between mb-4">
                    <h1 className="text-2xl font-semibold text-gray-800">Chats</h1>
                    <button
                        onClick={() => setShowUsers(v => !v)}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                        title="New chat"
                    >
                        {showUsers ? <X size={20} className="text-gray-600" /> : <Plus size={20} className="text-gray-600" />}
                    </button>
                </div>
                <div className="relative">
                    <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="Search conversations..."
                        className="w-full pl-10 pr-4 py-2 bg-gray-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>
            </div>

            {/* User list for new chat */}
            {showUsers && (
                <div className="border-b border-gray-200 max-h-48 overflow-y-auto bg-blue-50">
                    <p className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase">Start new chat</p>
                    {users.map(user => (
                        <div
                            key={user._id}
                            onClick={() => { onNewChat(user); setShowUsers(false); }}
                            className="px-4 py-2 flex items-center gap-3 hover:bg-blue-100 cursor-pointer"
                        >
                            <Avatar name={user.username} size="sm" online={user.online} />
                            <span className="text-sm font-medium text-gray-800">{user.username}</span>
                        </div>
                    ))}
                </div>
            )}

            {/* Conversation list */}
            <div className="flex-1 overflow-y-auto">
                {filtered.length === 0 && (
                    <p className="text-center text-gray-400 text-sm mt-8">No conversations yet.<br />Click + to start one.</p>
                )}
                {filtered.map(conv => {
                    const other = getOtherParticipant(conv);
                    if (!other) return null;
                    const isActive = conv._id === activeConversationId;
                    return (
                        <div
                            key={conv._id}
                            onClick={() => onConversationSelect(conv)}
                            className={`p-4 flex items-center gap-3 hover:bg-gray-50 cursor-pointer transition-colors ${isActive ? 'bg-blue-50 border-l-4 border-blue-500' : ''}`}
                        >
                            <Avatar name={other.username} size="md" online={other.online} />
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between mb-1">
                                    <h3 className="font-semibold text-gray-800 truncate">{other.username}</h3>
                                    <span className="text-xs text-gray-500 shrink-0 ml-2">{formatTime(conv.lastMessageTime)}</span>
                                </div>
                                <p className="text-sm text-gray-500 truncate">{conv.lastMessage || 'No messages yet'}</p>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};
