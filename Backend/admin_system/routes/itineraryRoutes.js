import express from 'express';
import rateLimit from 'express-rate-limit';
import {
    generateItinerary,
    refineItinerary,
    getUserItineraries,
    getItineraryById,
} from '../controllers/itineraryController.js';

const router = express.Router();

// ── Rate limiters ─────────────────────────────────────────────────────────────
const generateLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 10,                   // 10 generations per IP per hour
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many itinerary requests. Please wait before generating again.' },
});

const refineLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 20,                   // 20 refinements per IP per hour
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many refinement requests. Please slow down.' },
});

// ── Routes ────────────────────────────────────────────────────────────────────
router.post('/generate', generateLimiter, generateItinerary);
router.post('/refine',   refineLimiter,   refineItinerary);
router.get('/my',                         getUserItineraries);
router.get('/:id',                        getItineraryById);

export default router;
