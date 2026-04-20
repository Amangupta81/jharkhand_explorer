import { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { CalendarDays, MapPin, Users, Ticket, ChevronRight, ChevronLeft } from 'lucide-react';

const ImageCarousel = ({ images }) => {
    const [idx, setIdx] = useState(0);
    useEffect(() => {
        if (!images || images.length <= 1) return;
        const interval = setInterval(() => setIdx(i => (i + 1) % images.length), 4000);
        return () => clearInterval(interval);
    }, [images]);

    if (!images || images.length === 0) return <div className="w-full h-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-400"><CalendarDays opacity={0.3} size={40} /></div>;

    return (
        <div className="relative w-full h-full overflow-hidden group">
            <AnimatePresence initial={false}>
                <motion.img key={idx} src={`http://localhost:5000${images[idx]}`}
                    initial={{ opacity: 0, scale: 1.05 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}
                    className="absolute inset-0 w-full h-full object-cover" />
            </AnimatePresence>
            {images.length > 1 && (
                <>
                    <button onClick={(e) => { e.stopPropagation(); setIdx(i => i === 0 ? images.length - 1 : i - 1); }} className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-black/30 hover:bg-black/50 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all backdrop-blur-sm"><ChevronLeft size={16} /></button>
                    <button onClick={(e) => { e.stopPropagation(); setIdx(i => (i + 1) % images.length); }} className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-black/30 hover:bg-black/50 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all backdrop-blur-sm"><ChevronRight size={16} /></button>
                </>
            )}
        </div>
    );
};

const POLL_INTERVAL = 30000;

const EventListPage = () => {
    const [events, setEvents] = useState([]);
    const [userLoc, setUserLoc] = useState({ lat: null, lng: null });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if ("geolocation" in navigator) {
            navigator.geolocation.getCurrentPosition(
                (pos) => setUserLoc({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
                () => console.warn('Location denied')
            );
        }
    }, []);

    const fetchEvents = async () => {
        try {
            const params = new URLSearchParams();
            if (userLoc.lat && userLoc.lng) { params.append('lat', userLoc.lat); params.append('lng', userLoc.lng); }

            const { data } = await axios.get(`/api/events?${params.toString()}`, { withCredentials: true });
            if (data.success) {
                setEvents(data.events || []);
            }
        } catch (error) { console.error('Error fetching events'); } 
        finally { setLoading(false); }
    };

    useEffect(() => {
        setLoading(true);
        fetchEvents();
        const interval = setInterval(fetchEvents, POLL_INTERVAL);
        return () => clearInterval(interval);
    }, [userLoc.lat, userLoc.lng]);

    // Partition
    const nearbyThresholdKm = 50;
    const nearbyEvents = events.filter(e => e.distanceKm !== null && e.distanceKm <= nearbyThresholdKm);
    const otherEvents = events.filter(e => e.distanceKm === null || e.distanceKm > nearbyThresholdKm);

    const EventCard = ({ event }) => {
        const eventDate = new Date(event.date);
        const day = eventDate.getDate();
        const month = eventDate.toLocaleString('default', { month: 'short' }).toUpperCase();

        return (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="bg-white dark:bg-gray-800 rounded-3xl overflow-hidden border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-xl hover:border-blue-200 dark:hover:border-blue-500/50 transition-all flex flex-col group relative cursor-pointer">
                
                {event.distanceKm !== null && (
                    <div className="absolute top-3 right-3 z-20 bg-black/80 backdrop-blur-md text-white px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-black/20">
                        <MapPin size={12} className="text-blue-400" /> {event.distanceKm} km
                    </div>
                )}

                {/* Date Badge */}
                <div className="absolute top-3 left-3 z-20 bg-blue-600/90 backdrop-blur-md text-white px-3 py-2 rounded-xl text-center shadow-lg shadow-blue-600/30">
                    <p className="text-2xl font-black leading-none">{day}</p>
                    <p className="text-[10px] font-bold tracking-wider">{month}</p>
                </div>

                <div className="h-48 w-full relative bg-gray-100 dark:bg-gray-800">
                    <ImageCarousel images={event.images} />
                </div>

                <div className="p-5 flex-1 flex flex-col">
                    <h3 className="font-bold text-gray-900 dark:text-gray-100 text-xl leading-tight mb-2 truncate">{event.eventTitle}</h3>
                    
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-3 flex items-start gap-1 line-clamp-1 truncate">
                        <MapPin size={12} className="shrink-0 mt-0.5 text-gray-400" /> {event.location?.address || 'Various locations'}
                    </p>

                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">{event.description}</p>

                    <div className="mt-auto pt-4 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between">
                        <div className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400 font-bold">
                            <Ticket size={18} /> {event.ticketPrice > 0 ? `₹${event.ticketPrice}` : 'Free'}
                        </div>
                        <div className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400 text-sm font-medium">
                            <Users size={16} /> {event.maxCapacity} cap.
                        </div>
                    </div>
                </div>
            </motion.div>
        );
    }

    return (
        <div className="pb-24">
            <div className="bg-gradient-to-br from-blue-500 via-sky-600 to-indigo-600 rounded-3xl p-8 mb-8 relative overflow-hidden shadow-xl shadow-blue-500/20">
                <div className="absolute -right-10 -bottom-10 opacity-20"><CalendarDays size={250} className="text-white" /></div>
                <div className="relative z-10 max-w-2xl">
                    <h1 className="text-4xl font-black text-white mb-3">Live Events</h1>
                    <p className="text-blue-100 font-medium">Discover upcoming festivals, concerts, and cultural gatherings.</p>
                </div>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-pulse">
                    {[1,2,3,4].map(i => <div key={i} className="bg-white dark:bg-gray-800 rounded-3xl h-80 border border-gray-100 dark:border-gray-700" />)}
                </div>
            ) : events.length === 0 ? (
                <div className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 p-16 text-center">
                    <div className="w-20 h-20 bg-blue-50 dark:bg-blue-900/20 rounded-full flex items-center justify-center mx-auto mb-4 text-blue-400"><CalendarDays size={32} /></div>
                    <h3 className="text-xl font-bold dark:text-white">No upcoming events</h3>
                </div>
            ) : (
                <div className="space-y-12">
                    {/* Near You */}
                    {nearbyEvents.length > 0 && (
                        <div>
                            <div className="flex items-center gap-2 mb-4">
                                <h2 className="text-2xl font-black text-gray-800 dark:text-gray-100">Happening Near You</h2>
                                <span className="bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400 text-xs font-bold px-2 py-0.5 rounded-full">&lt; 50km</span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                {nearbyEvents.map(e => <EventCard key={e._id} event={e} />)}
                            </div>
                        </div>
                    )}

                    {/* Explore */}
                    {otherEvents.length > 0 && (
                        <div>
                            <div className="flex items-center gap-2 mb-4">
                                <h2 className="text-2xl font-black text-gray-800 dark:text-gray-100">Statewide Events</h2>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                {otherEvents.map(e => <EventCard key={e._id} event={e} />)}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default EventListPage;
