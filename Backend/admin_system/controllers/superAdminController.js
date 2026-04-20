import adminModel from '../models/adminModel.js';
import homestayModel from '../models/homestayModel.js';
import foodModel from '../models/foodModel.js';
import shopModel from '../models/shopModel.js';
import eventModel from '../models/eventModel.js';
import userModel from '../../user_system/models/userModel.js';

export const getAllAdmins = async (req, res) => {
    try {
        const admins = await adminModel.find({ role: { $ne: 'superadmin' } }).select('-password');
        res.json({ success: true, admins });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

export const toggleAdminStatus = async (req, res) => {
    try {
        const { adminId } = req.params;
        const { isApproved } = req.body;

        const admin = await adminModel.findById(adminId);
        if (!admin) {
            return res.json({ success: false, message: 'Admin not found' });
        }

        admin.isApproved = isApproved;
        await admin.save();

        res.json({ success: true, message: `Admin ${isApproved ? 'Approved' : 'Suspended'} successfully`, admin });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

export const getSystemStats = async (req, res) => {
    try {
        const stats = await adminModel.aggregate([
            { $match: { role: { $ne: 'superadmin' } } },
            { $group: { _id: '$role', count: { $sum: 1 } } }
        ]);
        
        const pendingCount = await adminModel.countDocuments({ role: { $ne: 'superadmin' }, isApproved: false });

        const touristsCount = await userModel.countDocuments();
        
        // Deep Analytics Fetching
        const homestaysAgg = await homestayModel.aggregate([
            { $group: { _id: null, totalRooms: { $sum: '$rooms' }, avgPrice: { $avg: '$pricePerNight' }, count: { $sum: 1 } } }
        ]);

        const foodsAgg = await foodModel.aggregate([
            { $group: { _id: '$category', count: { $sum: 1 } } }
        ]);
        const foodCount = await foodModel.countDocuments();

        const shopsAgg = await shopModel.aggregate([
            { $group: { _id: null, totalInventory: { $sum: '$stock' }, avgPrice: { $avg: '$price' }, count: { $sum: 1 } } }
        ]);
        const lowStockCount = await shopModel.countDocuments({ stock: { $lt: 10 } });

        const eventsAgg = await eventModel.aggregate([
            { $group: { _id: null, totalCapacity: { $sum: '$maxCapacity' }, count: { $sum: 1 } } }
        ]);
        const upcomingEvents = await eventModel.countDocuments({ date: { $gte: new Date() } });

        res.json({ 
            success: true, 
            stats, 
            pendingCount,
            ecosystemStats: {
                tourists: touristsCount,
                homestays: homestaysAgg[0]?.count || 0,
                foods: foodCount,
                shops: shopsAgg[0]?.count || 0,
                events: eventsAgg[0]?.count || 0
            },
            deepAnalytics: {
                homestay: {
                    totalRooms: homestaysAgg[0]?.totalRooms || 0,
                    avgPrice: Math.round(homestaysAgg[0]?.avgPrice || 0)
                },
                food: {
                    veg: foodsAgg.find(f => f._id === 'Veg')?.count || 0,
                    nonVeg: foodsAgg.find(f => f._id === 'Non-Veg')?.count || 0
                },
                shop: {
                    totalInventory: shopsAgg[0]?.totalInventory || 0,
                    lowStock: lowStockCount,
                    avgPrice: Math.round(shopsAgg[0]?.avgPrice || 0)
                },
                event: {
                    totalCapacity: eventsAgg[0]?.totalCapacity || 0,
                    upcoming: upcomingEvents,
                    past: (eventsAgg[0]?.count || 0) - upcomingEvents
                }
            }
        });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};
