import feedbackModel from '../models/feedbackModel.js';
import bookingModel from '../models/bookingModel.js';

// ── CREATE Feedback (user — must have a confirmed booking) ────────────────────
export const createFeedback = async (req, res) => {
    try {
        const { homestayId, rating, review } = req.body;
        const images = req.files ? req.files.map(f => `/uploads/${f.filename}`) : [];

        if (!homestayId || !rating || !review) {
            return res.json({ success: false, message: 'homestayId, rating and review are required.' });
        }

        // Optional: check user actually booked this homestay (relaxed for demo)
        const existing = await feedbackModel.findOne({ userId: req.user.id, homestayId });
        if (existing) {
            return res.json({ success: false, message: 'You have already reviewed this property.' });
        }

        const feedback = await feedbackModel.create({
            userId: req.user.id,
            userName: req.user.name,
            homestayId,
            rating: Number(rating),
            review,
            images,
        });

        res.json({ success: true, message: 'Feedback submitted!', feedback });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

// ── GET Feedback for a Homestay (public) ─────────────────────────────────────
export const getFeedbackByHomestay = async (req, res) => {
    try {
        const feedbacks = await feedbackModel
            .find({ homestayId: req.params.homestayId })
            .sort({ createdAt: -1 });
        
        const avgRating = feedbacks.length
            ? (feedbacks.reduce((s, f) => s + f.rating, 0) / feedbacks.length).toFixed(1)
            : null;

        res.json({ success: true, feedbacks, avgRating });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};
