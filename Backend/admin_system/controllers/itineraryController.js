import { GoogleGenerativeAI } from '@google/generative-ai';
import jwt from 'jsonwebtoken';
import discoveryModel       from '../models/discoveryModel.js';
import restaurantProfileModel from '../models/restaurantProfileModel.js';
import foodModel            from '../models/foodModel.js';
import homestayModel        from '../models/homestayModel.js';
import eventModel           from '../models/eventModel.js';
import itineraryModel       from '../models/itineraryModel.js';

// ── Gemini Setup ──────────────────────────────────────────────────────────────
const genAI = process.env.GEMINI_API_KEY
    ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
    : null;

// ── Helper: extract userId from cookie ───────────────────────────────────────
const extractUserId = (req) => {
    try {
        const token = req.cookies?.token;
        if (!token) return null;
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret123');
        return decoded.id;
    } catch {
        return null;
    }
};

// ── Helper: haversine distance in km ─────────────────────────────────────────
const haversine = (lat1, lon1, lat2, lon2) => {
    if (!lat1 || !lon1 || !lat2 || !lon2) return 999;
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a = Math.sin(dLat / 2) ** 2 +
        Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) ** 2;
    return parseFloat((R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1));
};

// ── Helper: price level budget match ─────────────────────────────────────────
const budgetToPriceLevel = (budget) => {
    if (budget === 'Economy')  return [1];
    if (budget === 'Standard') return [1, 2];
    if (budget === 'Luxury')   return [1, 2, 3];
    return [1, 2];
};

const budgetToMaxPrice = (budget) => {
    if (budget === 'Economy')  return 1500;
    if (budget === 'Standard') return 4000;
    if (budget === 'Luxury')   return 999999;
    return 4000;
};

// ── Helper: build the master RAG prompt ──────────────────────────────────────
const buildRAGPrompt = ({ days, budget, interests, startDate, endDate, companions }, platformData) => {
    const { places, restaurants, homestays, events } = platformData;

    const placesJSON       = JSON.stringify(places,      null, 0);
    const restaurantsJSON  = JSON.stringify(restaurants, null, 0);
    const homestaysJSON    = JSON.stringify(homestays,   null, 0);
    const eventsJSON       = JSON.stringify(events,      null, 0);

    return `You are an expert AI Travel Planner for Jharkhand, India, operating inside the "Jharkhand Explorer" platform.

ABSOLUTE RULES (follow strictly or the response is invalid):
1. ONLY reference places, restaurants, homestays, and events from the verified JSON arrays below.
2. NEVER invent, hallucinate, or suggest any location not in those arrays.
3. If no match exists for a preference, state: "No exact matches found, suggesting nearest alternative."
4. Return ONLY raw JSON. NO markdown, NO code fences, NO explanatory text outside JSON.
5. The JSON must exactly match the schema provided.

USER PREFERENCES:
- Trip Duration: ${days} day(s)
- Travel Dates: ${startDate} to ${endDate}
- Budget: ${budget}
- Interests: ${interests.join(', ')}
- Companions: ${companions}

=== VERIFIED PLATFORM DATA (ONLY USE THESE) ===

DISCOVERY PLACES (${places.length} available):
${placesJSON}

RESTAURANTS (${restaurants.length} available):
${restaurantsJSON}

HOMESTAYS (budget-filtered, ${homestays.length} available):
${homestaysJSON}

EVENTS (date-filtered, ${events.length} available):
${eventsJSON}

=== PLANNING INSTRUCTIONS ===
1. Cluster activities by geographic proximity to minimize travel distance.
2. Plan max 2-3 activities per day (allow ~2 hours per site + 30 min travel).
3. Place lunch restaurant within ~2km of the morning activity.
4. Map interests to content: Culture→Temples/Markets, Adventure→Waterfalls/Outdoors, Food→Restaurants, Relaxation→Scenic/Nature, History→Heritage Sites.
5. Budget logic for stays: Economy→cheapest, Standard→mid, Luxury→premium.
6. For ${companions}: ${companions === 'Family' ? 'prefer family-friendly, avoid overly strenuous hikes.' : companions === 'Couple' ? 'include scenic and romantic spots.' : companions === 'Solo' ? 'mix of cultural and adventure.' : 'group-friendly active experiences.'}
7. If fewer places exist than days × 2, reuse places strategically and note it.
8. Assign a creative, evocative daily_theme like "Waterfalls & Tribal Traditions".
9. Calculate total_estimated_budget based on: stay (pricePerNight × days) + restaurant prices + event ticket prices.

REQUIRED JSON OUTPUT SCHEMA (return ONLY this, nothing else):
{
  "summary": "Engaging 2-3 sentence personalized trip overview",
  "explainability": "2-3 sentences explaining why this specific plan was chosen based on user preferences and geographic logic",
  "total_estimated_budget": "e.g. ₹8,500 – ₹12,000",
  "days": [
    {
      "day_number": 1,
      "date": "YYYY-MM-DD",
      "daily_theme": "Theme Name",
      "activities": [
        {
          "time_slot": "Morning",
          "name": "Exact Place Name from data",
          "category": "Culture",
          "distance_from_previous": "Starting point",
          "reason_for_selection": "Matches culture interest; central starting point."
        }
      ],
      "food": [
        {
          "meal": "Lunch",
          "name": "Exact Restaurant Name from data",
          "cuisine": "Punjabi",
          "reason_for_selection": "Within 2km of morning activity, matches budget."
        }
      ],
      "stay": {
        "name": "Exact Homestay Name from data",
        "location": "Area/Neighborhood",
        "price_per_night": "₹1,200"
      },
      "events": []
    }
  ]
}`;
};

// ── Helper: call Gemini and parse JSON ────────────────────────────────────────
const callGemini = async (prompt, maxTokens = 4096) => {
    if (!genAI) throw new Error('Gemini API key not configured in backend .env');

    const model = genAI.getGenerativeModel({
        model: 'gemini-2.5-flash',
        generationConfig: {
            temperature: 0.4,        // low for factual planning
            maxOutputTokens: maxTokens,
        },
    });

    const result = await model.generateContent(prompt);
    let raw = result.response.text().trim();

    // Strip any accidental markdown fences
    raw = raw.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```\s*$/i, '').trim();

    const parsed = JSON.parse(raw); // throws if not valid JSON
    return parsed;
};

// ── Controller: Generate Itinerary ───────────────────────────────────────────
export const generateItinerary = async (req, res) => {
    try {
        const { days, budget, interests, startDate, endDate, companions } = req.body;

        // Validation
        if (!days || !budget || !startDate || !endDate || !companions) {
            return res.json({ success: false, message: 'Missing required fields: days, budget, startDate, endDate, companions.' });
        }
        if (days < 1 || days > 14) {
            return res.json({ success: false, message: 'Days must be between 1 and 14.' });
        }

        const userId = extractUserId(req);

        // ── 1. Fetch all platform data (RAG Ingestion) ────────────────────
        const [places, restaurantProfiles, homestays, events] = await Promise.all([
            discoveryModel.find({}).lean(),
            restaurantProfileModel.find({ isActive: true }).lean(),
            homestayModel.find({ pricePerNight: { $lte: budgetToMaxPrice(budget) } }).lean(),
            eventModel.find({
                date: { $gte: new Date(startDate), $lte: new Date(endDate) }
            }).lean(),
        ]);

        // Enrich restaurants with their menu items
        const allowedPriceLevels = budgetToPriceLevel(budget);
        const restaurants = await Promise.all(
            restaurantProfiles
                .filter(r => allowedPriceLevels.includes(r.priceLevel))
                .map(async (r) => {
                    const dishes = await foodModel.find({ adminId: r.adminId, isAvailable: true }).select('dishName category price').lean();
                    return {
                        name: r.restaurantName,
                        address: r.address,
                        cuisineTypes: r.cuisineTypes,
                        priceLevel: r.priceLevel,
                        rating: r.rating,
                        openHours: r.openHours,
                        dishes: dishes.map(d => `${d.dishName} (${d.category}, ₹${d.price})`).slice(0, 5),
                    };
                })
        );

        // Slim data for prompt (avoid token bloat)
        const slimPlaces = places.map(p => ({
            name: p.title,
            category: p.category,
            address: p.location?.address,
            lat: p.location?.latitude,
            lng: p.location?.longitude,
            rating: p.rating,
            description: p.description?.substring(0, 120),
        }));

        const slimHomestays = homestays.map(h => ({
            name: h.title,
            address: h.location?.address,
            lat: h.location?.latitude,
            lng: h.location?.longitude,
            pricePerNight: h.pricePerNight,
            amenities: h.amenities?.slice(0, 4),
        }));

        const slimEvents = events.map(e => ({
            name: e.eventTitle,
            date: new Date(e.date).toISOString().split('T')[0],
            location: e.location,
            ticketPrice: e.ticketPrice,
        }));

        const platformData = { places: slimPlaces, restaurants, homestays: slimHomestays, events: slimEvents };

        // ── 2. Build RAG prompt & call Gemini ─────────────────────────────
        const prompt = buildRAGPrompt(
            { days, budget, interests: interests || [], startDate, endDate, companions },
            platformData
        );

        let itineraryData;
        try {
            itineraryData = await callGemini(prompt, 4096);
        } catch (aiError) {
            // Graceful fallback
            return res.json({
                success: false,
                message: `AI generation failed: ${aiError.message}. Please try again.`,
                fallback: true,
            });
        }

        // ── 3. Save to DB ─────────────────────────────────────────────────
        let savedId = null;
        if (userId) {
            const doc = new itineraryModel({
                userId,
                userInput: { days, budget, interests: interests || [], startDate, endDate, companions },
                itinerary: itineraryData,
                version: 1,
                title: itineraryData.summary?.substring(0, 80) || 'My Trip to Jharkhand',
            });
            await doc.save();
            savedId = doc._id;
        }

        res.json({ success: true, itinerary: itineraryData, itineraryId: savedId });

    } catch (error) {
        console.error('generateItinerary error:', error);
        res.json({ success: false, message: error.message });
    }
};

// ── Controller: Refine Itinerary ──────────────────────────────────────────────
export const refineItinerary = async (req, res) => {
    try {
        const { itineraryId, currentItinerary, modificationRequest } = req.body;

        if (!modificationRequest) {
            return res.json({ success: false, message: 'modificationRequest is required.' });
        }

        const existingJSON = currentItinerary || (itineraryId
            ? (await itineraryModel.findById(itineraryId).lean())?.itinerary
            : null);

        if (!existingJSON) {
            return res.json({ success: false, message: 'No existing itinerary provided for refinement.' });
        }

        const prompt = `You are refining an existing Jharkhand travel itinerary.

EXISTING ITINERARY (JSON):
${JSON.stringify(existingJSON, null, 0)}

USER MODIFICATION REQUEST: "${modificationRequest}"

RULES:
1. Only modify what the user asked. Keep all other days/activities intact.
2. NEVER invent new places. Only use places already referenced in the existing itinerary.
3. If the request requires removing items (e.g. "make it cheaper"), replace with lower-cost alternatives already in the itinerary.
4. Return ONLY the complete updated JSON in the exact same schema structure. No markdown, no extra text.
5. Update the summary and explainability fields to reflect the changes.`;

        let updatedItinerary;
        try {
            updatedItinerary = await callGemini(prompt, 4096);
        } catch (aiError) {
            return res.json({ success: false, message: `Refinement failed: ${aiError.message}` });
        }

        // Update DB if itineraryId provided
        if (itineraryId) {
            await itineraryModel.findByIdAndUpdate(itineraryId, {
                itinerary: updatedItinerary,
                $inc: { version: 1 },
            });
        }

        res.json({ success: true, itinerary: updatedItinerary, itineraryId });

    } catch (error) {
        console.error('refineItinerary error:', error);
        res.json({ success: false, message: error.message });
    }
};

// ── Controller: Get user's saved itineraries ─────────────────────────────────
export const getUserItineraries = async (req, res) => {
    try {
        const userId = extractUserId(req);
        if (!userId) return res.json({ success: false, message: 'Login required.' });

        const itineraries = await itineraryModel
            .find({ userId })
            .select('title userInput version createdAt itinerary.summary')
            .sort({ createdAt: -1 })
            .lean();

        res.json({ success: true, itineraries });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

// ── Controller: Get single itinerary ─────────────────────────────────────────
export const getItineraryById = async (req, res) => {
    try {
        const doc = await itineraryModel.findById(req.params.id).lean();
        if (!doc) return res.json({ success: false, message: 'Itinerary not found.' });
        res.json({ success: true, itinerary: doc.itinerary, userInput: doc.userInput, version: doc.version });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};
