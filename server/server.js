import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { createServer } from 'node:http';

dotenv.config({ path: '../.env' });

const { default: authRoutes } = await import('./routes/auth.js');
const { default: conversationRoutes } = await import('./routes/conversations.js');
const { default: messageRoutes } = await import('./routes/messages.js');
const { default: userRoutes } = await import('./routes/users.js');
const { setupSocket } = await import('./socket.js');

const app = express();
const httpServer = createServer(app);
const io = setupSocket(httpServer);

app.set('io', io);

const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI;

app.use(express.json({ limit: '16kb' }));
app.use('/api/auth', authRoutes);
app.use('/api/conversations', conversationRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/users', userRoutes);

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Messenger backend is running.',
  });
});

app.get('/api/ready', (req, res) => {
  const ready = mongoose.connection.readyState === 1;

  res.status(ready ? 200 : 503).json({
    status: ready ? 'ready' : 'not ready',
    databaseConnected: ready,
  });
});

async function startServer() {
  if (!MONGODB_URI) {
    throw new Error('MONGODB_URI is missing from the environment.');
  }

  await mongoose.connect(MONGODB_URI);
  console.log('Connected to MongoDB.');

  httpServer.listen(PORT, () => {
    console.log(`Messenger backend listening on port ${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start Messenger backend:', error.message);
  process.exit(1);
});
