import mongoose from 'mongoose';

const restaurantProfileSchema = new mongoose.Schema({
  adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'admin', required: true, unique: true },
  restaurantName: { type: String, required: true },
  description:    { type: String, default: '' },
  address:        { type: String, default: '' },
  location: {
    latitude:  { type: Number, default: null },
    longitude: { type: Number, default: null },
  },
  cuisineTypes: { type: [String], default: [] }, // e.g. ["Punjabi","Street Food"]
  priceLevel:   { type: Number, enum: [1, 2, 3], default: 1 }, // 1=₹, 2=₹₹, 3=₹₹₹
  openHours: {
    open:  { type: String, default: '08:00' }, // HH:MM 24h
    close: { type: String, default: '22:00' },
  },
  contactPhone: { type: String, default: '' },
  images:       { type: [String], default: [] },
  rating:       { type: Number, min: 1, max: 5, default: null },
  isActive:     { type: Boolean, default: true },
}, { timestamps: true });

const restaurantProfileModel =
  mongoose.models.restaurantProfile ||
  mongoose.model('restaurantProfile', restaurantProfileSchema);

export default restaurantProfileModel;
