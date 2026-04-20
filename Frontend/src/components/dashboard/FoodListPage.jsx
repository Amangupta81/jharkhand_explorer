import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Utensils, MapPin, Star, Clock, Phone, Search,
    SlidersHorizontal, X, ChevronLeft, ChevronRight,
    CalendarDays, Users, FileText, CheckCircle, Filter
} from 'lucide-react';
import FoodAIAssistant from './FoodAIAssistant';

// ── Haversine ─────────────────────────────────────────────────────────────────
const haversine = (lat1, lng1, lat2, lng2) => {
    if (!lat1 || !lng1 || !lat2 || !lng2) return null;
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lng2 - lng1) * Math.PI) / 180;
    const a = Math.sin(dLat / 2) ** 2 +
        Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
    return (R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1);
};

// ── Price label ───────────────────────────────────────────────────────────────
const priceLevelLabel = (lvl) => ['₹', '₹₹', '₹₹₹'][((lvl || 1) - 1)];

// ── Category color ────────────────────────────────────────────────────────────
const categoryColor = (cat) => {
    const map = {
        'Veg': 'bg-green-500/10 text-green-400 border-green-500/30',
        'Non-Veg': 'bg-red-500/10 text-red-400 border-red-500/30',
        'Vegan': 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
        'Jain': 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30',
        'High-Protein': 'bg-blue-500/10 text-blue-400 border-blue-500/30',
    };
    return map[cat] || 'bg-gray-500/10 text-gray-400 border-gray-500/30';
};

// ── Skeleton Card ─────────────────────────────────────────────────────────────
const SkeletonCard = () => (
    <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100 animate-pulse">
        <div className="h-52 bg-gray-200" />
        <div className="p-5 space-y-3">
            <div className="h-5 bg-gray-200 rounded-lg w-3/4" />
            <div className="h-4 bg-gray-200 rounded-lg w-1/2" />
            <div className="h-4 bg-gray-200 rounded-lg w-2/3" />
            <div className="flex gap-2 pt-2">
                <div className="h-9 bg-gray-200 rounded-xl flex-1" />
                <div className="h-9 bg-gray-200 rounded-xl flex-1" />
            </div>
        </div>
    </div>
);

// ── Image carousel for restaurant cards ───────────────────────────────────────
const RestaurantImageCarousel = ({ images, name }) => {
    const [cur, setCur] = useState(0);
    const imgs = images?.length ? images : [];
    const fallback = 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&q=80';

    const imgSrc = (src) => {
        if (!src) return fallback;
        return src.startsWith('http') ? src : `http://localhost:5000${src}`;
    };

    return (
        <div className="relative h-52 overflow-hidden bg-gray-100 group">
            <img
                src={imgs.length ? imgSrc(imgs[cur]) : fallback}
                alt={name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            {imgs.length > 1 && (
                <>
                    <button onClick={e => { e.stopPropagation(); setCur(c => (c - 1 + imgs.length) % imgs.length); }}
                        className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-10">
                        <ChevronLeft size={16} />
                    </button>
                    <button onClick={e => { e.stopPropagation(); setCur(c => (c + 1) % imgs.length); }}
                        className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-10">
                        <ChevronRight size={16} />
                    </button>
                    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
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

// ── Menu Dish Card ────────────────────────────────────────────────────────────
const DishCard = ({ dish }) => (
    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl border border-gray-100">
        {dish.image ? (
            <img src={`http://localhost:5000${dish.image}`} alt={dish.dishName}
                className="w-12 h-12 rounded-lg object-cover shrink-0" />
        ) : (
            <div className="w-12 h-12 rounded-lg bg-orange-100 flex items-center justify-center text-xl shrink-0">🍽️</div>
        )}
        <div className="flex-1 min-w-0">
            <p className="font-semibold text-gray-800 text-sm truncate">{dish.dishName}</p>
            <p className="text-xs text-gray-500 truncate">{dish.description || dish.category}</p>
        </div>
        <div className="text-right shrink-0">
            <p className="font-bold text-emerald-600 text-sm">₹{dish.price}</p>
            <span className={`text-xs px-1.5 py-0.5 rounded-full border ${categoryColor(dish.category)}`}>{dish.category}</span>
        </div>
    </div>
);

// ── Book Table Modal ──────────────────────────────────────────────────────────
const BookTableModal = ({ restaurant, onClose, userLocation }) => {
    const [form, setForm] = useState({
        userName: '', userPhone: '', date: '', time: '', guests: 2, note: ''
    });
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(null);

    const today = new Date().toISOString().split('T')[0];

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await fetch('/api/food/book-table', {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ restaurantId: restaurant._id, ...form }),
            });
            const data = await res.json();
            if (data.success) {
                setSuccess(data.bookingRef);
            } else {
                alert(data.message || 'Booking failed. Please try again.');
            }
        } catch {
            alert('Connection error. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[70] flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden"
            >
                {/* Header */}
                <div className="bg-gradient-to-r from-orange-600 to-amber-500 p-5 flex justify-between items-center">
                    <div>
                        <h3 className="text-white font-bold text-lg">Book a Table</h3>
                        <p className="text-orange-100 text-sm">{restaurant.restaurantName}</p>
                    </div>
                    <button onClick={onClose} className="p-1.5 bg-white/20 rounded-full hover:bg-white/30 text-white transition-colors">
                        <X size={18} />
                    </button>
                </div>

                <div className="p-6">
                    {success ? (
                        <div className="text-center py-6">
                            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <CheckCircle size={32} className="text-emerald-600" />
                            </div>
                            <h4 className="text-xl font-bold text-gray-900 mb-2">Booking Confirmed!</h4>
                            <p className="text-gray-500 mb-4">Your reservation request has been sent to the restaurant.</p>
                            <div className="bg-orange-50 border border-orange-100 rounded-2xl p-4 mb-6">
                                <p className="text-xs text-gray-500 mb-1">Booking Reference</p>
                                <p className="text-2xl font-black text-orange-600 tracking-widest">{success}</p>
                            </div>
                            <p className="text-xs text-gray-400">You'll hear back once the restaurant confirms. Check your bookings in the platform.</p>
                            <button onClick={onClose} className="mt-4 w-full py-3 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl transition-colors">Done</button>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-xs text-gray-500 font-semibold uppercase tracking-wide">Your Name *</label>
                                    <input required value={form.userName} onChange={e => setForm(p => ({ ...p, userName: e.target.value }))}
                                        placeholder="Full name"
                                        className="w-full border border-gray-200 focus:border-orange-400 focus:ring-2 focus:ring-orange-100 rounded-xl px-3 py-2.5 text-sm mt-1 outline-none transition-all" />
                                </div>
                                <div>
                                    <label className="text-xs text-gray-500 font-semibold uppercase tracking-wide">Phone</label>
                                    <input value={form.userPhone} onChange={e => setForm(p => ({ ...p, userPhone: e.target.value }))}
                                        placeholder="+91 ..."
                                        className="w-full border border-gray-200 focus:border-orange-400 focus:ring-2 focus:ring-orange-100 rounded-xl px-3 py-2.5 text-sm mt-1 outline-none transition-all" />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-xs text-gray-500 font-semibold uppercase tracking-wide flex items-center gap-1"><CalendarDays size={11} /> Date *</label>
                                    <input required type="date" min={today} value={form.date}
                                        onChange={e => setForm(p => ({ ...p, date: e.target.value }))}
                                        className="w-full border border-gray-200 focus:border-orange-400 focus:ring-2 focus:ring-orange-100 rounded-xl px-3 py-2.5 text-sm mt-1 outline-none" />
                                </div>
                                <div>
                                    <label className="text-xs text-gray-500 font-semibold uppercase tracking-wide flex items-center gap-1"><Clock size={11} /> Time *</label>
                                    <input required type="time" value={form.time}
                                        onChange={e => setForm(p => ({ ...p, time: e.target.value }))}
                                        className="w-full border border-gray-200 focus:border-orange-400 focus:ring-2 focus:ring-orange-100 rounded-xl px-3 py-2.5 text-sm mt-1 outline-none" />
                                </div>
                            </div>
                            <div>
                                <label className="text-xs text-gray-500 font-semibold uppercase tracking-wide flex items-center gap-1"><Users size={11} /> Guests *</label>
                                <div className="flex items-center gap-3 mt-1">
                                    <button type="button" onClick={() => setForm(p => ({ ...p, guests: Math.max(1, p.guests - 1) }))}
                                        className="w-9 h-9 rounded-full border border-gray-200 hover:border-orange-400 flex items-center justify-center text-gray-600 font-bold transition-colors">−</button>
                                    <span className="text-lg font-bold text-gray-800 w-8 text-center">{form.guests}</span>
                                    <button type="button" onClick={() => setForm(p => ({ ...p, guests: Math.min(20, p.guests + 1) }))}
                                        className="w-9 h-9 rounded-full border border-gray-200 hover:border-orange-400 flex items-center justify-center text-gray-600 font-bold transition-colors">+</button>
                                </div>
                            </div>
                            <div>
                                <label className="text-xs text-gray-500 font-semibold uppercase tracking-wide flex items-center gap-1"><FileText size={11} /> Special Note</label>
                                <textarea value={form.note} onChange={e => setForm(p => ({ ...p, note: e.target.value }))}
                                    rows={2} placeholder="Any dietary requirements, occasion details..."
                                    className="w-full border border-gray-200 focus:border-orange-400 focus:ring-2 focus:ring-orange-100 rounded-xl px-3 py-2.5 text-sm mt-1 outline-none resize-none" />
                            </div>
                            <button type="submit" disabled={loading}
                                className="w-full py-3.5 bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 disabled:from-gray-300 disabled:to-gray-300 text-white font-bold rounded-xl transition-all shadow-lg shadow-orange-500/20 text-sm">
                                {loading ? 'Submitting...' : '🍽️ Request Table Booking'}
                            </button>
                            <p className="text-xs text-gray-400 text-center">The restaurant will confirm your booking shortly.</p>
                        </form>
                    )}
                </div>
            </motion.div>
        </div>
    );
};

// ── Menu Modal ────────────────────────────────────────────────────────────────
const MenuModal = ({ restaurant, onClose, onBook }) => (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[70] flex items-center justify-center p-4">
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl w-full max-w-lg shadow-2xl max-h-[85vh] flex flex-col overflow-hidden"
        >
            <div className="bg-gradient-to-r from-amber-600 to-orange-500 p-5 flex justify-between items-center shrink-0">
                <div>
                    <h3 className="text-white font-bold text-lg">{restaurant.restaurantName}</h3>
                    <div className="flex items-center gap-3 mt-1">
                        {restaurant.rating && (
                            <span className="flex items-center gap-1 text-orange-100 text-sm">
                                <Star size={12} className="fill-current" /> {restaurant.rating}
                            </span>
                        )}
                        <span className="text-orange-100 text-sm">{priceLevelLabel(restaurant.priceLevel)}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${restaurant.openNow === true
                                ? 'bg-emerald-500/30 text-emerald-100'
                                : restaurant.openNow === false
                                    ? 'bg-red-500/30 text-red-100'
                                    : 'bg-white/20 text-white'
                            }`}>
                            {restaurant.openNow === true ? '🟢 Open' : restaurant.openNow === false ? '🔴 Closed' : '🕐 Hours N/A'}
                        </span>
                    </div>
                </div>
                <button onClick={onClose} className="p-1.5 bg-white/20 rounded-full hover:bg-white/30 text-white transition-colors">
                    <X size={18} />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
                {restaurant.address && (
                    <div className="flex items-start gap-2 text-sm text-gray-500 mb-4 bg-gray-50 rounded-xl p-3">
                        <MapPin size={14} className="text-orange-400 shrink-0 mt-0.5" />
                        <span>{restaurant.address}</span>
                    </div>
                )}
                {restaurant.description && (
                    <p className="text-sm text-gray-600 mb-5 italic">{restaurant.description}</p>
                )}

                <h4 className="font-bold text-gray-900 mb-3 text-sm uppercase tracking-wide">Menu</h4>
                {restaurant.menuItems?.length > 0 ? (
                    <div className="space-y-2.5">
                        {restaurant.menuItems.map(dish => <DishCard key={dish._id} dish={dish} />)}
                    </div>
                ) : (
                    <div className="text-center py-8 text-gray-400">
                        <Utensils size={32} className="mx-auto mb-2 opacity-30" />
                        <p className="text-sm">Menu details coming soon!</p>
                    </div>
                )}
            </div>

            <div className="p-4 border-t border-gray-100 shrink-0">
                <button onClick={onBook}
                    className="w-full py-3.5 bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-white font-bold rounded-xl transition-all shadow-lg shadow-orange-500/20 text-sm">
                    📅 Book a Table
                </button>
            </div>
        </motion.div>
    </div>
);

// ── Restaurant Card ───────────────────────────────────────────────────────────
const RestaurantCard = ({ restaurant, idx, onViewMenu, onBook }) => {
    const openNow = restaurant.openNow;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.06 }}
            className="group bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-xl hover:border-orange-100 hover:-translate-y-1.5 transition-all duration-300 flex flex-col"
        >
            {/* Image */}
            <div className="relative">
                <RestaurantImageCarousel images={restaurant.images} name={restaurant.restaurantName} />

                {/* Open/Closed badge */}
                <div className={`absolute top-4 left-4 text-xs font-bold px-3 py-1.5 rounded-full backdrop-blur-md shadow ${openNow === true
                        ? 'bg-emerald-600/90 text-white'
                        : openNow === false
                            ? 'bg-red-600/90 text-white'
                            : 'bg-gray-700/80 text-gray-200'
                    }`}>
                    {openNow === true ? '🟢 Open Now' : openNow === false ? '🔴 Closed' : '🕐 Hours N/A'}
                </div>

                {/* Price level */}
                <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md text-white text-sm font-bold px-3 py-1.5 rounded-full">
                    {priceLevelLabel(restaurant.priceLevel)}
                </div>

                {/* Rating */}
                {restaurant.rating && (
                    <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-md text-white text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1">
                        <Star size={13} className="text-amber-400 fill-amber-400" /> {restaurant.rating}
                    </div>
                )}
            </div>

            {/* Content */}
            <div className="p-5 flex flex-col flex-1">
                <h3 className="text-lg font-bold text-gray-900 mb-1 group-hover:text-orange-600 transition-colors leading-tight">
                    {restaurant.restaurantName}
                </h3>

                {/* Address / distance */}
                {(restaurant.distKm || restaurant.address) && (
                    <div className="flex items-center gap-1.5 text-sm text-gray-500 mb-2">
                        <MapPin size={13} className="text-orange-400 shrink-0" />
                        {restaurant.distKm
                            ? <span className="font-semibold text-emerald-600">📍 {restaurant.distKm} km away</span>
                            : <span className="line-clamp-1">{restaurant.address}</span>
                        }
                    </div>
                )}

                {/* Open hours */}
                {restaurant.openHours && (
                    <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-3">
                        <Clock size={12} /> {restaurant.openHours.open} – {restaurant.openHours.close}
                    </div>
                )}

                {/* Cuisine chips */}
                {restaurant.cuisineTypes?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-3">
                        {restaurant.cuisineTypes.map(c => (
                            <span key={c} className="text-xs px-2.5 py-1 bg-orange-50 text-orange-700 border border-orange-100 rounded-full font-medium">
                                {c}
                            </span>
                        ))}
                    </div>
                )}

                {/* Description */}
                {restaurant.description && (
                    <p className="text-sm text-gray-500 line-clamp-2 mb-3">{restaurant.description}</p>
                )}

                {/* Menu count */}
                {restaurant.menuItems?.length > 0 && (
                    <p className="text-xs text-gray-400 mb-4">🍽️ {restaurant.menuItems.length} menu item{restaurant.menuItems.length > 1 ? 's' : ''}</p>
                )}

                {/* Action buttons */}
                <div className="flex gap-2 mt-auto pt-3 border-t border-gray-100">
                    <button
                        onClick={onViewMenu}
                        className="flex-1 py-2.5 border-2 border-orange-200 text-orange-600 hover:bg-orange-50 font-semibold text-sm rounded-xl transition-all">
                        View Menu
                    </button>
                    <button
                        onClick={onBook}
                        className="flex-1 py-2.5 bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-white font-semibold text-sm rounded-xl transition-all shadow-md shadow-orange-500/20">
                        Book Table
                    </button>
                </div>
            </div>
        </motion.div>
    );
};

// ── All Cuisines ──────────────────────────────────────────────────────────────
const ALL_CUISINES = ['All', 'Punjabi', 'South Indian', 'Street Food', 'Chinese', 'Continental', 'Local / Tribal', 'Fast Food', 'Mughlai'];
const SORT_OPTIONS = [
    { value: 'distance', label: '📍 Nearest First' },
    { value: 'rating', label: '⭐ Highest Rated' },
];

// ── Main Page ─────────────────────────────────────────────────────────────────
const FoodListPage = () => {
    const [restaurants, setRestaurants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [userLocation, setUserLocation] = useState(null);
    const [search, setSearch] = useState('');
    const [selectedCuisine, setSelectedCuisine] = useState('All');
    const [dietFilter, setDietFilter] = useState('All');
    const [priceFilter, setPriceFilter] = useState(0);
    const [sortBy, setSortBy] = useState('distance');
    const [showFilters, setShowFilters] = useState(false);

    const [menuModal, setMenuModal] = useState(null);   // restaurant obj
    const [bookModal, setBookModal] = useState(null);   // restaurant obj

    // ── Geolocation ──────────────────────────────────────────────────────────
    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                p => setUserLocation({ lat: p.coords.latitude, lng: p.coords.longitude }),
                () => { }
            );
        }
    }, []);

    // ── Fetch restaurants ─────────────────────────────────────────────────────
    const fetchRestaurants = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({ sort: sortBy });
            if (userLocation) {
                params.append('lat', userLocation.lat);
                params.append('lng', userLocation.lng);
            }
            if (selectedCuisine !== 'All') params.append('cuisine', selectedCuisine);
            if (priceFilter > 0) params.append('priceLevel', priceFilter);

            const res = await fetch(`/api/food/restaurants?${params.toString()}`);
            const data = await res.json();
            if (data.success) setRestaurants(data.restaurants);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [userLocation, selectedCuisine, priceFilter, sortBy]);

    useEffect(() => { fetchRestaurants(); }, [fetchRestaurants]);

    // ── Client-side filter by search + diet ──────────────────────────────────
    const filtered = restaurants.filter(r => {
        const s = search.toLowerCase();
        const matchSearch = !s ||
            r.restaurantName?.toLowerCase().includes(s) ||
            r.address?.toLowerCase().includes(s) ||
            r.cuisineTypes?.some(c => c.toLowerCase().includes(s));

        const matchDiet = dietFilter === 'All' ||
            r.menuItems?.some(m => m.category === dietFilter);

        return matchSearch && matchDiet;
    });

    const DIET_OPTIONS = ['All', 'Veg', 'Non-Veg', 'Vegan', 'Jain', 'High-Protein'];

    return (
        <div className="p-4 sm:p-8 max-w-7xl mx-auto space-y-8">

            {/* ── Hero Section ─────────────────────────────────────────────── */}
            <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-orange-900 via-amber-900 to-stone-900 border border-orange-900/50 shadow-2xl p-8 sm:p-10"
            >
                <div className="absolute top-0 right-0 opacity-10 text-[200px] leading-none select-none pointer-events-none">🍛</div>
                <div className="absolute bottom-0 left-0 opacity-5 text-[150px] leading-none select-none pointer-events-none">🍜</div>

                <div className="relative z-10 max-w-2xl">
                    <div className="flex items-center gap-2 mb-4 bg-white/10 w-fit px-3 py-1.5 rounded-full text-orange-200 text-sm font-medium border border-white/10 backdrop-blur-md">
                        <Utensils size={15} />
                        <span>Food & Restaurant Discovery</span>
                        {userLocation && (
                            <span className="ml-1 flex items-center gap-1 text-emerald-300 text-xs">
                                <MapPin size={11} /> Location detected
                            </span>
                        )}
                    </div>

                    <h1 className="text-3xl sm:text-5xl font-bold text-white mb-4 tracking-tight">
                        Taste Jharkhand's<br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-amber-300">
                            Best Flavours 🍽️
                        </span>
                    </h1>
                    <p className="text-orange-100/70 text-lg mb-8">
                        Discover local restaurants, explore menus, and book tables — powered by AI.
                    </p>

                    {/* Search bar */}
                    <div className="flex gap-3 flex-col sm:flex-row">
                        <div className="relative flex-1">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                            <input
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                placeholder="Search restaurants, cuisines, dishes..."
                                className="w-full bg-white/10 backdrop-blur-md border border-white/20 text-white placeholder-white/50 rounded-2xl py-3.5 pl-11 pr-4 outline-none focus:border-orange-400/60 transition-colors"
                            />
                        </div>
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className={`flex items-center gap-2 px-5 py-3.5 rounded-2xl font-semibold transition-all shrink-0 ${showFilters ? 'bg-orange-500 text-white' : 'bg-white/10 border border-white/20 text-white hover:bg-white/20'
                                }`}>
                            <SlidersHorizontal size={18} /> Filters
                        </button>
                    </div>

                    {/* Filter panel */}
                    <AnimatePresence>
                        {showFilters && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="mt-4 space-y-4 overflow-hidden"
                            >
                                {/* Diet filter */}
                                <div className="flex flex-wrap gap-2">
                                    <span className="text-orange-200 text-xs font-semibold self-center mr-1">Diet:</span>
                                    {DIET_OPTIONS.map(d => (
                                        <button key={d} onClick={() => setDietFilter(d)}
                                            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${dietFilter === d
                                                    ? 'bg-orange-500 text-white'
                                                    : 'bg-white/10 border border-white/20 text-white hover:bg-white/20'
                                                }`}>{d}</button>
                                    ))}
                                </div>

                                {/* Price filter */}
                                <div className="flex flex-wrap gap-2">
                                    <span className="text-orange-200 text-xs font-semibold self-center mr-1">Price:</span>
                                    {[{ v: 0, l: 'All' }, { v: 1, l: '₹' }, { v: 2, l: '₹₹' }, { v: 3, l: '₹₹₹' }].map(p => (
                                        <button key={p.v} onClick={() => setPriceFilter(p.v)}
                                            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${priceFilter === p.v
                                                    ? 'bg-orange-500 text-white'
                                                    : 'bg-white/10 border border-white/20 text-white hover:bg-white/20'
                                                }`}>{p.l}</button>
                                    ))}
                                </div>

                                {/* Sort */}
                                <div className="flex flex-wrap gap-2">
                                    <span className="text-orange-200 text-xs font-semibold self-center mr-1">Sort:</span>
                                    {SORT_OPTIONS.map(s => (
                                        <button key={s.value} onClick={() => setSortBy(s.value)}
                                            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${sortBy === s.value
                                                    ? 'bg-orange-500 text-white'
                                                    : 'bg-white/10 border border-white/20 text-white hover:bg-white/20'
                                                }`}>{s.label}</button>
                                    ))}
                                    {(dietFilter !== 'All' || priceFilter > 0 || search) && (
                                        <button onClick={() => { setDietFilter('All'); setPriceFilter(0); setSearch(''); }}
                                            className="flex items-center gap-1 px-3 py-1.5 bg-red-500/20 border border-red-400/30 text-red-300 rounded-full text-xs font-semibold hover:bg-red-500/30 transition-all">
                                            <X size={12} /> Clear
                                        </button>
                                    )}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </motion.section>

            {/* ── Cuisine Filter Tabs ────────────────────────────────────────── */}
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                {ALL_CUISINES.map(c => (
                    <button key={c} onClick={() => setSelectedCuisine(c)}
                        className={`px-5 py-2 rounded-full text-sm font-semibold transition-all whitespace-nowrap ${selectedCuisine === c
                                ? 'bg-orange-600 text-white shadow-md shadow-orange-500/30'
                                : 'bg-white text-gray-600 border border-gray-200 hover:border-orange-200 hover:text-orange-600'
                            }`}>{c}</button>
                ))}
            </div>

            {/* ── Results info ───────────────────────────────────────────────── */}
            <div className="flex items-center justify-between">
                <p className="text-gray-500 text-sm font-medium">
                    {loading ? 'Discovering restaurants...' : (
                        <>
                            <span className="text-gray-900 font-bold">{filtered.length}</span>
                            {' '}restaurant{filtered.length !== 1 ? 's' : ''} found
                            {userLocation && <span className="text-emerald-600 ml-1">· sorted by distance</span>}
                        </>
                    )}
                </p>
                <button onClick={fetchRestaurants} className="text-sm text-orange-500 hover:text-orange-600 font-semibold flex items-center gap-1 transition-colors">
                    ↻ Refresh
                </button>
            </div>

            {/* ── AI Banner ─────────────────────────────────────────────────── */}
            <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-gradient-to-r from-amber-50 to-orange-50 border border-orange-100 rounded-2xl p-4 flex items-center justify-between gap-4"
            >
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center text-xl">🍴</div>
                    <div>
                        <p className="font-bold text-gray-800 text-sm">AI Food Assistant Active</p>
                        <p className="text-xs text-gray-500">Ask me "Show vegetarian options" or "Best rated near me"</p>
                    </div>
                </div>
                <div className="text-orange-400 text-xs font-semibold shrink-0 flex items-center gap-1">
                    <span className="w-2 h-2 bg-orange-400 rounded-full animate-pulse" />
                    Powered by Gemini
                </div>
            </motion.div>

            {/* ── Restaurant Grid ────────────────────────────────────────────── */}
            {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3, 4, 5, 6].map(n => <SkeletonCard key={n} />)}
                </div>
            ) : filtered.length === 0 ? (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center justify-center py-24 text-gray-400"
                >
                    <div className="text-6xl mb-4">🍽️</div>
                    <p className="text-xl font-bold text-gray-600">No restaurants found</p>
                    <p className="text-sm mt-2 text-center max-w-sm">
                        {restaurants.length === 0
                            ? 'Food vendors haven\'t set up their restaurant profiles yet. Check back soon!'
                            : 'Try adjusting your search or filters.'}
                    </p>
                    {(search || selectedCuisine !== 'All' || dietFilter !== 'All' || priceFilter > 0) && (
                        <button onClick={() => { setSearch(''); setSelectedCuisine('All'); setDietFilter('All'); setPriceFilter(0); }}
                            className="mt-4 px-6 py-2.5 bg-orange-600 text-white rounded-xl font-semibold hover:bg-orange-700 transition-colors">
                            Clear Filters
                        </button>
                    )}
                </motion.div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    <AnimatePresence>
                        {filtered.map((r, idx) => (
                            <RestaurantCard
                                key={r._id}
                                restaurant={r}
                                idx={idx}
                                onViewMenu={() => setMenuModal(r)}
                                onBook={() => setBookModal(r)}
                            />
                        ))}
                    </AnimatePresence>
                </div>
            )}

            {/* ── Modals ────────────────────────────────────────────────────── */}
            <AnimatePresence>
                {menuModal && (
                    <MenuModal
                        restaurant={menuModal}
                        onClose={() => setMenuModal(null)}
                        onBook={() => { setBookModal(menuModal); setMenuModal(null); }}
                    />
                )}
            </AnimatePresence>

            <AnimatePresence>
                {bookModal && (
                    <BookTableModal
                        restaurant={bookModal}
                        userLocation={userLocation}
                        onClose={() => setBookModal(null)}
                    />
                )}
            </AnimatePresence>

            {/* ── AI Food Assistant ─────────────────────────────────────────── */}
            <FoodAIAssistant restaurants={restaurants} userLocation={userLocation} />
        </div>
    );
};

export default FoodListPage;
