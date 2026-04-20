import eventModel from '../models/eventModel.js';

export const createEvent = async (req, res) => {
    try {
        const { eventTitle, description, date, location, ticketPrice, maxCapacity } = req.body;

        const images = req.files ? req.files.map(file => `/uploads/${file.filename}`) : [];

        const event = new eventModel({
            eventTitle,
            description,
            date,
            location,
            ticketPrice,
            maxCapacity,
            images,
            adminId: req.admin.id
        });

        await event.save();
        res.json({ success: true, message: 'Event created successfully', event });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

export const getEvents = async (req, res) => {
    try {
        const events = await eventModel.find({ adminId: req.admin.id });
        res.json({ success: true, events });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

export const deleteEvent = async (req, res) => {
    try {
        await eventModel.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Event deleted' });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};
