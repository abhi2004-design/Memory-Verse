import express from 'express';
import { smartSearch } from '../controllers/search.controller.js';
import { protect } from '../middleware/auth.middleware.js';
const router = express.Router();
router.use(protect);
router.get('/', smartSearch);
export default router;
