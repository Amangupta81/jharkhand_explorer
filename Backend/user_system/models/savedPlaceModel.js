import mongoose from 'mongoose';

const savedPlaceSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
    placeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Discovery', required: true }
}, { timestamps: true });

const savedPlaceModel = mongoose.models.SavedPlace || mongoose.model('SavedPlace', savedPlaceSchema);
export default savedPlaceModel;
