import mongoose from 'mongoose';

const shopSchema = new mongoose.Schema({
  productName: { type: String, required: true },
  category: { 
      type: String, 
      enum: ['Handicrafts', 'Textiles', 'Jewelry', 'Souvenirs', 'Art & Decor', 'Other'],
      required: true 
  },
  price: { type: Number, required: true },
  stock: { type: Number, required: true, default: 0 },
  description: { type: String, default: '' },
  images: { type: [String], default: [] },
  adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'admin', required: true },
  
  location: {
      address: { type: String, default: '' },
      latitude: { type: Number, default: null },
      longitude: { type: Number, default: null }
  },
  contactNumber: { type: String, default: '' },
  
  culturalStory: {
      story: { type: String, default: '' },
      origin: { type: String, default: '' }
  },
  
  rating: { type: Number, default: 0 }, // Optional feedback rating average layer
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

const shopModel = mongoose.models.product || mongoose.model('product', shopSchema);
export default shopModel;
