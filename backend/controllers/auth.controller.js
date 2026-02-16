import bcrypt from "bcryptjs";
import { User } from '../models/user.model.js'
import { generateToken } from "../utils/jwt.js";
import ApiError from '../utils/ApiError.js'

export const register = async (req, res) => {
    try {
        const { username, email, password } = req.body

        const existingUser = await User.findOne({ $or: [{ email }, { username }] })
        if (existingUser) throw new ApiError(400, 'User already exists')

        const hashedPassword = await bcrypt.hash(password, 10)
        const user = await User.create({ username, email, password: hashedPassword })

        const token = generateToken(user._id.toString());

        res.status(201).json({
            token,
            user: { id: user._id, username: user.username, email: user.email }
        });
    } catch (error) {
        return res.status(500).json({ error: "Registration failed" })
    }
}

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email })
        if (!user) throw new ApiError(400, 'Invalid Credentials')

        const isValidPassword = await bcrypt.compare(password, user.password);
        if (!isValidPassword) throw new ApiError(400, 'Invalid Credentials')

        const token = generateToken(user._id.toString())
        res.status(200).json({
            token,
            user: { id: user._id, username: user.username, email: user.email }
        })

    } catch (error) {
        res.status(500).json({ error: 'Login failed' });
    }
}

export const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.userId).select('-password');
        res.json(user);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch user' });
    }
};