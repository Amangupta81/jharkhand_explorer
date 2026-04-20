import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
    MapPin, Search, Wifi, Car, Utensils, Zap, Star,
    BedDouble, IndianRupee, ChevronLeft, ChevronRight, SlidersHorizontal, X
} from 'lucide-react';

// ── Haversine ─────────────────────────────────────────────────────────────────
const haversine = (lat1, lng1, lat2, lng2) => {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lng2 - lng1) * Math.PI) / 180;
    const a = Math.sin(dLat / 2) ** 2 +
        Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
    return (R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1);
};

// ── Mini Carousel ─────────────────────────────────────────────────────────────
const MiniCarousel = ({ images, title }) => {
    const [cur, setCur] = useState(0);
    const timerRef = useRef(null);
    const imgs = images?.length ? images : [''];

    useEffect(() => {
        if (imgs.length <= 1) return;
        timerRef.current = setInterval(() => setCur(c => (c + 1) % imgs.length), 6000);
        return () => clearInterval(timerRef.current);
    }, [imgs.length]);

    const imgSrc = (src) => {
        if (!src) return 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=600&q=80';
        return src.startsWith('http') ? src : `http://localhost:5000${src}`;
    };

    return (
        <div className="relative h-56 overflow-hidden bg-gray-200 group">
            {imgs.map((src, i) => (
                <img key={i} src={imgSrc(src)} alt={title}
                    className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${i === cur ? 'opacity-100' : 'opacity-0'}`} />
            ))}
            {imgs.length > 1 && (
                <>
                    <button onClick={e => { e.stopPropagation(); setCur(c => (c - 1 + imgs.length) % imgs.length); }}
                        className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                        <ChevronLeft size={16} />
                    </button>
                    <button onClick={e => { e.stopPropagation(); setCur(c => (c + 1) % imgs.length); }}
                        className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                        <ChevronRight size={16} />
                    </button>
                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1">
                        {imgs.map((_, i) => (
                            <button key={i} onClick={e => { e.stopPropagation(); setCur(i); }}
                                className={`rounded-full transition-all ${i === cur ? 'w-4 h-1.5 bg-white' : 'w-1.5 h-1.5 bg-white/50'}`} />
                        ))}
                    </div>
                </>
            )}
        </div>
    );
};

// ── Amenity Chip ──────────────────────────────────────────────────────────────
const amenityIcon = (name) => {
    const map = { WiFi: <Wifi size={12} />, AC: <Zap size={12} />, Parking: <Car size={12} />, Food: <Utensils size={12} /> };
    return map[name] || null;
};

const HomestayListPage = () => {
    const navigate = useNavigate();
    const [homestays, setHomestays] = useState([]);
    const [loading, setLoading] = useState(true);
    const [userLocation, setUserLocation] = useState(null);
    const [search, setSearch] = useState('');
    const [showFilters, setShowFilters] = useState(false);
    const [maxPrice, setMaxPrice] = useState('');
    const [filterAmenity, setFilterAmenity] = useState('');

    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                p => setUserLocation({ lat: p.coords.latitude, lng: p.coords.longitude }),
                () => { }
            );
        }
    }, []);

    const fetchHomestays = useCallback(async () => {
        try {
            setLoading(true);
            const params = userLocation ? `?lat=${userLocation.lat}&lng=${userLocation.lng}` : '';
            const res = await fetch(`/api/homestay${params}`);
            const data = await res.json();
            if (data.success) setHomestays(data.homestays);
        } catch (e) { console.error(e); }
        finally { setLoading(false); }
    }, [userLocation]);

    useEffect(() => { fetchHomestays(); }, [fetchHomestays]);

    const filtered = homestays.filter(h => {
        const s = search.toLowerCase();
        const matchSearch = !s || h.title?.toLowerCase().includes(s) || h.location?.address?.toLowerCase().includes(s);
        const matchPrice = !maxPrice || h.pricePerNight <= Number(maxPrice);
        const matchAmenity = !filterAmenity || h.amenities?.includes(filterAmenity);
        return matchSearch && matchPrice && matchAmenity;
    });

    return (
        <div className="p-4 sm:p-8 max-w-7xl mx-auto space-y-6">
            {/* Hero Section */}
            <motion.section
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-900 via-purple-900 to-slate-900 border border-indigo-900/50 shadow-2xl p-8 sm:p-10"
            >
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute top-4 right-4 w-64 h-64 bg-purple-500 rounded-full blur-3xl" />
                    <div className="absolute bottom-0 left-8 w-48 h-48 bg-indigo-500 rounded-full blur-2xl" />
                </div>
                <div className="relative z-10">
                    <p className="text-indigo-300 text-sm font-semibold mb-2 flex items-center gap-2">
                        <BedDouble size={16} /> HOMESTAYS IN JHARKHAND
                    </p>
                    <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2 tracking-tight">
                        Find Your Perfect Home Away
                    </h1>
                    <p className="text-indigo-200/70 mb-6">Authentic stays curated by local vendors across Jharkhand</p>

                    {/* Search Bar */}
                    <div className="flex gap-3 flex-col sm:flex-row">
                        <div className="relative flex-1">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                            <input
                                value={search} onChange={e => setSearch(e.target.value)}
                                placeholder="Search by name or location..."
                                className="w-full bg-white/10 backdrop-blur-md border border-white/20 text-white placeholder-white/50 rounded-2xl py-3 pl-11 pr-4 outline-none focus:border-white/40 transition-colors"
                            />
                        </div>
                        <button onClick={() => setShowFilters(!showFilters)}
                            className={`flex items-center gap-2 px-5 py-3 rounded-2xl font-semibold transition-all ${showFilters ? 'bg-white text-indigo-900' : 'bg-white/10 border border-white/20 text-white hover:bg-white/20'}`}>
                            <SlidersHorizontal size={18} /> Filters
                        </button>
                    </div>

                    {/* Filters */}
                    <AnimatePresence>
                        {showFilters && (
                            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                                className="mt-4 flex flex-wrap gap-3 overflow-hidden">
                                <input type="number" value={maxPrice} onChange={e => setMaxPrice(e.target.value)}
                                    placeholder="Max price/night (₹)"
                                    className="bg-white/10 border border-white/20 rounded-xl px-4 py-2 text-white placeholder-white/50 outline-none focus:border-white/40 text-sm w-44" />
                                <select value={filterAmenity} onChange={e => setFilterAmenity(e.target.value)}
                                    className="bg-white/10 border border-white/20 rounded-xl px-4 py-2 text-white outline-none focus:border-white/40 text-sm">
                                    <option value="">All Amenities</option>
                                    {['WiFi', 'AC', 'Parking', 'Food', 'Geyser', 'TV'].map(a => (
                                        <option key={a} value={a} className="bg-slate-800">{a}</option>
                                    ))}
                                </select>
                                <button onClick={() => { setMaxPrice(''); setFilterAmenity(''); setSearch(''); }}
                                    className="flex items-center gap-1.5 bg-white/10 border border-white/20 text-white px-4 py-2 rounded-xl text-sm hover:bg-white/20 transition-colors">
                                    <X size={14} /> Clear
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </motion.section>

            {/* Stats Row */}
            <div className="flex items-center justify-between">
                <p className="text-gray-600 text-sm font-medium">
                    {loading ? 'Loading...' : `${filtered.length} homestay${filtered.length !== 1 ? 's' : ''} found`}
                    {userLocation && <span className="text-emerald-600 ml-1">· with distance</span>}
                </p>
            </div>

            {/* Cards Grid */}
            {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3, 4, 5, 6].map(n => (
                        <div key={n} className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100 animate-pulse">
                            <div className="h-56 bg-gray-200" />
                            <div className="p-5 space-y-3">
                                <div className="h-5 bg-gray-200 rounded w-3/4" />
                                <div className="h-4 bg-gray-200 rounded w-1/2" />
                                <div className="h-4 bg-gray-200 rounded w-2/3" />
                            </div>
                        </div>
                    ))}
                </div>
            ) : filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-24 text-gray-400">
                    <BedDouble size={56} className="mb-4 opacity-30" />
                    <p className="text-lg font-semibold">No homestays found</p>
                    <p className="text-sm mt-1">Try adjusting your search or filters</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    <AnimatePresence>
                        {filtered.map((h, idx) => {
                            const available = h.availableRooms ?? (h.totalRooms - h.bookedRooms);
                            const isAvailable = available > 0;

                            const dist = userLocation && h.location?.latitude && h.location?.longitude
                                ? haversine(userLocation.lat, userLocation.lng, h.location.latitude, h.location.longitude)
                                : h.distanceKm;

                            return (
                                <motion.div
                                    key={h._id}
                                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.05 }}
                                    onClick={() => navigate(`/dashboard/homestays/${h._id}`)}
                                    className="group bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-xl hover:border-indigo-100 hover:-translate-y-1.5 transition-all duration-300 cursor-pointer"
                                >
                                    <div className="relative">
                                        <MiniCarousel images={h.images} title={h.title} />
                                        {/* Availability Badge */}
                                        <div className={`absolute top-4 left-4 text-xs font-bold px-3 py-1.5 rounded-full backdrop-blur-md shadow ${isAvailable ? 'bg-emerald-500/90 text-white' : 'bg-red-500/90 text-white'}`}>
                                            {isAvailable ? `✅ ${available} Room${available !== 1 ? 's' : ''} Free` : '❌ Fully Booked'}
                                        </div>
                                        {/* Price Badge */}
                                        <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md text-white text-sm font-bold px-3 py-1.5 rounded-full">
                                            ₹{h.pricePerNight?.toLocaleString()}<span className="text-xs font-normal text-gray-300">/night</span>
                                        </div>
                                    </div>

                                    <div className="p-5">
                                        <h3 className="text-lg font-bold text-gray-900 mb-1 group-hover:text-indigo-700 transition-colors leading-tight">
                                            {h.title}
                                        </h3>

                                        <div className="flex items-center gap-1.5 text-sm text-gray-500 mb-3">
                                            <MapPin size={14} className="text-indigo-400 shrink-0" />
                                            <span className="line-clamp-1">{h.location?.address}</span>
                                        </div>

                                        {dist !== null && (
                                            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-100 px-3 py-1.5 rounded-full mb-3">
                                                <MapPin size={12} /> 📍 {dist} km away from you
                                            </div>
                                        )}

                                        {h.description && (
                                            <p className="text-sm text-gray-500 mb-3 line-clamp-2">{h.description}</p>
                                        )}

                                        {/* Amenities */}
                                        {h.amenities?.length > 0 && (
                                            <div className="flex flex-wrap gap-1.5 mb-4">
                                                {h.amenities.slice(0, 4).map(a => (
                                                    <span key={a} className="inline-flex items-center gap-1 bg-gray-100 text-gray-600 text-xs px-2.5 py-1 rounded-full font-medium">
                                                        {amenityIcon(a)} {a}
                                                    </span>
                                                ))}
                                                {h.amenities.length > 4 && (
                                                    <span className="bg-gray-100 text-gray-400 text-xs px-2.5 py-1 rounded-full">+{h.amenities.length - 4}</span>
                                                )}
                                            </div>
                                        )}

                                        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                                            <div className="flex items-center gap-1 text-gray-500 text-sm">
                                                <BedDouble size={15} className="text-indigo-400" />
                                                <span>{h.totalRooms} rooms</span>
                                            </div>
                                            <button
                                                onClick={e => { e.stopPropagation(); navigate(`/dashboard/homestays/${h._id}`); }}
                                                disabled={!isAvailable}
                                                className={`px-5 py-2 rounded-xl text-sm font-bold transition-all ${isAvailable ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-500/20' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
                                            >
                                                {isAvailable ? 'Book Now' : 'Unavailable'}
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </AnimatePresence>
                </div>
            )}
        </div>
    );
};

export default HomestayListPage;
