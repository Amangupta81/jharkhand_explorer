import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema({
  eventTitle: { type: String, required: true },
  description: { type: String, default: '' },
  date: { type: Date, required: true },
  location: { type: String, required: true },
  ticketPrice: { type: Number, default: 0 },
  maxCapacity: { type: Number, required: true },
  images: { type: [String], default: [] },
  adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'admin', required: true }
}, { timestamps: true });

const eventModel = mongoose.models.event || mongoose.model('event', eventSchema);
export default eventModel;
