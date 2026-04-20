import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'users', required: true },
  homestayId: { type: mongoose.Schema.Types.ObjectId, ref: 'homestay', required: true },
  adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'admin', required: true },
  userName: { type: String, required: true },
  userEmail: { type: String, required: true },
  checkIn: { type: Date, required: true },
  checkOut: { type: Date, required: true },
  roomsRequested: { type: Number, required: true, default: 1 },
  totalPrice: { type: Number, default: 0 },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'rejected'],
    default: 'pending',
  },
}, { timestamps: true });

const bookingModel = mongoose.models.booking || mongoose.model('booking', bookingSchema);
export default bookingModel;
