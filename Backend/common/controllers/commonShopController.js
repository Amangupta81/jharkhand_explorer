import shopModel from '../../admin_system/models/shopModel.js';
import shopOrderModel from '../../admin_system/models/shopOrderModel.js';
import savedProductModel from '../../admin_system/models/savedProductModel.js';
import jwt from 'jsonwebtoken';

// ── Helpers ─────────────────────────────────────────────────────────────────

const extractUserId = (req) => {
    try {
        const token = req.cookies?.token;
        if (!token) return null;
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret123');
        return decoded.id;
    } catch {
        return null;
    }
};

const haversine = (lat1, lon1, lat2, lon2) => {
    if (!lat1 || !lon1 || !lat2 || !lon2) return null;
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) ** 2;
    return (R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1);
};

// ── GET /api/shop/products ────────────────────────────────────────────────
export const getPublicProducts = async (req, res) => {
    try {
        const { lat, lng, category, sort } = req.query;
        const userLat = lat ? parseFloat(lat) : null;
        const userLng = lng ? parseFloat(lng) : null;

        const filter = { isActive: true, stock: { $gt: 0 } };
        if (category && category !== 'All') {
            filter.category = category;
        }

        const products = await shopModel.find(filter).lean();
        const userId = extractUserId(req);

        // Fetch user's saved items to map a flag
        let savedMap = {};
        if (userId) {
            const saves = await savedProductModel.find({ userId });
            saves.forEach(s => savedMap[s.productId.toString()] = true);
        }

        const enriched = products.map(p => {
            const distKm = haversine(userLat, userLng, p.location?.latitude, p.location?.longitude);
            return {
                ...p,
                distKm: distKm ? parseFloat(distKm) : null,
                isSaved: !!savedMap[p._id.toString()]
            };
        });

        if (sort === 'distance') {
            enriched.sort((a, b) => {
                if (a.distKm === null) return 1;
                if (b.distKm === null) return -1;
                return a.distKm - b.distKm;
            });
        } else if (sort === 'price_asc') {
            enriched.sort((a, b) => a.price - b.price);
        } else if (sort === 'price_desc') {
            enriched.sort((a, b) => b.price - a.price);
        } else {
            // Default: newest first
            enriched.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        }

        res.json({ success: true, products: enriched });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

// ── POST /api/shop/checkout ────────────────────────────────────────────────
export const checkoutProduct = async (req, res) => {
    try {
        const userId = extractUserId(req);
        if (!userId) return res.json({ success: false, message: 'You must be logged in to purchase.' });

        const { productId, quantity, deliveryDetails } = req.body;
        if (!productId || !quantity || !deliveryDetails) {
            return res.json({ success: false, message: 'Missing required checkout information.' });
        }

        const product = await shopModel.findById(productId);
        if (!product || !product.isActive) {
            return res.json({ success: false, message: 'Product is no longer available.' });
        }

        if (product.stock < quantity) {
            return res.json({ success: false, message: `Only ${product.stock} items left in stock.` });
        }

        const totalAmount = product.price * quantity;

        // Create the independent order
        const order = new shopOrderModel({
            userId,
            productId,
            adminId: product.adminId,
            quantity,
            totalAmount,
            deliveryDetails
        });

        await order.save();

        // Reduce stock
        product.stock -= quantity;
        await product.save();

        res.json({ success: true, message: 'Order placed successfully!', orderId: order._id });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

// ── SAVE / WISHLIST OPERATIONS ──────────────────────────────────────────────

export const toggleSaveProduct = async (req, res) => {
    try {
        const userId = extractUserId(req);
        if (!userId) return res.json({ success: false, message: 'Login required' });

        const { productId } = req.body;
        
        const existing = await savedProductModel.findOne({ userId, productId });
        if (existing) {
            await savedProductModel.findByIdAndDelete(existing._id);
            return res.json({ success: true, isSaved: false, message: 'Removed from saved' });
        } else {
            await savedProductModel.create({ userId, productId });
            return res.json({ success: true, isSaved: true, message: 'Product saved' });
        }
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

export const getSavedProducts = async (req, res) => {
    try {
        const userId = extractUserId(req);
        if (!userId) return res.json({ success: false, message: 'Login required' });

        const saves = await savedProductModel.find({ userId }).populate('productId');
        // Return only the valid populated products
        const products = saves.filter(s => s.productId).map(s => s.productId);
        
        res.json({ success: true, products });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};
