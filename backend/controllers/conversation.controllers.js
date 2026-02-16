import { Conversation } from "../models/conversation.model.js";
import { User } from "../models/user.model.js";
import { Message } from '../models/message.model.js'

export const getConversation = async (req, res) => {
    try {
        const conversations = await Conversation.find({
            participants: req.userId
        }).populate('participants', 'username email avatar online').sort({ lastMessageTime: -1 })
        res.json(conversations);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch conversations' });
    }
}

export const createConversation = async (req, res) => {
    try {
        const { participantId } = req.body

        const existing = await Conversation.findOne({
            participants: { $all: [req.userId, participantId] }
        });

        if (existing) {
            return res.json(existing)
        }

        const conversation = await Conversation.create({
            participants: [req.userId, participantId]
        });

        const populated = await conversation.populate('participants', 'username email avatar online');
        res.status(201).json(populated);

    } catch (error) {
        res.status(500).json({ error: "failed to create conversation" })
    }
}

export const getUsers = async (req, res) => {
    try {
        const users = await User.find({ _id: { $ne: req.userId } }).select('-password')
        res.json(users)
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch users' });
    }
}