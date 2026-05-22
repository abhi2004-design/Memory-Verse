import express from 'express';
import { saveMood, getMoods, getStreak, getMoodAnalytics } from '../controllers/mood.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();
router.use(protect);

router.post('/', saveMood);
router.get('/', getMoods);
router.get('/streak', getStreak);
router.get('/analytics', getMoodAnalytics);

export default router;
