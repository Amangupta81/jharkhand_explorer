import { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Trash2, Calendar, MapPin, Users } from 'lucide-react';

const EventDashboard = () => {
    const [events, setEvents] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({
        eventTitle: '', description: '', date: '', location: '', ticketPrice: '', maxCapacity: ''
    });

    useEffect(() => {
        fetchEvents();
    }, []);

    const fetchEvents = async () => {
        try {
            const { data } = await axios.get('/api/admin/event', { withCredentials: true });
            if (data.success) setEvents(data.events);
        } catch (error) {
            console.error(error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const { data } = await axios.post('/api/admin/event', formData, { withCredentials: true });
            if (data.success) {
                fetchEvents();
                setIsModalOpen(false);
                setFormData({ eventTitle: '', description: '', date: '', location: '', ticketPrice: '', maxCapacity: '' });
            } else {
                alert(data.message);
            }
        } catch (error) {
            alert('Failed to add event');
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete this event?')) return;
        try {
            const { data } = await axios.delete(`/api/admin/event/${id}`, { withCredentials: true });
            if (data.success) fetchEvents();
        } catch (error) {
            alert('Failed to delete event');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-white">Event Hosting & Tickets</h2>
                <button 
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-xl transition-colors shrink-0"
                >
                    <Plus size={20} /> Create Event
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {events.map(event => (
                    <div key={event._id} className="bg-gray-800 border border-gray-700 rounded-2xl overflow-hidden hover:border-purple-500/50 transition-all group flex flex-col">
                        <div className="h-32 bg-purple-900/40 relative">
                            <div className="absolute inset-0 bg-gradient-to-t from-gray-800 to-transparent"></div>
                            <div className="absolute bottom-4 left-4 right-4">
                                <h3 className="text-xl font-bold text-white truncate">{event.eventTitle}</h3>
                            </div>
                        </div>
                        <div className="p-5 flex-1 flex flex-col">
                            <div className="space-y-3 mb-6">
                                <div className="flex items-center gap-2 text-sm text-gray-300">
                                    <Calendar size={16} className="text-purple-400" />
                                    <span>{new Date(event.date).toLocaleDateString()}</span>
                                </div>
                                <div className="flex items-center gap-2 text-sm text-gray-300">
                                    <MapPin size={16} className="text-purple-400" />
                                    <span className="truncate">{event.location}</span>
                                </div>
                                <div className="flex items-center gap-2 text-sm text-gray-300">
                                    <Users size={16} className="text-purple-400" />
                                    <span>Capacity: {event.maxCapacity}</span>
                                </div>
                            </div>
                            
                            <div className="mt-auto flex items-center justify-between pt-4 border-t border-gray-700">
                                <div>
                                    <p className="text-xs text-gray-500">Ticket Price</p>
                                    <p className="font-bold text-white text-lg">{event.ticketPrice > 0 ? `₹${event.ticketPrice}` : 'Free'}</p>
                                </div>
                                <button onClick={() => handleDelete(event._id)} className="p-2 text-gray-400 hover:text-red-400 bg-gray-900 rounded-lg">
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-gray-800 rounded-3xl w-full max-w-lg p-6 border border-gray-700 shadow-2xl">
                        <h3 className="text-xl font-bold text-white mb-6">Create New Event</h3>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="text-sm text-gray-300">Event Title</label>
                                <input type="text" value={formData.eventTitle} onChange={e => setFormData({...formData, eventTitle: e.target.value})} required className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-2 text-white mt-1" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm text-gray-300">Date</label>
                                    <input type="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} required className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-2 text-white mt-1 [color-scheme:dark]" />
                                </div>
                                <div>
                                    <label className="text-sm text-gray-300">Location</label>
                                    <input type="text" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} required className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-2 text-white mt-1" />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm text-gray-300">Ticket Price (₹)</label>
                                    <input type="number" value={formData.ticketPrice} onChange={e => setFormData({...formData, ticketPrice: e.target.value})} required className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-2 text-white mt-1" />
                                </div>
                                <div>
                                    <label className="text-sm text-gray-300">Max Capacity</label>
                                    <input type="number" value={formData.maxCapacity} onChange={e => setFormData({...formData, maxCapacity: e.target.value})} required className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-2 text-white mt-1" />
                                </div>
                            </div>
                            <div className="flex justify-end gap-3 mt-6">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-xl text-gray-400 hover:text-white">Cancel</button>
                                <button type="submit" className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2 rounded-xl">Create Event</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default EventDashboard;
