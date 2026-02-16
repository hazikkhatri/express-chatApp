import { AvatarSize } from "@/types";

interface AvatarProps {
    name: string;
    size?: AvatarSize;
    online?: boolean;
}

export const Avatar: React.FC<AvatarProps> = ({ name, size = 'md', online }) => {
    const sizes: Record<AvatarSize, string> = {
        sm: 'w-10 h-10 text-sm',
        md: 'w-12 h-12 text-base',
        lg: 'w-16 h-16 text-xl'
    };

    const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

    return (
        <div className="relative inline-block">
            <div className={`${sizes[size]} rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-semibold`}>
                {initials}
            </div>
            {online !== undefined && (
                <span className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${online ? 'bg-green-400' : 'bg-gray-300'}`} />
            )}
        </div>
    );
};