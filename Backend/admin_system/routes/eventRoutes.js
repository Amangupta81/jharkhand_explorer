import express from 'express';
import { createEvent, getEvents, deleteEvent } from '../controllers/eventController.js';
import { requireAdminDomain } from '../middlewares/adminMiddleware.js';
import { upload } from '../middlewares/uploadMiddleware.js';

const router = express.Router();

router.use(requireAdminDomain(['event']));

router.post('/', upload.array('images', 5), createEvent);
router.get('/', getEvents);
router.delete('/:id', deleteEvent);

export default router;
