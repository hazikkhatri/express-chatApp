import { verifyToken } from "../utils/jwt.js";
import ApiError from '../utils/ApiError.js'

export const authMiddleware = async (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1]; // FIX: split() not split[]

    if (!token) return res.status(401).json({ error: "Not Authorized" });

    const decode = verifyToken(token);
    if (!decode) return res.status(401).json({ error: "Invalid token" });

    req.userId = decode.userId; // FIX: attach userId so controllers can use req.userId
    next();
}