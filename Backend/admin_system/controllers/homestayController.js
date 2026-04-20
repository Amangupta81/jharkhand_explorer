import homestayModel from '../models/homestayModel.js';

// ── Haversine distance (km) ───────────────────────────────────────────────────
const haversine = (lat1, lon1, lat2, lon2) => {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) ** 2;
    return (R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1);
};

// ── Geocode address → {lat, lon} via OpenStreetMap Nominatim ─────────────────
const geocodeAddress = async (address) => {
    try {
        const encoded = encodeURIComponent(address + ', Jharkhand, India');
        const url = `https://nominatim.openstreetmap.org/search?q=${encoded}&format=json&limit=1`;
        const res = await fetch(url, {
            headers: { 'User-Agent': 'JharkhandExplorer/1.0 (educational)' }
        });
        const data = await res.json();
        if (data && data.length > 0) {
            return { latitude: parseFloat(data[0].lat), longitude: parseFloat(data[0].lon) };
        }
    } catch (err) {
        console.warn('Geocoding failed:', err.message);
    }
    return { latitude: null, longitude: null };
};

// ── CREATE Homestay ───────────────────────────────────────────────────────────
export const createHomestay = async (req, res) => {
    try {
        const { title, description, pricePerNight, totalRooms, address, contact, amenities } = req.body;
        const images = req.files ? req.files.map(f => `/uploads/${f.filename}`) : [];

        if (images.length < 3) {
            return res.json({ success: false, message: 'Please upload at least 3 images.' });
        }

        const { latitude, longitude } = await geocodeAddress(address);

        const amenitiesList = typeof amenities === 'string'
            ? amenities.split(',').map(a => a.trim()).filter(Boolean)
            : Array.isArray(amenities) ? amenities : [];

        const homestay = new homestayModel({
            adminId: req.admin.id,
            title,
            description: description || '',
            pricePerNight: Number(pricePerNight),
            totalRooms: Number(totalRooms),
            bookedRooms: 0,
            location: { address, latitude, longitude },
            contact,
            amenities: amenitiesList,
            images,
        });

        await homestay.save();
        res.json({ success: true, message: 'Homestay created successfully', homestay });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

// ── GET Homestays (admin — their own) ─────────────────────────────────────────
export const getAdminHomestays = async (req, res) => {
    try {
        const homestays = await homestayModel.find({ adminId: req.admin.id }).sort({ createdAt: -1 });
        res.json({ success: true, homestays });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

// ── GET All Homestays (public — with optional distance) ───────────────────────
export const getAllHomestays = async (req, res) => {
    try {
        const { lat, lng } = req.query;
        const homestays = await homestayModel.find().sort({ createdAt: -1 });

        const withDistance = homestays.map(h => {
            const obj = h.toObject();
            if (lat && lng && h.location?.latitude && h.location?.longitude) {
                obj.distanceKm = haversine(
                    parseFloat(lat), parseFloat(lng),
                    h.location.latitude, h.location.longitude
                );
            } else {
                obj.distanceKm = null;
            }
            obj.availableRooms = h.totalRooms - h.bookedRooms;
            return obj;
        });

        res.json({ success: true, homestays: withDistance });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

// ── GET Single Homestay (public) ──────────────────────────────────────────────
export const getHomestayById = async (req, res) => {
    try {
        const { lat, lng } = req.query;
        const h = await homestayModel.findById(req.params.id);
        if (!h) return res.json({ success: false, message: 'Homestay not found' });

        const obj = h.toObject();
        if (lat && lng && h.location?.latitude && h.location?.longitude) {
            obj.distanceKm = haversine(
                parseFloat(lat), parseFloat(lng),
                h.location.latitude, h.location.longitude
            );
        } else {
            obj.distanceKm = null;
        }
        obj.availableRooms = h.totalRooms - h.bookedRooms;

        res.json({ success: true, homestay: obj });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

// ── UPDATE Homestay ───────────────────────────────────────────────────────────
export const updateHomestay = async (req, res) => {
    try {
        const { title, description, pricePerNight, totalRooms, address, contact, amenities } = req.body;
        const homestay = await homestayModel.findOne({ _id: req.params.id, adminId: req.admin.id });
        if (!homestay) return res.json({ success: false, message: 'Homestay not found' });

        let coords = { latitude: homestay.location.latitude, longitude: homestay.location.longitude };
        if (address && address !== homestay.location.address) {
            coords = await geocodeAddress(address);
        }

        const amenitiesList = typeof amenities === 'string'
            ? amenities.split(',').map(a => a.trim()).filter(Boolean)
            : Array.isArray(amenities) ? amenities : homestay.amenities;

        const newImages = req.files && req.files.length > 0
            ? req.files.map(f => `/uploads/${f.filename}`)
            : null;

        homestay.title = title || homestay.title;
        homestay.description = description ?? homestay.description;
        homestay.pricePerNight = pricePerNight ? Number(pricePerNight) : homestay.pricePerNight;
        homestay.totalRooms = totalRooms ? Number(totalRooms) : homestay.totalRooms;
        homestay.location = { address: address || homestay.location.address, ...coords };
        homestay.contact = contact || homestay.contact;
        homestay.amenities = amenitiesList;
        if (newImages) homestay.images = newImages;

        await homestay.save();
        res.json({ success: true, message: 'Homestay updated', homestay });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

// ── DELETE Homestay ───────────────────────────────────────────────────────────
export const deleteHomestay = async (req, res) => {
    try {
        await homestayModel.findOneAndDelete({ _id: req.params.id, adminId: req.admin.id });
        res.json({ success: true, message: 'Homestay deleted' });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};
