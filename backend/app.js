import express from 'express'
import cors from 'cors';
import authRoutes from "./routes/auth.routes.js"
import conversationRoutes from './routes/conversation.route.js';
import messageRoutes from './routes/message.routes.js';
import 'dotenv/config';

const app = express()

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes)
app.use('/api/conversations', conversationRoutes)
app.use('/api/messages', messageRoutes)

app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
});

export default app  