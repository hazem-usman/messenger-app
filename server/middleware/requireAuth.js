import User from '../models/User.js';
import { verifyAccessToken } from '../auth/token.js';

async function requireAuth(req, res, next) {
  const authorization = req.headers.authorization;

  if (!authorization || !authorization.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required.' });
  }

  const token = authorization.slice(7);

  try {
    const userId = verifyAccessToken(token);
    const user = await User.findById(userId);

    if (!user) {
      return res.status(401).json({ error: 'Invalid authentication token.' });
    }

    req.auth = {
      userId: user._id.toString(),
    };

    req.user = {
      id: user._id.toString(),
      username: user.username,
    };

    return next();
  } catch {
    return res.status(401).json({
      error: 'Invalid or expired authentication token.',
    });
  }
}

export default requireAuth;
