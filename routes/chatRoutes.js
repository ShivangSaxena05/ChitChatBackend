const express = require('express');
const { getChats, getChatMessages } = require('../controllers/chatController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Get all chats for the current user
router.get('/', protect, getChats);

// Get messages for a specific chat
router.get('/:chatId/messages', protect, getChatMessages);

module.exports = router;
