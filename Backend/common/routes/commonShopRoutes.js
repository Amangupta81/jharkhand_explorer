import express from 'express';
import { getPublicProducts, checkoutProduct, toggleSaveProduct, getSavedProducts } from '../controllers/commonShopController.js';

const router = express.Router();

router.get('/products', getPublicProducts);
router.post('/checkout', checkoutProduct);

// Wishlist / Save logic
router.post('/save', toggleSaveProduct);
router.get('/saved', getSavedProducts);

export default router;
