export interface User {
    _id: string;
    username: string;
    email: string;
    avatar?: string;
    online: boolean;
    lastseen?: string;
}

export interface Message {
    _id: string;
    conversationId: string;
    senderId: User;
    text: string;
    read: boolean;
    createdAt: string;
}

export interface Conversation {
    _id: string;
    participants: User[];
    lastMessage?: string;
    lastMessageTime?: string;
}

export type AvatarSize = 'sm' | 'md' | 'lg';