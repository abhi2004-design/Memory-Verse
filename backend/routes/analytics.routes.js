import express from 'express';
import { getHeatmap, getInsights } from '../controllers/analytics.controller.js';
import { protect } from '../middleware/auth.middleware.js';
const router = express.Router();
router.use(protect);
router.get('/heatmap', getHeatmap);
router.get('/insights', getInsights);
export default router;
