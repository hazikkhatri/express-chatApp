import express from 'express'
import { getMessages, markAsRead, sendMessage } from '../controllers/message.controller.js'
import { authMiddleware } from '../middlewares/auth.middleware.js'

const router = express.Router();

router.get('/:conversationId', authMiddleware, getMessages);
router.post('/', authMiddleware, sendMessage);
router.patch('/:messageId/read', authMiddleware, markAsRead);

export default router