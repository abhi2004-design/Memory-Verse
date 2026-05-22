import express from 'express';
import { generateAITags, generateAICaption, generateAIStory, getDailyReflection, getWellnessSuggestion } from '../controllers/ai.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();
router.use(protect);

router.post('/tags/:id', generateAITags);
router.post('/caption/:id', generateAICaption);
router.get('/story', generateAIStory);
router.get('/reflection', getDailyReflection);
router.get('/wellness', getWellnessSuggestion);

export default router;
