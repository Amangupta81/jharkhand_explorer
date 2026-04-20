import express from 'express';
import { createFeedback, getFeedbackByHomestay } from '../controllers/feedbackController.js';
import { requireUser } from '../../user_system/middleware/userAuthMiddleware.js';
import { upload } from '../middlewares/uploadMiddleware.js';

const router = express.Router();

router.post('/', requireUser, upload.array('images', 2), createFeedback);
router.get('/:homestayId', getFeedbackByHomestay);

export default router;
