'use client';

import { useEffect, useRef } from "react";
import { Message } from "@/types";
import { MessageBubble } from "./messageBubble";

interface MessagesAreaProps {
    messages: Message[];
    currentUserId: string;
}

export const MessagesArea: React.FC<MessagesAreaProps> = ({ messages, currentUserId }) => {
    const bottomRef = useRef<HTMLDivElement>(null);

    // Auto-scroll to latest message
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    return (
        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50">
            {messages.length === 0 && (
                <p className="text-center text-gray-400 text-sm mt-8">No messages yet. Say hello! 👋</p>
            )}
            {messages.map(msg => (
                <MessageBubble key={msg._id} message={msg} currentUserId={currentUserId} />
            ))}
            <div ref={bottomRef} />
        </div>
    );
};
