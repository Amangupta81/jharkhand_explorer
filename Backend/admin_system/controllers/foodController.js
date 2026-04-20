import foodModel from '../models/foodModel.js';
import restaurantProfileModel from '../models/restaurantProfileModel.js';
import restaurantBookingModel from '../models/restaurantBookingModel.js';

// ─── MENU CRUD ────────────────────────────────────────────────────────────────

export const createFood = async (req, res) => {
    try {
        const { dishName, category, price, description, isAvailable } = req.body;
        const image = req.files && req.files.length > 0 ? `/uploads/${req.files[0].filename}` : '';

        const food = new foodModel({
            dishName, category, price, description, image,
            isAvailable: isAvailable === 'true' || isAvailable === true,
            adminId: req.admin.id
        });
        await food.save();
        res.json({ success: true, message: 'Food item created successfully', food });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

export const getFood = async (req, res) => {
    try {
        const foodItems = await foodModel.find({ adminId: req.admin.id });
        res.json({ success: true, foodItems });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

export const deleteFood = async (req, res) => {
    try {
        await foodModel.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Food item deleted' });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

export const updateFoodAvailability = async (req, res) => {
    try {
        const { isAvailable } = req.body;
        const food = await foodModel.findOneAndUpdate(
            { _id: req.params.id, adminId: req.admin.id },
            { isAvailable },
            { new: true }
        );
        if (!food) return res.json({ success: false, message: 'Item not found' });
        res.json({ success: true, food });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

// ─── RESTAURANT PROFILE ──────────────────────────────────────────────────────

export const getRestaurantProfile = async (req, res) => {
    try {
        const profile = await restaurantProfileModel.findOne({ adminId: req.admin.id });
        res.json({ success: true, profile: profile || null });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

export const upsertRestaurantProfile = async (req, res) => {
    try {
        const {
            restaurantName, description, address,
            latitude, longitude,
            cuisineTypes, priceLevel,
            openHoursOpen, openHoursClose,
            contactPhone, rating, isActive
        } = req.body;

        // Handle image uploads
        const newImages = req.files ? req.files.map(f => `/uploads/${f.filename}`) : [];

        let profile = await restaurantProfileModel.findOne({ adminId: req.admin.id });

        const profileData = {
            restaurantName,
            description,
            address,
            location: {
                latitude: latitude ? parseFloat(latitude) : null,
                longitude: longitude ? parseFloat(longitude) : null,
            },
            cuisineTypes: cuisineTypes
                ? (Array.isArray(cuisineTypes) ? cuisineTypes : JSON.parse(cuisineTypes))
                : [],
            priceLevel: parseInt(priceLevel) || 1,
            openHours: { open: openHoursOpen || '08:00', close: openHoursClose || '22:00' },
            contactPhone,
            rating: rating ? parseFloat(rating) : null,
            isActive: isActive === 'true' || isActive === true,
        };

        if (profile) {
            // Append new images
            if (newImages.length > 0) profileData.images = [...profile.images, ...newImages];
            Object.assign(profile, profileData);
            await profile.save();
        } else {
            profileData.images = newImages;
            profile = await restaurantProfileModel.create({ adminId: req.admin.id, ...profileData });
        }

        res.json({ success: true, message: 'Restaurant profile saved', profile });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

export const deleteRestaurantImage = async (req, res) => {
    try {
        const { imageUrl } = req.body;
        const profile = await restaurantProfileModel.findOne({ adminId: req.admin.id });
        if (!profile) return res.json({ success: false, message: 'Profile not found' });
        profile.images = profile.images.filter(img => img !== imageUrl);
        await profile.save();
        res.json({ success: true, profile });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

// ─── RESTAURANT BOOKINGS ─────────────────────────────────────────────────────

export const getIncomingBookings = async (req, res) => {
    try {
        const profile = await restaurantProfileModel.findOne({ adminId: req.admin.id });
        if (!profile) return res.json({ success: true, bookings: [] });

        const bookings = await restaurantBookingModel
            .find({ restaurantId: profile._id })
            .sort({ createdAt: -1 });

        res.json({ success: true, bookings });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

export const updateBookingStatus = async (req, res) => {
    try {
        const { status } = req.body; // 'confirmed' | 'rejected'
        const booking = await restaurantBookingModel.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );
        if (!booking) return res.json({ success: false, message: 'Booking not found' });
        res.json({ success: true, booking });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};
