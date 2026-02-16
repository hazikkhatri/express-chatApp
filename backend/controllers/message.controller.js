import { Message } from "../models/message.model.js";
import { Conversation } from "../models/conversation.model.js";

export const getMessages = async (req, res) => {
    try {
        const { conversationId } = req.params
        const messages = await Message.find({ conversationId }).populate('senderId', 'username avatar').sort({ createdAt: 1 })
        res.json(messages)
    } catch (error) {
        res.status(500).json({ error: "failed to fetch messages" })
    }
}

export const sendMessage = async (req, res) => {
    try {
        const { conversationId, text } = req.body

        const message = await Message.create({
            conversationId,
            senderId: req.userId,
            text
        })

        await Conversation.findByIdAndUpdate(conversationId, {
            lastMessage: text,
            lastMessageTime: new Date()
        })

        const populated = await message.populate('senderId', 'username avatar')
        res.status(201).json(populated);

    } catch (error) {
        res.status(500).json({ error: "Failed to send message" })
    }
}

export const markAsRead = async (req, res) => {
    try {
        const { messageId } = req.params;
        await Message.findByIdAndUpdate(messageId, { read: true })
        res.json({ success: true })
    } catch (error) {
        res.status(500).json({ error: "failed to mark as read" });
    }
}