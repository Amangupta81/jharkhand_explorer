import express from 'express';
import { getAllAdmins, toggleAdminStatus, getSystemStats } from '../controllers/superAdminController.js';
import { requireAdminDomain } from '../middlewares/adminMiddleware.js';

const router = express.Router();

router.use(requireAdminDomain(['superadmin']));

router.get('/admins', getAllAdmins);
router.put('/admins/:adminId', toggleAdminStatus);
router.get('/stats', getSystemStats);

export default router;
