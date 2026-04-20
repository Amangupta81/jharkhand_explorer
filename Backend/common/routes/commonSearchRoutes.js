import express from 'express';
import { globalSearch } from '../controllers/commonSearchController.js';

const router = express.Router();

router.get('/', globalSearch);

export default router;
