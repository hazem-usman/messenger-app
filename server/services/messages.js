import mongoose from 'mongoose';
import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';

export async function sendMessage(conversationId, senderId, content) {
  // 1. Validate the conversation ID.
  if (
    typeof conversationId !== 'string' ||
    !mongoose.isValidObjectId(conversationId)
  ) {
    return { ok: false, status: 400, error: 'Invalid conversation ID.' };
  }

  // 2. Verify that the sender belongs to the conversation.
  const conversation = await Conversation.findOne({
    _id: conversationId,
    members: senderId,
  });

  if (!conversation) {
    return { ok: false, status: 404, error: 'Conversation not found.' };
  }

  // 3. Validate the message content.
  if (typeof content !== 'string' || !content.trim()) {
    return {
      ok: false,
      status: 400,
      error: 'Message content cannot be empty.',
    };
  }

  const trimmedContent = content.trim();

  if (trimmedContent.length > 4000) {
    return {
      ok: false,
      status: 400,
      error: 'Messages cannot exceed 4000 characters.',
    };
  }

  // 4. Save the message to MongoDB.
  const message = await Message.create({
    conversation: conversation._id,
    sender: senderId,
    content: trimmedContent,
  });

  // 5. Update the conversation's activity timestamp.
  conversation.updatedAt = new Date();
  await conversation.save();

  // 6. Retrieve the saved message with the sender's username.
  const populatedMessage = await Message.findById(message._id).populate(
    'sender',
    'username'
  );

  if (!populatedMessage) {
    throw new Error('Saved message could not be retrieved.');
  }

  return {
    ok: true,
    message: populatedMessage,
  };
}