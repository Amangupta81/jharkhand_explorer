import express from 'express';
import { getAllHomestays, getHomestayById } from '../../admin_system/controllers/homestayController.js';

const router = express.Router();

router.get('/', getAllHomestays);
router.get('/:id', getHomestayById);

export default router;
