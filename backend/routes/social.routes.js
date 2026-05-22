import express from 'express';
import { shareMemory, unshareMemory, getSharedMemory, addComment, addReaction, getMemoryComments } from '../controllers/social.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

// Public route - view shared memory
router.get('/shared/:token', getSharedMemory);

// Protected routes
router.use(protect);
router.post('/share/:id', shareMemory);
router.post('/unshare/:id', unshareMemory);
router.get('/comments/:id', getMemoryComments);
router.post('/comment', addComment);
router.post('/react', addReaction);

export default router;
