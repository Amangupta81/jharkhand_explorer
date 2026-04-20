import restaurantProfileModel from '../../admin_system/models/restaurantProfileModel.js';
import foodModel from '../../admin_system/models/foodModel.js';
import restaurantBookingModel from '../../admin_system/models/restaurantBookingModel.js';
import jwt from 'jsonwebtoken';

// ─── Helpers ─────────────────────────────────────────────────────────────────

// Compute open/closed status from stored HH:MM open hours
const isOpenNow = (openHours) => {
    if (!openHours?.open || !openHours?.close) return null;
    const now = new Date();
    const [oh, om] = openHours.open.split(':').map(Number);
    const [ch, cm] = openHours.close.split(':').map(Number);
    const nowMins = now.getHours() * 60 + now.getMinutes();
    const openMins  = oh * 60 + om;
    const closeMins = ch * 60 + cm;
    if (openMins <= closeMins) return nowMins >= openMins && nowMins < closeMins;
    // overnight (e.g., 22:00–02:00)
    return nowMins >= openMins || nowMins < closeMins;
};

// Haversine distance in km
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

// Price level symbol
const priceLevelSymbol = (lvl) => ['₹', '₹₹', '₹₹₹'][((lvl || 1) - 1)] || '₹';

// ─── GET /api/food/restaurants ────────────────────────────────────────────────
// Public: all active vendor restaurant profiles with their menus
export const getVendorRestaurants = async (req, res) => {
    try {
        const { lat, lng, cuisine, priceLevel, sort = 'distance' } = req.query;
        const userLat = lat ? parseFloat(lat) : null;
        const userLng = lng ? parseFloat(lng) : null;

        const filter = { isActive: true };
        if (cuisine) filter.cuisineTypes = { $in: [cuisine] };
        if (priceLevel) filter.priceLevel = parseInt(priceLevel);

        const profiles = await restaurantProfileModel.find(filter);

        // For each profile, fetch its menu items
        const enriched = await Promise.all(profiles.map(async (p) => {
            const menuItems = await foodModel.find({ adminId: p.adminId, isAvailable: true });
            const distKm = haversine(userLat, userLng, p.location?.latitude, p.location?.longitude);
            const openNow = isOpenNow(p.openHours);
            return {
                ...p.toObject(),
                distKm: distKm ? parseFloat(distKm) : null,
                openNow,
                priceLevelSymbol: priceLevelSymbol(p.priceLevel),
                menuItems: menuItems.map(m => ({
                    _id: m._id,
                    dishName: m.dishName,
                    category: m.category,
                    price: m.price,
                    description: m.description,
                    image: m.image,
                    isAvailable: m.isAvailable,
                }))
            };
        }));

        // Sort
        if (sort === 'distance') {
            enriched.sort((a, b) => {
                if (a.distKm === null) return 1;
                if (b.distKm === null) return -1;
                return a.distKm - b.distKm;
            });
        } else if (sort === 'rating') {
            enriched.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        }

        res.json({ success: true, restaurants: enriched });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

// ─── POST /api/food/book-table ────────────────────────────────────────────────
// User books a table at a vendor restaurant
export const bookTable = async (req, res) => {
    try {
        // Extract user from JWT cookie
        const token = req.cookies?.token;
        if (!token) return res.json({ success: false, message: 'Login required to book a table.' });

        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret123');
        const userId = decoded.id;

        const { restaurantId, userName, userPhone, date, time, guests, note } = req.body;

        if (!restaurantId || !date || !time || !guests) {
            return res.json({ success: false, message: 'Missing required booking fields.' });
        }

        const booking = new restaurantBookingModel({
            restaurantId, userId,
            userName: userName || 'Guest',
            userPhone: userPhone || '',
            date, time,
            guests: parseInt(guests),
            note: note || '',
            status: 'pending',
        });

        await booking.save();

        const bookingRef = `JHK-${booking._id.toString().slice(-6).toUpperCase()}`;
        res.json({
            success: true,
            message: 'Table booking request submitted successfully!',
            bookingRef,
            booking,
        });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

// ─── GET /api/food/ai-context ─────────────────────────────────────────────────
// Returns structured context for the AI assistant (restaurants + menu summary)
export const getAIContext = async (req, res) => {
    try {
        const { lat, lng } = req.query;
        const userLat = lat ? parseFloat(lat) : null;
        const userLng = lng ? parseFloat(lng) : null;

        const profiles = await restaurantProfileModel.find({ isActive: true });

        const context = await Promise.all(profiles.map(async (p) => {
            const menuItems = await foodModel.find({ adminId: p.adminId, isAvailable: true });
            const distKm = haversine(userLat, userLng, p.location?.latitude, p.location?.longitude);
            const openNow = isOpenNow(p.openHours);

            return {
                name: p.restaurantName,
                rating: p.rating,
                cuisines: p.cuisineTypes,
                priceLevel: priceLevelSymbol(p.priceLevel),
                address: p.address,
                distKm: distKm ? parseFloat(distKm) : null,
                openNow,
                openHours: `${p.openHours?.open}–${p.openHours?.close}`,
                dishes: menuItems.map(m => `${m.dishName} (${m.category}, ₹${m.price})`),
            };
        }));

        res.json({ success: true, restaurants: context });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};
