import mongoose from 'mongoose';

const itinerarySchema = new mongoose.Schema({
  userId:    { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
  userInput: {
    days:        { type: Number,  required: true },
    budget:      { type: String,  required: true }, // Economy | Standard | Luxury
    interests:   { type: [String], default: [] },
    startDate:   { type: String,  required: true }, // YYYY-MM-DD
    endDate:     { type: String,  required: true },
    companions:  { type: String,  required: true }, // Solo | Couple | Family | Friends
  },
  itinerary: { type: mongoose.Schema.Types.Mixed, required: true }, // full AI JSON
  version:   { type: Number, default: 1 }, // increments on each refinement
  title:     { type: String, default: '' }, // derived from AI summary
}, { timestamps: true });

const itineraryModel =
  mongoose.models.Itinerary || mongoose.model('Itinerary', itinerarySchema);

export default itineraryModel;
