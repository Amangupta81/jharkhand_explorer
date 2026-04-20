import mongoose from 'mongoose';

const feedbackSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'users', required: true },
  userName: { type: String, required: true },
  homestayId: { type: mongoose.Schema.Types.ObjectId, ref: 'homestay', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  review: { type: String, required: true },
  images: { type: [String], default: [] },
}, { timestamps: true });

const feedbackModel = mongoose.models.feedback || mongoose.model('feedback', feedbackSchema);
export default feedbackModel;
