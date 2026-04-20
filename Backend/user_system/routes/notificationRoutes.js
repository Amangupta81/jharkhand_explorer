import express from 'express';
import notificationModel from '../models/notificationModel.js';
import { requireUser } from '../middleware/userAuthMiddleware.js';

const router = express.Router();

// GET all notifications for logged-in user
router.get('/', requireUser, async (req, res) => {
    try {
        const notifications = await notificationModel
            .find({ userId: req.user.id })
            .sort({ createdAt: -1 })
            .limit(20);
        const unreadCount = await notificationModel.countDocuments({ userId: req.user.id, isRead: false });
        res.json({ success: true, notifications, unreadCount });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
});

// MARK single notification as read
router.put('/:id/read', requireUser, async (req, res) => {
    try {
        await notificationModel.findOneAndUpdate(
            { _id: req.params.id, userId: req.user.id },
            { isRead: true }
        );
        res.json({ success: true });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
});

// MARK all as read
router.put('/read-all', requireUser, async (req, res) => {
    try {
        await notificationModel.updateMany({ userId: req.user.id, isRead: false }, { isRead: true });
        res.json({ success: true });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
});

export default router;
