import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'users', required: true },
  type: { type: String, enum: ['booking_confirmed', 'booking_rejected', 'general'], default: 'general' },
  message: { type: String, required: true },
  isRead: { type: Boolean, default: false },
  relatedId: { type: mongoose.Schema.Types.ObjectId, default: null }, // bookingId
}, { timestamps: true });

const notificationModel = mongoose.models.notification || mongoose.model('notification', notificationSchema);
export default notificationModel;
