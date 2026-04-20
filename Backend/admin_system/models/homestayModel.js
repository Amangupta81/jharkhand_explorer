import mongoose from 'mongoose';

const homestaySchema = new mongoose.Schema({
  adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'admin', required: true },
  title: { type: String, required: true },
  description: { type: String, default: '' },
  pricePerNight: { type: Number, required: true },
  totalRooms: { type: Number, required: true },
  bookedRooms: { type: Number, default: 0 },
  location: {
    address: { type: String, required: true },
    latitude: { type: Number, default: null },
    longitude: { type: Number, default: null },
  },
  contact: { type: String, required: true },
  amenities: { type: [String], default: [] },
  images: { type: [String], default: [] },
}, { timestamps: true });

const homestayModel = mongoose.models.homestay || mongoose.model('homestay', homestaySchema);
export default homestayModel;
