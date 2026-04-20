import express from 'express';
import { createProduct, getProducts, updateProduct, deleteProduct, getShopOrders, updateOrderStatus } from '../controllers/shopController.js';
import { requireAdminDomain } from '../middlewares/adminMiddleware.js';
import { upload } from '../middlewares/uploadMiddleware.js';

const router = express.Router();

router.use(requireAdminDomain(['shop']));

// Product Routes
router.post('/product', upload.array('images', 4), createProduct); // Max 4 images as per requirement
router.get('/product', getProducts);
router.put('/product/:id', upload.array('images', 4), updateProduct);
router.delete('/product/:id', deleteProduct);

// Order Routes
router.get('/orders', getShopOrders);
router.patch('/orders/:id/status', updateOrderStatus);

export default router;
