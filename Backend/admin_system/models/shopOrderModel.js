import mongoose from 'mongoose';

const shopOrderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'product', required: true },
  adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'admin', required: true }, // The vendor
  
  quantity: { type: Number, required: true, min: 1 },
  totalAmount: { type: Number, required: true },
  
  deliveryDetails: {
      address: { type: String, required: true },
      phone: { type: String, required: true },
      instructions: { type: String, default: '' },
      touristName: { type: String, required: true }
  },
  
  status: { 
      type: String, 
      enum: ['pending', 'accepted', 'rejected', 'delivered'], 
      default: 'pending' 
  },
  
  feedback: {
      rating: { type: Number, min: 1, max: 5 },
      review: { type: String },
      images: [{ type: String }]
  }
}, { timestamps: true });

const shopOrderModel = mongoose.models.shopOrder || mongoose.model('shopOrder', shopOrderSchema);
export default shopOrderModel;
