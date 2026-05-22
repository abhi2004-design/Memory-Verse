import express from 'express';
import { body, query } from 'express-validator';
import {
  uploadMemory,
  getMemories,
  getMemoryById,
  updateMemory,
  deleteMemory,
  getStats
} from '../controllers/memory.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { upload } from '../config/cloudinary.js';

const router = express.Router();

router.use(protect);

router.post('/upload',
  upload.single('file'),
  [
    body('type')
      .isIn(['image', 'video', 'text'])
      .withMessage('Type must be image, video, or text'),
    body('title')
      .optional()
      .trim()
      .isLength({ max: 100 })
      .withMessage('Title cannot exceed 100 characters'),
    body('description')
      .optional()
      .trim()
      .isLength({ max: 1000 })
      .withMessage('Description cannot exceed 1000 characters'),
    body('mood')
      .optional()
      .isIn(['happy', 'sad', 'excited', 'peaceful', 'nostalgic', 'grateful', 'inspired', 'reflective', ''])
      .withMessage('Invalid mood value'),
    validate
  ],
  uploadMemory
);

router.get('/', [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('startDate').optional().isISO8601(),
  query('endDate').optional().isISO8601(),
  query('mood').optional().isIn(['happy', 'sad', 'excited', 'peaceful', 'nostalgic', 'grateful', 'inspired', 'reflective']),
  query('type').optional().isIn(['image', 'video', 'text']),
  validate
], getMemories);

router.get('/stats', getStats);
router.get('/:id', getMemoryById);

router.patch('/:id', [
  body('title').optional().trim().isLength({ max: 100 }),
  body('description').optional().trim().isLength({ max: 1000 }),
  body('mood').optional().isIn(['happy', 'sad', 'excited', 'peaceful', 'nostalgic', 'grateful', 'inspired', 'reflective', '']),
  validate
], updateMemory);

router.delete('/:id', deleteMemory);

export default router;
