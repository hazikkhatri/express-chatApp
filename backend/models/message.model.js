import mongoose from "mongoose";

const messageSchema = mongoose.Schema({
    conversationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Conversation', required: true },
    senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    text: { type: String, required: true },
    read: { type: Boolean, default: false }
}, { timestamps: true }); // FIX: add timestamps so createdAt is available

export const Message = mongoose.model('Message', messageSchema);
