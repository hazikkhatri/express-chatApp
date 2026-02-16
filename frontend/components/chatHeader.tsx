'use client';

import { Menu, MoreVertical, Phone, Video } from 'lucide-react';
import { User } from "@/types";
import { Avatar } from './avatar';

interface ChatHeaderProps {
    contact: User;
    isTyping: boolean;
    onToggleSidebar: () => void;
}

export const ChatHeader: React.FC<ChatHeaderProps> = ({ contact, isTyping, onToggleSidebar }) => {
    return (
        <div className="bg-white border-b border-gray-200 p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
                <button
                    onClick={onToggleSidebar}
                    className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                    <Menu size={20} className="text-gray-600" />
                </button>
                <Avatar name={contact.username} size="sm" online={contact.online} />
                <div>
                    <h2 className="font-semibold text-gray-800">{contact.username}</h2>
                    {isTyping ? (
                        <p className="text-xs text-blue-500 animate-pulse">typing...</p>
                    ) : (
                        <p className={`text-xs ${contact.online ? 'text-green-500' : 'text-gray-400'}`}>
                            {contact.online ? 'Online' : 'Offline'}
                        </p>
                    )}
                </div>
            </div>
            <div className="flex items-center gap-2">
                <button className="p-2 hover:bg-gray-100 rounded-full transition-colors" title="Call (coming soon)">
                    <Phone size={20} className="text-gray-400" />
                </button>
                <button className="p-2 hover:bg-gray-100 rounded-full transition-colors" title="Video (coming soon)">
                    <Video size={20} className="text-gray-400" />
                </button>
                <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                    <MoreVertical size={20} className="text-gray-600" />
                </button>
            </div>
        </div>
    );
};
