import express from 'express';
import { registerAdmin, loginAdmin, logoutAdmin, checkAdminAuth, sendResetOtp, resetPassword } from '../controllers/adminAuthController.js';
import { requireAdminDomain } from '../middlewares/adminMiddleware.js';

const router = express.Router();

router.post('/register', registerAdmin);
router.post('/login', loginAdmin);
router.post('/logout', logoutAdmin);
router.post('/send-reset-otp', sendResetOtp);
router.post('/reset-password', resetPassword);
router.get('/check', requireAdminDomain(), checkAdminAuth); // Any authenticated admin

export default router;
