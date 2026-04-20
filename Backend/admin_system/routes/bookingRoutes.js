import express from 'express';
import {
    createBooking,
    getAdminBookings,
    updateBookingStatus,
    getUserBookings,
} from '../controllers/bookingController.js';
import { requireAdminDomain } from '../middlewares/adminMiddleware.js';
import { requireUser } from '../../user_system/middleware/userAuthMiddleware.js';

const router = express.Router();

// User routes
router.post('/', requireUser, createBooking);
router.get('/my', requireUser, getUserBookings);

// Admin (vendor) routes
router.get('/admin', requireAdminDomain(['homestay']), getAdminBookings);
router.put('/admin/:id', requireAdminDomain(['homestay']), updateBookingStatus);

export default router;
