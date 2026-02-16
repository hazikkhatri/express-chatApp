import { Message } from "@/types";

interface MessageBubbleProps {
    message: Message;
    currentUserId: string;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message, currentUserId }) => {
    const isMe = message.senderId._id === currentUserId;

    const formatTime = (dateStr: string) => {
        return new Date(dateStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    return (
        <div className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-xs lg:max-w-md`}>
                <div
                    className={`px-4 py-2 rounded-2xl ${isMe
                        ? 'bg-blue-500 text-white rounded-br-sm'
                        : 'bg-white text-gray-800 rounded-bl-sm shadow-sm'
                    }`}
                >
                    <p className="text-sm">{message.text}</p>
                </div>
                <p className={`text-xs text-gray-400 mt-1 ${isMe ? 'text-right' : 'text-left'}`}>
                    {formatTime(message.createdAt)}
                </p>
            </div>
        </div>
    );
};
