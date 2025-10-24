const Message = require('../models/Message');
const User = require('../models/User');

// @desc    Get all chats for the current user
// @route   GET /api/chats
// @access  Private
const getChats = async (req, res) => {
    try {
        const userId = req.user._id;

        // Find all unique users the current user has chatted with
        const sentMessages = await Message.find({ sender: userId }).distinct('receiver');
        const receivedMessages = await Message.find({ receiver: userId }).distinct('sender');

        // Combine and remove duplicates
        const chatUserIds = [...new Set([...sentMessages, ...receivedMessages])];

        // Get chat data for each user
        const chats = await Promise.all(
            chatUserIds.map(async (otherUserId) => {
                // Get the last message between these users
                const lastMessage = await Message.findOne({
                    $or: [
                        { sender: userId, receiver: otherUserId },
                        { sender: otherUserId, receiver: userId }
                    ]
                })
                .sort({ createdAt: -1 })
                .populate('sender', 'name username profilePicture')
                .populate('receiver', 'name username profilePicture');

                // Count unread messages from this user
                const unreadCount = await Message.countDocuments({
                    sender: otherUserId,
                    receiver: userId,
                    read: false
                });

                // Get user details
                const otherUser = await User.findById(otherUserId).select('name username profilePicture');

                return {
                    _id: otherUserId,
                    participants: [
                        {
                            _id: req.user._id,
                            username: req.user.username || req.user.name.toLowerCase().replace(/\s+/g, ''),
                            profilePicture: req.user.profilePicture
                        },
                        {
                            _id: otherUserId,
                            username: otherUser.username || otherUser.name.toLowerCase().replace(/\s+/g, ''),
                            profilePicture: otherUser.profilePicture
                        }
                    ],
                    lastMessage: lastMessage ? {
                        text: lastMessage.content,
                        createdAt: lastMessage.createdAt
                    } : null,
                    unreadCount
                };
            })
        );

        res.json({ chats });
    } catch (error) {
        res.status(500).json({ message: 'Server error: could not fetch chats', error: error.message });
    }
};

const getChatMessages = async (req, res) => {
    try {
        const { chatId } = req.params;
        const userId = req.user._id;

        // Find all messages between current user and the other user (chatId)
        const messages = await Message.find({
            $or: [
                { sender: userId, receiver: chatId },
                { sender: chatId, receiver: userId }
            ]
        })
        .populate('sender', 'name username profilePicture')
        .populate('receiver', 'name username profilePicture')
        .sort({ createdAt: 1 }); // Oldest first for chat flow

        res.json({ messages });
    } catch (error) {
        res.status(500).json({ message: 'Server error: could not fetch messages', error: error.message });
    }
};

module.exports = { getChats, getChatMessages };
