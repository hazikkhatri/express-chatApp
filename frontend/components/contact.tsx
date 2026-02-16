import { Contact } from "@/Types";
import { Avatar } from "./avatar";

interface ContactItemProps {
  contact: Contact;
  isActive: boolean;
  onClick: () => void;
}

export const ContactItem: React.FC<ContactItemProps> = ({ contact, isActive, onClick }) => {
  return (
    <div
      onClick={onClick}
      className={`p-4 flex items-center gap-3 hover:bg-gray-50 cursor-pointer transition-colors ${isActive ? 'bg-blue-50 border-l-4 border-blue-500' : ''
        }`}
    >
      <Avatar name={contact.name} size="md" />
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-1">
          <h3 className="font-semibold text-gray-800 truncate">{contact.name}</h3>
          <span className="text-xs text-gray-500">{contact.time}</span>
        </div>
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-600 truncate">{contact.lastMsg}</p>
          {contact.unread > 0 && (
            <span className="ml-2 bg-blue-500 text-white text-xs rounded-full px-2 py-0.5 min-w-[20px] text-center">
              {contact.unread}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};