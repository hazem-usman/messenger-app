import { Router } from 'express';
import mongoose from 'mongoose';
import Conversation from '../models/Conversation.js';
import User from '../models/User.js';
import requireAuth from '../middleware/requireAuth.js';

const router = Router();

router.use(requireAuth);

// Get all conversations belonging to the logged-in user.
router.get('/', async (req, res) => {
  try {
    const conversations = await Conversation.find({
      members: req.auth.userId,
    })
      .populate('members', 'username')
      .sort({ updatedAt: -1, _id: -1 });

    return res.json({ conversations });
  } catch (error) {
    console.error('Failed to retrieve conversations:', error.message);
    return res.status(500).json({ error: 'Failed to retrieve conversations.' });
  }
});

// Create a private or group conversation.
router.post('/', async (req, res) => {
  try {
    const { type, name, memberIds } = req.body ?? {};

    if (!['direct', 'group'].includes(type)) {
      return res.status(400).json({
        error: 'Conversation type must be direct or group.',
      });
    }

    if (
      !Array.isArray(memberIds) ||
      memberIds.some(
        (id) => typeof id !== 'string' || !mongoose.isValidObjectId(id)
      )
    ) {
      return res.status(400).json({
        error: 'memberIds must be an array of valid user IDs.',
      });
    }

    const creatorId = req.auth.userId;
    const members = [
      ...new Set([...memberIds, creatorId].map((id) => id.toLowerCase())),
    ];

    if (type === 'direct' && members.length !== 2) {
      return res.status(400).json({
        error: 'A private conversation must have exactly two members.',
      });
    }

    if (type === 'group' && members.length < 3) {
      return res.status(400).json({
        error: 'A group conversation must have at least three members.',
      });
    }

    let conversationName = '';

    if (type === 'group') {
      if (typeof name !== 'string' || !name.trim() || name.trim().length > 80) {
        return res.status(400).json({
          error: 'A group conversation name is required and must be at most 80 characters.',
        });
      }

      conversationName = name.trim();
    }

    const existingUsers = await User.find({
      _id: { $in: members },
    }).select('_id');

    if (existingUsers.length !== members.length) {
      return res.status(400).json({
        error: 'One or more conversation members do not exist.',
      });
    }

    let directKey;

    if (type === 'direct') {
      directKey = [...members].sort().join(':');

      // Support existing conversations created before directKey was added.
      const existingConversation = await Conversation.findOne({
        type: 'direct',
        $or: [
          { directKey },
          { members: { $all: members, $size: 2 } },
        ],
      }).populate('members', 'username');

      if (existingConversation) {
        // Assign the key to older conversations when they are found.
        if (!existingConversation.directKey) {
          existingConversation.directKey = directKey;
          await existingConversation.save();
        }

        return res.status(200).json({
          conversation: existingConversation,
          existing: true,
        });
      }
    }

    try {
      const conversation = await Conversation.create({
        type,
        name: conversationName,
        members,
        createdBy: creatorId,
        ...(type === 'direct' ? { directKey } : {}),
      });

      const populatedConversation = await Conversation.findById(
        conversation._id
      ).populate('members', 'username');

      // Notify all members that their conversation list has changed.
      const io = req.app.get('io');

      for (const member of populatedConversation.members) {
        io.to(`user:${member._id.toString()}`).emit('conversation:updated');
      }

      return res.status(201).json({
        conversation: populatedConversation,
        existing: false,
      });
    } catch (error) {
      // Another request may have created this direct conversation first.
      if (type === 'direct' && error.code === 11000) {
        const existingConversation = await Conversation.findOne({
          type: 'direct',
          directKey,
        }).populate('members', 'username');

        if (existingConversation) {
          return res.status(200).json({
            conversation: existingConversation,
            existing: true,
          });
        }
      }

      throw error;
    }
  } catch (error) {
    console.error('Failed to create conversation:', error.message);
    return res.status(500).json({ error: 'Failed to create conversation.' });
  }
});

// Add a registered user to an existing group conversation.
router.post('/:conversationId/members', async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { userId } = req.body ?? {};

    // Validate the conversation ID.
    if (!mongoose.isValidObjectId(conversationId)) {
      return res.status(400).json({
        error: 'Invalid conversation ID.',
      });
    }

    // Validate the user ID.
    if (typeof userId !== 'string' || !mongoose.isValidObjectId(userId)) {
      return res.status(400).json({
        error: 'Invalid user ID.',
      });
    }

    // Verify that the conversation is a group
    // and the logged-in user is already a member.
    const conversation = await Conversation.findOne({
      _id: conversationId,
      type: 'group',
      members: req.auth.userId,
    });

    if (!conversation) {
      return res.status(404).json({
        error: 'Group not found or access denied.',
      });
    }

    // Verify that the user being added exists.
    const user = await User.findById(userId).select('_id username');

    if (!user) {
      return res.status(404).json({
        error: 'User not found.',
      });
    }

    // Prevent adding the same user twice.
    if (conversation.members.some((member) => member.equals(user._id))) {
      return res.status(409).json({
        error: 'User is already a group member.',
      });
    }

    // Add the user atomically, only if they are not already a member.
    const updatedConversation = await Conversation.findOneAndUpdate(
      {
        _id: conversationId,
        type: 'group',
        members: {
          $all: [req.auth.userId],
          $ne: user._id,
        },
      },
      {
        $addToSet: { members: user._id },
      },
      {
        new: true,
      }
    ).populate('members', 'username');

    if (!updatedConversation) {
      return res.status(409).json({
        error: 'Group membership changed. Please try again.',
      });
    }

    // Notify all members, including the newly added user.
    const io = req.app.get('io');

    for (const member of updatedConversation.members) {
      io.to(`user:${member._id.toString()}`).emit('conversation:updated');
    }

    return res.json({
      conversation: updatedConversation,
    });
  } catch (error) {
    console.error('Failed to add group member:', error.message);

    return res.status(500).json({
      error: 'Failed to add group member.',
    });
  }
});

export default router;
