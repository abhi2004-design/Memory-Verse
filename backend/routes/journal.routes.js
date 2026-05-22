import express from 'express';
import { saveJournal, getJournal, getJournals, getOnThisDay } from '../controllers/journal.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();
router.use(protect);

router.post('/', saveJournal);
router.get('/all', getJournals);
router.get('/on-this-day', getOnThisDay);
router.get('/:date', getJournal);

export default router;
