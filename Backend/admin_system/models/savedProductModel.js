import mongoose from 'mongoose';

const savedProductSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'product', required: true }
}, { timestamps: true });

const savedProductModel = mongoose.models.savedProduct || mongoose.model('savedProduct', savedProductSchema);
export default savedProductModel;
