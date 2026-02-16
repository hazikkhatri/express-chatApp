import { Server } from "socket.io";
import { verifyToken } from "../utils/jwt.js";
import { User } from '../models/user.model.js'
import { Conversation } from "../models/conversation.model.js";
import { Message } from "../models/message.model.js";

const userSockets = new Map();

export const initializeSocket = (server) => {
    const io = new Server(server, {
        cors: {
            origin: process.env.CLIENT_URL || 'http://localhost:3001',
            methods: ['GET', 'POST']
        }
    });

    io.use((socket, next) => {
        const token = socket.handshake.auth.token;
        const decoded = verifyToken(token);

        if (!decoded) {
            return next(new Error('Authentication error'));
        }

        socket.userId = decoded.userId;
        next();
    });

    io.on('connection', async (socket) => {
        console.log('User connected:', socket.userId);

        userSockets.set(socket.userId, socket.id);
        await User.findByIdAndUpdate(socket.userId, { online: true });

        io.emit('user:online', { userId: socket.userId });

        socket.on('conversation:join', (conversationId) => {
            socket.join(conversationId);
        });

        socket.on('conversation:leave', (conversationId) => {
            socket.leave(conversationId);
        });

        socket.on('message:send', async (data) => {
            try {
                const { conversationId, text } = data;

                const message = await Message.create({
                    conversationId,
                    senderId: socket.userId,
                    text
                });

                await Conversation.findByIdAndUpdate(conversationId, {
                    lastMessage: text,
                    lastMessageTime: new Date()
                });

                const populated = await message.populate('senderId', 'username avatar online');

                const conversation = await Conversation.findById(conversationId);

                // FIX: Only deliver to OTHER participants, not back to sender
                conversation.participants.forEach(participantId => {
                    if (participantId.toString() === socket.userId) return; // skip sender
                    const participantSocketId = userSockets.get(participantId.toString());
                    if (participantSocketId) {
                        io.to(participantSocketId).emit('message:receive', populated);
                    }
                });

                // Confirm to sender separately so they can add it to their own UI
                socket.emit('message:sent', populated);

            } catch (error) {
                socket.emit('error', { message: 'Failed to send message' });
            }
        });

        socket.on('typing:start', ({ conversationId }) => {
            socket.to(conversationId).emit('typing:show', { userId: socket.userId });
        });

        socket.on('typing:stop', ({ conversationId }) => {
            socket.to(conversationId).emit('typing:hide', { userId: socket.userId });
        });

        socket.on('disconnect', async () => {
            console.log('User disconnected:', socket.userId);
            userSockets.delete(socket.userId);
            await User.findByIdAndUpdate(socket.userId, {
                online: false,
                lastSeen: new Date()
            });
            io.emit('user:offline', { userId: socket.userId });
        });
    });

    return io;
};
