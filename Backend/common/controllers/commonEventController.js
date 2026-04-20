import eventModel from '../../admin_system/models/eventModel.js';

// ── Haversine distance helper
const calculateDistance = (lat1, lon1, lat2, lon2) => {
    if (!lat1 || !lon1 || !lat2 || !lon2) return null;
    const R = 6371; 
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
    return (R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1);
};

export const getPublicEvents = async (req, res) => {
    try {
        const { lat, lng } = req.query;
        // Find only upcoming events (date >= todayish)
        const today = new Date();
        today.setHours(0,0,0,0);
        
        const events = await eventModel.find({ date: { $gte: today } }).sort({ date: 1 }).lean();

        const enriched = events.map(e => ({
            ...e,
            distanceKm: calculateDistance(lat, lng, e.location?.latitude, e.location?.longitude)
        }));

        res.json({ success: true, events: enriched });
    } catch (error) {
        console.error('Error fetching public events:', error);
        res.json({ success: false, message: error.message });
    }
};
