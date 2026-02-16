import mongoose from "mongoose";

const userSchema = mongoose.Schema({
    username: { type: String, required: true, unique: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    avatar: { type: String },
    online: { type: Boolean, default: false },
    lastseen: { type: Date, default: Date.now }
}, { timestamps: true })

export const User = mongoose.model('User', userSchema)