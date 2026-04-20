import mongoose from 'mongoose';

const foodSchema = new mongoose.Schema({
  dishName: { type: String, required: true },
  category: { type: String, enum: ['Veg', 'Non-Veg', 'Vegan', 'Jain', 'High-Protein'], required: true },
  price: { type: Number, required: true },
  description: { type: String, default: '' },
  image: { type: String, default: '' },
  isAvailable: { type: Boolean, default: true },
  adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'admin', required: true }
}, { timestamps: true });

const foodModel = mongoose.models.food || mongoose.model('food', foodSchema);
export default foodModel;
