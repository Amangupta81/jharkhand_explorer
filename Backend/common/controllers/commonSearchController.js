import discoveryModel from '../../admin_system/models/discoveryModel.js';
import homestayModel from '../../admin_system/models/homestayModel.js';
import restaurantProfileModel from '../../admin_system/models/restaurantProfileModel.js';
import shopModel from '../../admin_system/models/shopModel.js';
import eventModel from '../../admin_system/models/eventModel.js';

export const globalSearch = async (req, res) => {
    try {
        const { q } = req.query;
        if (!q || q.trim() === '') {
            return res.json({ success: true, results: [] });
        }

        const regex = new RegExp(q, 'i'); // case-insensitive fuzzy match

        // Run all queries simultaneously for speed
        const [discoveries, homestays, restaurants, shops, events] = await Promise.all([
            discoveryModel.find({ 
                $or: [{ title: regex }, { category: regex }, { description: regex }] 
            }).lean(),
            homestayModel.find({ 
                $or: [{ title: regex }, { 'location.address': regex }, { description: regex }] 
            }).lean(),
            restaurantProfileModel.find({ 
                $or: [{ restaurantName: regex }, { 'location.address': regex }, { description: regex }, { 'cuisineTypes': regex }] 
            }).lean(),
            shopModel.find({ 
                $or: [{ productName: regex }, { category: regex }, { 'location.address': regex }, { 'culturalStory.origin': regex }] 
            }).lean(),
            eventModel.find({ 
                $or: [{ eventTitle: regex }, { 'location.address': regex }, { description: regex }] 
            }).lean()
        ]);

        // Standardize output format
        const results = [];

        discoveries.forEach(d => {
            results.push({
                _id: d._id,
                type: 'discovery',
                title: d.title,
                location: d.location?.address || 'Unknown',
                rating: d.rating,
                image: d.images?.[0] || null,
                path: '/dashboard'
            });
        });

        homestays.forEach(h => {
            results.push({
                _id: h._id,
                type: 'homestay',
                title: h.title,
                location: h.location?.address || 'Unknown',
                rating: 0, // Placeholder
                image: h.images?.[0] || null,
                path: `/dashboard/homestays/${h._id}`
            });
        });

        restaurants.forEach(r => {
            results.push({
                _id: r._id,
                type: 'food',
                title: r.restaurantName,
                location: r.address || 'Unknown',
                rating: r.rating || 0,
                image: r.images?.[0] || null,
                path: '/dashboard/food'
            });
        });

        shops.forEach(s => {
            results.push({
                _id: s._id,
                type: 'shop',
                title: s.productName,
                location: s.location?.address || 'Unknown',
                rating: s.rating || 0,
                image: s.images?.[0] || null,
                price: s.price,
                path: '/dashboard/shop'
            });
        });

        events.forEach(e => {
            results.push({
                _id: e._id,
                type: 'event',
                title: e.eventTitle,
                location: e.location?.address || 'Unknown',
                rating: 0,
                image: e.images?.[0] || null,
                date: e.date,
                path: '/dashboard/events'
            });
        });

        res.json({ success: true, results: results.slice(0, 50) });

    } catch (error) {
        console.error('Search API Error:', error.message);
        res.json({ success: false, message: error.message });
    }
};
