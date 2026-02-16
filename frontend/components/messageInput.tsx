import { Send } from "lucide-react";

interface MessageInputProps {
    value: string;
    onChange: (value: string) => void;
    onSend: () => void;
}

export const MessageInput: React.FC<MessageInputProps> = ({ value, onChange, onSend }) => {
    const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            onSend();
        }
    };

    return (
        <div className="bg-white border-t border-gray-200 p-4">
            <div className="flex items-center gap-3">
                <input
                    type="text"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Type a message..."
                    className="flex-1 px-4 py-3 bg-gray-100 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                    onClick={onSend}
                    className="p-3 bg-blue-500 hover:bg-blue-600 rounded-full transition-colors"
                >
                    <Send size={20} className="text-white" />
                </button>
            </div>
        </div>
    );
};
