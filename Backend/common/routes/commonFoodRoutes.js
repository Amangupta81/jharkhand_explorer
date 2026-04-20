import express from 'express';
import {
    getVendorRestaurants,
    bookTable,
    getAIContext,
} from '../controllers/commonFoodController.js';

const commonFoodRouter = express.Router();

// GET  /api/food/restaurants  — All vendor restaurant profiles + menus
commonFoodRouter.get('/restaurants', getVendorRestaurants);

// GET  /api/food/ai-context   — Lightweight context payload for Gemini AI
commonFoodRouter.get('/ai-context', getAIContext);

// POST /api/food/book-table   — Submit a table booking (requires user auth cookie)
commonFoodRouter.post('/book-table', bookTable);

export default commonFoodRouter;
