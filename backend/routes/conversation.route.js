import express from 'express'
import { getConversation, createConversation, getUsers } from '../controllers/conversation.controllers.js'
import { authMiddleware } from '../middlewares/auth.middleware.js'

const router = express.Router();

router.get('/', authMiddleware, getConversation)
router.post('/', authMiddleware, createConversation)
router.get('/users', authMiddleware, getUsers)

export default router