'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Sidebar } from './sidebar';
import { ChatHeader } from './chatHeader';
import { MessagesArea } from './messageArea';
import { MessageInput } from './messageInput';
import { SocketProvider, useSocket } from '@/context/SocketContext';
import { useConversations } from '@/hooks/useConversations';
import { conversationAPI, messageAPI } from '@/lib/api';
import { Conversation, Message, User } from '@/types';
import { LogOut } from 'lucide-react';

interface ChatAppProps {
    onLogout: () => void;
}

function ChatContent({ onLogout }: ChatAppProps) {
    const { socket } = useSocket();
    const [currentUser] = useState<User>(() => {
        const stored = localStorage.getItem('user');
        return stored ? JSON.parse(stored) : null;
    });

    const { conversations, setConversations, loading } = useConversations();
    const [users, setUsers] = useState<User[]>([]);
    const [activeConversation, setActiveConversation] = useState<Conversation | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [messageText, setMessageText] = useState('');
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [isTyping, setIsTyping] = useState(false);
    const [typingTimeout, setTypingTimeout] = useState<NodeJS.Timeout | null>(null);
    const [messagesLoading, setMessagesLoading] = useState(false);

    // Load all users for new chat
    useEffect(() => {
        conversationAPI.getUsers().then(setUsers).catch(console.error);
    }, []);

    // Load messages when a conversation is selected
    useEffect(() => {
        if (!activeConversation) return;
        setMessagesLoading(true);
        messageAPI.getMessages(activeConversation._id)
            .then(setMessages)
            .catch(console.error)
            .finally(() => setMessagesLoading(false));

        // Join socket room for this conversation
        socket?.emit('conversation:join', activeConversation._id);
        return () => {
            socket?.emit('conversation:leave', activeConversation._id);
        };
    }, [activeConversation?._id, socket]);

    // Listen for incoming socket messages
    useEffect(() => {
        if (!socket) return;

        const handleReceive = (message: Message) => {
            // This fires on the RECIPIENT's client only (server skips the sender)
            if (message.conversationId === activeConversation?._id) {
                setMessages(prev => [...prev, message]);
            }
            setConversations(prev =>
                prev.map(c =>
                    c._id === message.conversationId
                        ? { ...c, lastMessage: message.text, lastMessageTime: message.createdAt }
                        : c
                )
            );
        };

        const handleSent = (message: Message) => {
            // This fires on the SENDER's client after the server saves & confirms the message
            if (message.conversationId === activeConversation?._id) {
                setMessages(prev => [...prev, message]);
            }
            setConversations(prev =>
                prev.map(c =>
                    c._id === message.conversationId
                        ? { ...c, lastMessage: message.text, lastMessageTime: message.createdAt }
                        : c
                )
            );
        };

        const handleTypingShow = () => setIsTyping(true);
        const handleTypingHide = () => setIsTyping(false);

        const handleUserOnline = ({ userId }: { userId: string }) => {
            setConversations(prev =>
                prev.map(c => ({
                    ...c,
                    participants: c.participants.map(p =>
                        p._id === userId ? { ...p, online: true } : p
                    ),
                }))
            );
        };

        const handleUserOffline = ({ userId }: { userId: string }) => {
            setConversations(prev =>
                prev.map(c => ({
                    ...c,
                    participants: c.participants.map(p =>
                        p._id === userId ? { ...p, online: false } : p
                    ),
                }))
            );
        };

        socket.on('message:receive', handleReceive);
        socket.on('message:sent', handleSent);
        socket.on('typing:show', handleTypingShow);
        socket.on('typing:hide', handleTypingHide);
        socket.on('user:online', handleUserOnline);
        socket.on('user:offline', handleUserOffline);

        return () => {
            socket.off('message:receive', handleReceive);
            socket.off('message:sent', handleSent);
            socket.off('typing:show', handleTypingShow);
            socket.off('typing:hide', handleTypingHide);
            socket.off('user:online', handleUserOnline);
            socket.off('user:offline', handleUserOffline);
        };
    }, [socket, activeConversation?._id]);

    const handleSend = async () => {
        if (!messageText.trim() || !activeConversation) return;
        const text = messageText.trim();
        setMessageText('');

        // Stop typing indicator
        socket?.emit('typing:stop', { conversationId: activeConversation._id });

        if (socket?.connected) {
            // Emit via socket — server will reply with 'message:sent' back to us
            // and 'message:receive' to the other participant
            socket.emit('message:send', {
                conversationId: activeConversation._id,
                text,
            });
        } else {
            // Fallback to REST API when socket is not connected
            try {
                const msg = await messageAPI.sendMessage(activeConversation._id, text);
                setMessages(prev => [...prev, msg]);
                setConversations(prev =>
                    prev.map(c =>
                        c._id === activeConversation._id
                            ? { ...c, lastMessage: text, lastMessageTime: new Date().toISOString() }
                            : c
                    )
                );
            } catch (e) {
                console.error('Failed to send message', e);
            }
        }
    };

    const handleTyping = (value: string) => {
        setMessageText(value);
        if (!activeConversation || !socket) return;

        socket.emit('typing:start', { conversationId: activeConversation._id });
        if (typingTimeout) clearTimeout(typingTimeout);
        const t = setTimeout(() => {
            socket.emit('typing:stop', { conversationId: activeConversation._id });
        }, 1500);
        setTypingTimeout(t);
    };

    const handleNewChat = async (user: User) => {
        try {
            const conv = await conversationAPI.createConversation(user._id);
            // Add to list if not already there
            setConversations(prev =>
                prev.find(c => c._id === conv._id) ? prev : [conv, ...prev]
            );
            setActiveConversation(conv);
        } catch (e) {
            console.error('Failed to create conversation', e);
        }
    };

    const otherParticipant = activeConversation?.participants.find(
        p => p._id !== currentUser?._id
    );

    return (
        <div className="flex h-screen bg-gray-100 overflow-hidden">
            <Sidebar
                isOpen={sidebarOpen}
                conversations={conversations}
                activeConversationId={activeConversation?._id ?? null}
                currentUserId={currentUser?._id ?? ''}
                onConversationSelect={setActiveConversation}
                onNewChat={handleNewChat}
                users={users}
            />

            {/* Main chat area */}
            <div className="flex-1 flex flex-col min-w-0">
                {activeConversation && otherParticipant ? (
                    <>
                        <ChatHeader
                            contact={otherParticipant}
                            isTyping={isTyping}
                            onToggleSidebar={() => setSidebarOpen(v => !v)}
                        />
                        {messagesLoading ? (
                            <div className="flex-1 flex items-center justify-center bg-gray-50">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" />
                            </div>
                        ) : (
                            <MessagesArea messages={messages} currentUserId={currentUser?._id ?? ''} />
                        )}
                        <MessageInput
                            value={messageText}
                            onChange={handleTyping}
                            onSend={handleSend}
                        />
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-gray-400 bg-gray-50">
                        <button
                            onClick={() => setSidebarOpen(true)}
                            className="mb-4 p-2 hover:bg-gray-200 rounded-full"
                        >
                            ☰
                        </button>
                        <p className="text-lg font-medium">Select a conversation to start chatting</p>
                        <p className="text-sm mt-1">Or click + to start a new one</p>
                    </div>
                )}
            </div>

            {/* Logout button */}
            <button
                onClick={onLogout}
                className="fixed bottom-4 right-4 p-3 bg-white rounded-full shadow-lg hover:bg-red-50 hover:text-red-500 transition-colors text-gray-500"
                title="Logout"
            >
                <LogOut size={20} />
            </button>
        </div>
    );
}

export default function ChatApp({ onLogout }: ChatAppProps) {
    return (
        <SocketProvider>
            <ChatContent onLogout={onLogout} />
        </SocketProvider>
    );
}
