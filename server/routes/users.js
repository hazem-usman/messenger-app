import { Router } from 'express';
import User from '../models/User.js';
import requireAuth from '../middleware/requireAuth.js';

const router = Router();

router.use(requireAuth);

// Search registered users by username.
router.get('/', async (req, res) => {
  try {
    const query = req.query.search;

    if (typeof query !== 'string' || !query.trim()) {
      return res.status(400).json({
        error: 'A username search term is required.',
      });
    }

    const search = query.trim();

    if (search.length > 50) {
      return res.status(400).json({
        error: 'Search term must be at most 50 characters.',
      });
    }

    // Escape special regex characters so the search is treated as text.
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    const users = await User.find({
      _id: { $ne: req.auth.userId },
      username: { $regex: escapedSearch, $options: 'i' },
    })
      .select('_id username')
      .sort({ username: 1 })
      .limit(20);

    return res.json({ users });
  } catch (error) {
    console.error('Failed to search users:', error.message);
    return res.status(500).json({
      error: 'Failed to search users.',
    });
  }
});

export default router;