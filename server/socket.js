import { Server } from 'socket.io';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import { verifyAccessToken } from './auth/token.js';
import { sendMessage } from './services/messages.js';
import User from './models/User.js';
import Conversation from './models/Conversation.js';

export function setupSocket(server) {
  const io = new Server(server, {
    cors: {
      origin: 'http://localhost:5173',
    },
  });

  // Authenticate each Socket.IO connection.
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;

      if (typeof token !== 'string' || !token) {
        return next(new Error('Authentication required.'));
      }

      // Verify the token before reading its claims.
      const userId = verifyAccessToken(token);
      const claims = jwt.decode(token);

      if (
        !claims ||
        typeof claims !== 'object' ||
        typeof claims.exp !== 'number'
      ) {
        return next(new Error('Invalid authentication token.'));
      }

      const user = await User.findById(userId).select('_id username');

      if (!user) {
        return next(new Error('User not found.'));
      }

      socket.data.userId = user._id.toString();
      socket.data.expiresAt = claims.exp * 1000;

      next();
    } catch {
      next(new Error('Invalid or expired authentication token.'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`User connected to Socket.IO: ${socket.data.userId}`);

    // Join a personal room to receive conversation list updates.
    socket.join(`user:${socket.data.userId}`);

    // Disconnect the socket when its JWT expires.
    const remaining = Math.max(
      0,
      socket.data.expiresAt - Date.now()
    );

    const expiryTimer = setTimeout(() => {
      socket.disconnect(true);
    }, remaining);

    // Join a conversation room after verifying membership.
    socket.on('conversation:join', async (conversationId, callback) => {
      const respond = typeof callback === 'function' ? callback : () => {};

      try {
        if (
          typeof conversationId !== 'string' ||
          !mongoose.isValidObjectId(conversationId)
        ) {
          return respond({ ok: false, error: 'Invalid conversation ID.' });
        }

        const conversation = await Conversation.findOne({
          _id: conversationId,
          members: socket.data.userId,
        }).select('_id');

        if (!conversation) {
          return respond({
            ok: false,
            error: 'Conversation not found or access denied.',
          });
        }

        await socket.join(conversation._id.toString());

        return respond({ ok: true });
      } catch (error) {
        console.error('Failed to join conversation room:', error.message);

        return respond({
          ok: false,
          error: 'Could not join conversation.',
        });
      }
    });

    // Leave a conversation room.
    socket.on('conversation:leave', async (conversationId) => {
      if (
        typeof conversationId === 'string' &&
        mongoose.isValidObjectId(conversationId)
      ) {
        await socket.leave(conversationId);
      }
    });

    // Send a message through Socket.IO.
    socket.on('conversation:send', async (payload, callback) => {
      const respond = typeof callback === 'function' ? callback : () => {};

      try {
        const conversationId = payload?.conversationId;
        const content = payload?.content;

        // Use the shared service for authorization and persistence.
        const result = await sendMessage(
          conversationId,
          socket.data.userId,
          content
        );

        if (!result.ok) {
          return respond({
            ok: false,
            error: result.error,
          });
        }

        // Acknowledge the successfully saved message.
        respond({
          ok: true,
          message: result.message,
        });

        // Notify connected conversation members after persistence.
        io.to(conversationId).emit('message:new', result.message);
      } catch (error) {
        console.error('Failed to send Socket.IO message:', error.message);

        return respond({
          ok: false,
          error: 'Failed to send message.',
        });
      }
    });

    socket.on('disconnect', () => {
      clearTimeout(expiryTimer);

      console.log(
        `User disconnected from Socket.IO: ${socket.data.userId}`
      );
    });
  });

  return io;
}