import mongoose from 'mongoose';

const discoverySchema = new mongoose.Schema({
    title: { type: String, required: true },
    category: { 
        type: String, 
        required: true,
        enum: ['Waterfalls', 'Temples', 'Markets', 'Hidden Gems']
    },
    description: { type: String, required: true },
    highlights: [{ type: String }],
    bestTime: { type: String, default: 'Year Round' },
    entryFee: { type: String, default: 'Free' },
    idealDuration: { type: String, default: '1-2 Hours' },
    images: [{ type: String }],
    location: {
        latitude: { type: Number, required: true },
        longitude: { type: Number, required: true },
        address: { type: String, required: true }
    },
    rating: { type: Number, default: 0 },
    createdBy: { type: String, default: 'superadmin' }
}, { timestamps: true });

const discoveryModel = mongoose.models.Discovery || mongoose.model('Discovery', discoverySchema);
export default discoveryModel;
