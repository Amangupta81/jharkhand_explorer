import mongoose from 'mongoose';

const adminSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ['homestay', 'food', 'shop', 'event', 'superadmin'],
    required: true,
  },
  isApproved: {
    type: Boolean,
    default: false, // Default to false, waiting for superadmin approval. Create superadmin directly in DB.
  },
  resetOtp: {
    type: String,
    default: ''
  },
  resetOtpExpiryAt: {
    type: Number,
    default: 0
  }
}, { timestamps: true });

const adminModel = mongoose.models.admin || mongoose.model('admin', adminSchema);

export default adminModel;
