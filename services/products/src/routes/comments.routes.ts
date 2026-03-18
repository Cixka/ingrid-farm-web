import { Router, Request, Response } from 'express';
import { getCommentsBySlug, createComment, likeComment } from '../db/comments';

const router = Router();

// GET /api/comments/:slug
router.get('/:slug', async (req: Request, res: Response) => {
  try {
    const comments = await getCommentsBySlug(req.params.slug);
    res.json({ success: true, data: comments });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to fetch comments' });
  }
});

// POST /api/comments/:slug
router.post('/:slug', async (req: Request, res: Response) => {
  const { name, message } = req.body;
  if (!name?.trim() || !message?.trim()) {
    return res.status(400).json({ success: false, error: 'Name and message are required' });
  }
  try {
    const comment = await createComment(req.params.slug, name.trim(), message.trim());
    res.status(201).json({ success: true, data: comment });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to save comment' });
  }
});

// POST /api/comments/:slug/like/:id
router.post('/:slug/like/:id', async (req: Request, res: Response) => {
  try {
    const updated = await likeComment(req.params.id);
    if (!updated) return res.status(404).json({ success: false, error: 'Comment not found' });
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to like comment' });
  }
});

export default router;
