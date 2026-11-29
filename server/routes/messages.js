import { Router } from 'express';
import mongoose from 'mongoose';
import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';
import requireAuth from '../middleware/requireAuth.js';
import { sendMessage } from '../services/messages.js';

const router = Router();

router.use(requireAuth);

const PAGE_SIZE = 100;

// Retrieve message history for a conversation.
router.get('/:conversationId', async (req, res) => {
  try {
    const { conversationId } = req.params;

    if (!mongoose.isValidObjectId(conversationId)) {
      return res.status(400).json({
        error: 'Invalid conversation ID.',
      });
    }

    // Verify membership before retrieving any messages.
    const conversation = await Conversation.findOne({
      _id: conversationId,
      members: req.auth.userId,
    });

    if (!conversation) {
      return res.status(404).json({
        error: 'Conversation not found.',
      });
    }

    const before = req.query.before;
    const query = {
      conversation: conversation._id,
    };

    // Use an existing message as the pagination cursor.
    if (before !== undefined) {
      if (
        typeof before !== 'string' ||
        !/^[0-9a-f]{24}$/i.test(before)
      ) {
        return res.status(400).json({
          error: 'Invalid message cursor.',
        });
      }

      const anchor = await Message.findOne({
        _id: before,
        conversation: conversation._id,
      })
        .select('createdAt')
        .lean();

      if (!anchor) {
        return res.status(400).json({
          error: 'Invalid message cursor.',
        });
      }

      query.$or = [
        { createdAt: { $lt: anchor.createdAt } },
        {
          createdAt: anchor.createdAt,
          _id: { $lt: anchor._id },
        },
      ];
    }

    // Fetch newest messages first, plus one extra to detect older history.
    const documents = await Message.find(query)
      .populate('sender', 'username')
      .sort({ createdAt: -1, _id: -1 })
      .limit(PAGE_SIZE + 1);

    const page = documents.slice(0, PAGE_SIZE);

    const nextBefore =
      documents.length > PAGE_SIZE
        ? page[page.length - 1]._id.toString()
        : null;

    // Return messages oldest-to-newest for the chat interface.
    return res.json({
      messages: page.reverse(),
      nextBefore,
    });
  } catch (error) {
    console.error('Failed to retrieve messages:', error.message);

    return res.status(500).json({
      error: 'Failed to retrieve messages.',
    });
  }
});

// Send and save a message.
router.post('/:conversationId', async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { content } = req.body ?? {};

    // Use the shared service to authorize, validate, and save.
    const result = await sendMessage(
      conversationId,
      req.auth.userId,
      content
    );

    // Return validation or authorization errors.
    if (!result.ok) {
      return res.status(result.status).json({
        error: result.error,
      });
    }

    // Notify connected members only after the message is saved.
    const io = req.app.get('io');

    if (io) {
      io.to(conversationId).emit('message:new', result.message);
    }

    return res.status(201).json({
      message: result.message,
    });
  } catch (error) {
    console.error('Failed to send message:', error.message);

    return res.status(500).json({
      error: 'Failed to send message.',
    });
  }
});

export default router;
