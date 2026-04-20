import discoveryModel from "../models/discoveryModel.js";

// GET public
export const getDiscoveries = async (req, res) => {
    try {
        const { category } = req.query;
        let p = category && category !== 'All' ? { category } : {};
        // Note: activeTab matches these exactly, e.g. "Waterfalls", "Temples", "Markets", "Hidden Gems"
        const discoveries = await discoveryModel.find(p).sort({ createdAt: -1 });
        res.json({ success: true, discoveries });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Internal Server Error' });
    }
};

// GET single item
export const getDiscoveryById = async (req, res) => {
    try {
        const item = await discoveryModel.findById(req.params.id);
        if (!item) return res.status(404).json({ success: false, message: 'Place not found' });
        res.json({ success: true, discovery: item });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Internal Server Error' });
    }
};

// POST SuperAdmin
export const createDiscovery = async (req, res) => {
    try {
        const { title, category, description, images, location, rating, highlights, bestTime, entryFee, idealDuration } = req.body;

        let newDiscovery = new discoveryModel({
            title, category, description,
            highlights: highlights || [],
            bestTime: bestTime || 'Year Round',
            entryFee: entryFee || 'Free',
            idealDuration: idealDuration || '1-2 Hours',
            images: images || [],     // fallback if empty
            location,
            rating: rating || 0,
            createdBy: 'superadmin'
        });

        await newDiscovery.save();
        res.status(201).json({ success: true, message: 'Place added safely', discovery: newDiscovery });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Internal Server Error' });
    }
};

// PUT SuperAdmin
export const updateDiscovery = async (req, res) => {
    try {
        const { id } = req.params;
        const updated = await discoveryModel.findByIdAndUpdate(id, req.body, { new: true });
        if (!updated) return res.status(404).json({ success: false, message: 'Place not found' });
        res.json({ success: true, message: 'Place updated', discovery: updated });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Internal Server Error' });
    }
}

// DELETE SuperAdmin
export const deleteDiscovery = async (req, res) => {
    try {
        const { id } = req.params;
        const deleted = await discoveryModel.findByIdAndDelete(id);
        if (!deleted) return res.status(404).json({ success: false, message: 'Place not found' });
        res.json({ success: true, message: 'Place dropped smoothly' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Internal Server Error' });
    }
}
