import express from 'express';
import {
    createFood, getFood, deleteFood, updateFoodAvailability,
    getRestaurantProfile, upsertRestaurantProfile, deleteRestaurantImage,
    getIncomingBookings, updateBookingStatus,
} from '../controllers/foodController.js';
import { requireAdminDomain } from '../middlewares/adminMiddleware.js';
import { upload } from '../middlewares/uploadMiddleware.js';

const router = express.Router();

router.use(requireAdminDomain(['food']));

// ── Menu Items ────────────────────────────────────────────────────────────────
router.post('/',       upload.array('image', 1), createFood);
router.get('/',        getFood);
router.delete('/:id',  deleteFood);
router.patch('/:id/availability', updateFoodAvailability);

// ── Restaurant Profile ────────────────────────────────────────────────────────
router.get('/restaurant',           getRestaurantProfile);
router.post('/restaurant',          upload.array('images', 5), upsertRestaurantProfile);
router.delete('/restaurant/image',  deleteRestaurantImage);

// ── Incoming Table Bookings ───────────────────────────────────────────────────
router.get('/bookings',             getIncomingBookings);
router.patch('/bookings/:id',       updateBookingStatus);

export default router;
