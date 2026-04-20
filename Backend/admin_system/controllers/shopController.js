import shopModel from '../models/shopModel.js';
import shopOrderModel from '../models/shopOrderModel.js';

// ── PRODUCT MANAGEMENT ──────────────────────────────────────────────

export const createProduct = async (req, res) => {
    try {
        const { productName, category, price, stock, description, address, latitude, longitude, contactNumber, culturalStory, origin, isActive } = req.body;

        const images = req.files ? req.files.map(file => `/uploads/${file.filename}`) : [];

        const product = new shopModel({
            productName,
            category,
            price: Number(price),
            stock: Number(stock),
            description,
            images,
            adminId: req.admin.id,
            location: {
                address: address || '',
                latitude: latitude ? parseFloat(latitude) : null,
                longitude: longitude ? parseFloat(longitude) : null
            },
            contactNumber: contactNumber || '',
            culturalStory: {
                story: culturalStory || '',
                origin: origin || ''
            },
            isActive: isActive === 'true' || isActive === true
        });

        await product.save();
        res.json({ success: true, message: 'Product created successfully', product });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

export const getProducts = async (req, res) => {
    try {
        const products = await shopModel.find({ adminId: req.admin.id }).sort({ createdAt: -1 });
        res.json({ success: true, products });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

export const updateProduct = async (req, res) => {
    try {
        const { productName, category, price, stock, description, address, latitude, longitude, contactNumber, culturalStory, origin, isActive } = req.body;

        const updateData = {
            productName,
            category,
            price: price ? Number(price) : undefined,
            stock: stock ? Number(stock) : undefined,
            description,
            location: {
                address: address || '',
                latitude: latitude ? parseFloat(latitude) : null,
                longitude: longitude ? parseFloat(longitude) : null
            },
            contactNumber,
            culturalStory: {
                story: culturalStory || '',
                origin: origin || ''
            },
            isActive: isActive === 'true' || isActive === true
        };

        // If new images are uploaded, append them
        if (req.files && req.files.length > 0) {
            const newImages = req.files.map(file => `/uploads/${file.filename}`);
            const product = await shopModel.findById(req.params.id);
            if (product) {
                updateData.images = [...product.images, ...newImages];
            }
        }

        // Clean out undefined values
        Object.keys(updateData).forEach(key => updateData[key] === undefined && delete updateData[key]);

        const updated = await shopModel.findOneAndUpdate(
            { _id: req.params.id, adminId: req.admin.id }, // ensure ownership
            updateData,
            { new: true }
        );

        res.json({ success: true, message: 'Product updated', product: updated });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

export const deleteProduct = async (req, res) => {
    try {
        await shopModel.findOneAndDelete({ _id: req.params.id, adminId: req.admin.id });
        res.json({ success: true, message: 'Product deleted' });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};


// ── ORDER MANAGEMENT ────────────────────────────────────────────────

export const getShopOrders = async (req, res) => {
    try {
        const orders = await shopOrderModel.find({ adminId: req.admin.id })
            .populate('productId', 'productName images')
            .sort({ createdAt: -1 });

        res.json({ success: true, orders });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

export const updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const validStatuses = ['pending', 'accepted', 'rejected', 'delivered'];

        if (!validStatuses.includes(status)) {
            return res.json({ success: false, message: 'Invalid status' });
        }

        const order = await shopOrderModel.findOneAndUpdate(
            { _id: req.params.id, adminId: req.admin.id },
            { status },
            { new: true }
        );

        res.json({ success: true, message: `Order status updated to ${status}`, order });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};
