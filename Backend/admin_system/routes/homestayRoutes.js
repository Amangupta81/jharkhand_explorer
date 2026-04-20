import express from 'express';
import {
    createHomestay,
    getAdminHomestays,
    updateHomestay,
    deleteHomestay,
} from '../controllers/homestayController.js';
import { requireAdminDomain } from '../middlewares/adminMiddleware.js';
import { upload } from '../middlewares/uploadMiddleware.js';

const router = express.Router();

router.use(requireAdminDomain(['homestay']));

router.post('/', upload.array('images', 10), createHomestay);
router.get('/', getAdminHomestays);
router.put('/:id', upload.array('images', 10), updateHomestay);
router.delete('/:id', deleteHomestay);

export default router;
