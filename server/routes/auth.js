import { Router } from 'express';
import bcrypt from 'bcrypt';
import User from '../models/User.js';
import requireAuth from '../middleware/requireAuth.js';
import { normalizedUsername, validNewPassword } from '../auth/input.js';
import { signAccessToken } from '../auth/token.js';

const router = Router();

router.post('/register', async (req, res) => {
  try {
    const username = normalizedUsername(req.body?.username);
    const password = req.body?.password;

    if (!username || !validNewPassword(password)) {
      return res.status(400).json({
        error:
          'Username must start with a letter and contain 3–32 letters, numbers, or underscores. Password must be at least 12 characters and no more than 72 UTF-8 bytes.',
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await User.create({
      username,
      passwordHash,
    });

    return res.status(201).json({
      user: {
        id: user._id.toString(),
        username: user.username,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: 'Username is already taken.' });
    }

    console.error('Registration failed:', error.message);
    return res.status(500).json({ error: 'Registration failed.' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const username = normalizedUsername(req.body?.username);
    const password = req.body?.password;

    if (!username || typeof password !== 'string' || password.length === 0) {
      return res.status(400).json({
        error: 'A valid username and password are required.',
      });
    }

    const user = await User.findOne({ username }).select('+passwordHash');

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ error: 'Invalid username or password.' });
    }

    const token = signAccessToken(user._id);

    return res.status(200).json({
      token,
      tokenType: 'Bearer',
      expiresIn: 900,
      user: {
        id: user._id.toString(),
        username: user.username,
      },
    });
  } catch (error) {
    console.error('Login failed:', error.message);
    return res.status(500).json({ error: 'Login failed.' });
  }
});

router.get('/me', requireAuth, (req, res) => {
  return res.json({
    user: req.user,
  });
});

export default router;
