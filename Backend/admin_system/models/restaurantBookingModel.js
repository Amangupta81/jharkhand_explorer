import mongoose from 'mongoose';

const restaurantBookingSchema = new mongoose.Schema({
  restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'restaurantProfile', required: true },
  userId:       { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
  userName:     { type: String, required: true },
  userPhone:    { type: String, default: '' },
  date:         { type: String, required: true }, // YYYY-MM-DD
  time:         { type: String, required: true }, // HH:MM
  guests:       { type: Number, required: true, min: 1, max: 20 },
  note:         { type: String, default: '' },
  status:       { type: String, enum: ['pending', 'confirmed', 'rejected'], default: 'pending' },
}, { timestamps: true });

const restaurantBookingModel =
  mongoose.models.restaurantBooking ||
  mongoose.model('restaurantBooking', restaurantBookingSchema);

export default restaurantBookingModel;
