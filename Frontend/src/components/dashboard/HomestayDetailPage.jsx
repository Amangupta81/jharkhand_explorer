import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    MapPin, Phone, BedDouble, IndianRupee, Wifi, Car, Utensils,
    Zap, Star, ChevronLeft, ChevronRight, Calendar, Users, X,
    ArrowLeft, CheckCircle, XCircle, Image, Send, Upload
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

// ── Amenity Icon Map ──────────────────────────────────────────────────────────
const amenityConfig = {
    WiFi: { icon: <Wifi size={18} />, color: 'bg-blue-50 text-blue-600 border-blue-100' },
    AC: { icon: <Zap size={18} />, color: 'bg-cyan-50 text-cyan-600 border-cyan-100' },
    Parking: { icon: <Car size={18} />, color: 'bg-amber-50 text-amber-600 border-amber-100' },
    Food: { icon: <Utensils size={18} />, color: 'bg-orange-50 text-orange-600 border-orange-100' },
    Geyser: { icon: <Zap size={18} />, color: 'bg-red-50 text-red-600 border-red-100' },
    TV: { icon: <Star size={18} />, color: 'bg-purple-50 text-purple-600 border-purple-100' },
};

// ── Star Rating Component ─────────────────────────────────────────────────────
const StarRating = ({ value, onChange, size = 24 }) => (
    <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map(s => (
            <button key={s} type="button" onClick={() => onChange && onChange(s)}
                className={`transition-transform hover:scale-110 ${onChange ? 'cursor-pointer' : 'cursor-default'}`}>
                <Star size={size} className={s <= value ? 'fill-amber-400 text-amber-400' : 'text-gray-300'} />
            </button>
        ))}
    </div>
);

// ── Full Image Carousel ───────────────────────────────────────────────────────
const FullCarousel = ({ images }) => {
    const [cur, setCur] = useState(0);
    const timerRef = useRef(null);
    const imgs = images?.length ? images : [''];

    useEffect(() => {
        if (imgs.length <= 1) return;
        timerRef.current = setInterval(() => setCur(c => (c + 1) % imgs.length), 6500);
        return () => clearInterval(timerRef.current);
    }, [imgs.length]);

    const imgSrc = src => !src ? 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&q=80'
        : src.startsWith('http') ? src : `http://localhost:5000${src}`;

    return (
        <div className="relative h-80 sm:h-96 lg:h-[480px] rounded-3xl overflow-hidden shadow-2xl group">
            {imgs.map((src, i) => (
                <img key={i} src={imgSrc(src)} alt={`slide-${i}`}
                    className={`absolute inset-0 w-full h-full object-cover transition-all duration-1000 ${i === cur ? 'opacity-100 scale-100' : 'opacity-0 scale-105'}`} />
            ))}

            {/* Gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

            {imgs.length > 1 && (
                <>
                    <button onClick={() => setCur(c => (c - 1 + imgs.length) % imgs.length)}
                        className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white rounded-full p-2.5 opacity-0 group-hover:opacity-100 transition-all backdrop-blur-sm">
                        <ChevronLeft size={22} />
                    </button>
                    <button onClick={() => setCur(c => (c + 1) % imgs.length)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white rounded-full p-2.5 opacity-0 group-hover:opacity-100 transition-all backdrop-blur-sm">
                        <ChevronRight size={22} />
                    </button>
                </>
            )}

            {/* Dots */}
            {imgs.length > 1 && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                    {imgs.map((_, i) => (
                        <button key={i} onClick={() => setCur(i)}
                            className={`rounded-full transition-all ${i === cur ? 'w-8 h-2 bg-white' : 'w-2 h-2 bg-white/50'}`} />
                    ))}
                </div>
            )}

            {/* Thumbnail Strip */}
            <div className="absolute bottom-3 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                {imgs.slice(0, 4).map((src, i) => (
                    <button key={i} onClick={() => setCur(i)}
                        className={`w-12 h-10 rounded-lg overflow-hidden border-2 transition-all ${i === cur ? 'border-white' : 'border-transparent opacity-70'}`}>
                        <img src={imgSrc(src)} alt="" className="w-full h-full object-cover" />
                    </button>
                ))}
            </div>

            {/* Counter */}
            <div className="absolute top-4 right-4 bg-black/50 text-white text-xs font-bold px-3 py-1.5 rounded-full backdrop-blur-sm">
                {cur + 1} / {imgs.length}
            </div>
        </div>
    );
};

// ── Main Component ────────────────────────────────────────────────────────────
const HomestayDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [homestay, setHomestay] = useState(null);
    const [feedbacks, setFeedbacks] = useState([]);
    const [avgRating, setAvgRating] = useState(null);
    const [userLocation, setUserLocation] = useState(null);
    const [loading, setLoading] = useState(true);

    // Booking
    const [showBooking, setShowBooking] = useState(false);
    const [bookingForm, setBookingForm] = useState({ checkIn: '', checkOut: '', roomsRequested: 1 });
    const [bookingStatus, setBookingStatus] = useState(null); // 'success' | 'error' | null
    const [bookingMsg, setBookingMsg] = useState('');
    const [bookingLoading, setBookingLoading] = useState(false);

    // Feedback
    const [showFeedback, setShowFeedback] = useState(false);
    const [feedbackForm, setFeedbackForm] = useState({ rating: 0, review: '' });
    const [feedbackImages, setFeedbackImages] = useState([]);
    const [feedbackPreviews, setFeedbackPreviews] = useState([]);
    const [feedbackSubmitting, setFeedbackSubmitting] = useState(false);
    const [feedbackMsg, setFeedbackMsg] = useState('');

    useEffect(() => {
        navigator.geolocation?.getCurrentPosition(
            p => setUserLocation({ lat: p.coords.latitude, lng: p.coords.longitude }),
            () => {}
        );
    }, []);

    useEffect(() => {
        const loadData = async () => {
            try {
                const params = userLocation ? `?lat=${userLocation.lat}&lng=${userLocation.lng}` : '';
                const [hRes, fRes] = await Promise.all([
                    fetch(`/api/homestay/${id}${params}`),
                    fetch(`/api/feedback/${id}`),
                ]);
                const [hData, fData] = await Promise.all([hRes.json(), fRes.json()]);
                if (hData.success) setHomestay(hData.homestay);
                if (fData.success) { setFeedbacks(fData.feedbacks); setAvgRating(fData.avgRating); }
            } catch (e) { console.error(e); }
            finally { setLoading(false); }
        };
        loadData();
    }, [id, userLocation]);

    const handleBooking = async (e) => {
        e.preventDefault();
        setBookingLoading(true);
        setBookingStatus(null);
        try {
            const res = await fetch('/api/booking', {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ homestayId: id, ...bookingForm }),
            });
            const data = await res.json();
            if (data.success) {
                setBookingStatus('success');
                setBookingMsg(data.message);
                setBookingForm({ checkIn: '', checkOut: '', roomsRequested: 1 });
            } else {
                setBookingStatus('error');
                setBookingMsg(data.message || 'Booking failed. Please log in first.');
            }
        } catch {
            setBookingStatus('error');
            setBookingMsg('Network error. Please try again.');
        } finally {
            setBookingLoading(false);
        }
    };

    const handleFeedbackImageChange = (e) => {
        const files = Array.from(e.target.files).slice(0, 2 - feedbackImages.length);
        setFeedbackImages(prev => [...prev, ...files].slice(0, 2));
        setFeedbackPreviews(prev => [...prev, ...files.map(f => URL.createObjectURL(f))].slice(0, 2));
    };

    const handleFeedbackSubmit = async (e) => {
        e.preventDefault();
        if (feedbackForm.rating === 0) { setFeedbackMsg('Please select a rating.'); return; }
        setFeedbackSubmitting(true);
        setFeedbackMsg('');
        try {
            const fd = new FormData();
            fd.append('homestayId', id);
            fd.append('rating', feedbackForm.rating);
            fd.append('review', feedbackForm.review);
            feedbackImages.forEach(f => fd.append('images', f));

            const res = await fetch('/api/feedback', {
                method: 'POST', credentials: 'include', body: fd,
            });
            const data = await res.json();
            if (data.success) {
                setFeedbackMsg('✅ Review submitted!');
                setFeedbacks(prev => [data.feedback, ...prev]);
                setFeedbackForm({ rating: 0, review: '' });
                setFeedbackImages([]);
                setFeedbackPreviews([]);
                setTimeout(() => setShowFeedback(false), 1500);
            } else {
                setFeedbackMsg(data.message || 'Failed to submit review.');
            }
        } catch {
            setFeedbackMsg('Network error.');
        } finally {
            setFeedbackSubmitting(false);
        }
    };

    if (loading) return (
        <div className="p-8 max-w-5xl mx-auto animate-pulse space-y-6">
            <div className="h-96 bg-gray-200 rounded-3xl" />
            <div className="h-8 bg-gray-200 rounded w-1/2" />
            <div className="h-5 bg-gray-200 rounded w-1/3" />
        </div>
    );

    if (!homestay) return (
        <div className="p-8 max-w-5xl mx-auto text-center py-24">
            <BedDouble size={56} className="mx-auto text-gray-300 mb-4" />
            <p className="text-2xl font-bold text-gray-700">Homestay not found</p>
            <button onClick={() => navigate('/dashboard/homestays')}
                className="mt-6 bg-indigo-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-indigo-700 transition-colors">
                ← Back to Homestays
            </button>
        </div>
    );

    const available = homestay.availableRooms ?? (homestay.totalRooms - homestay.bookedRooms);
    const isAvail = available > 0;

    const dist = userLocation && homestay.location?.latitude && homestay.location?.longitude
        ? haversine(userLocation.lat, userLocation.lng, homestay.location.latitude, homestay.location.longitude)
        : homestay.distanceKm;

    const today = new Date().toISOString().split('T')[0];

    return (
        <div className="p-4 sm:p-8 max-w-5xl mx-auto space-y-8 pb-16">
            {/* Back Button */}
            <button onClick={() => navigate('/dashboard/homestays')}
                className="flex items-center gap-2 text-gray-600 hover:text-indigo-600 font-semibold transition-colors group">
                <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" /> Back to Homestays
            </button>

            {/* Image Carousel */}
            <FullCarousel images={homestay.images} />

            {/* Two-column layout */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left — Details */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Overview */}
                    <section>
                        <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                            <h1 className="text-3xl font-bold text-gray-900 leading-tight">{homestay.title}</h1>
                            {isAvail ? (
                                <span className="bg-emerald-100 text-emerald-700 border border-emerald-200 font-bold px-4 py-1.5 rounded-full text-sm">
                                    ✅ {available} Room{available !== 1 ? 's' : ''} Available
                                </span>
                            ) : (
                                <span className="bg-red-100 text-red-700 border border-red-200 font-bold px-4 py-1.5 rounded-full text-sm">
                                    ❌ No Rooms Available
                                </span>
                            )}
                        </div>

                        <div className="flex flex-wrap gap-4 text-gray-600 text-sm mb-4">
                            <span className="flex items-center gap-1.5">
                                <MapPin size={16} className="text-indigo-500" /> {homestay.location?.address}
                            </span>
                            {dist !== null && (
                                <span className="flex items-center gap-1.5 text-emerald-600 font-semibold">
                                    📍 {dist} km away from you
                                </span>
                            )}
                            <span className="flex items-center gap-1.5">
                                <Phone size={16} className="text-gray-400" /> {homestay.contact}
                            </span>
                        </div>

                        <div className="flex items-center gap-4 flex-wrap">
                            <div className="flex items-center gap-1.5">
                                <IndianRupee size={22} className="text-indigo-600" />
                                <span className="text-3xl font-black text-indigo-600">{homestay.pricePerNight?.toLocaleString()}</span>
                                <span className="text-gray-500 font-medium">/night</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-gray-600">
                                <BedDouble size={18} className="text-indigo-400" />
                                <span className="font-semibold">{homestay.totalRooms} rooms total</span>
                            </div>
                            {avgRating && (
                                <div className="flex items-center gap-1.5">
                                    <Star size={18} className="fill-amber-400 text-amber-400" />
                                    <span className="font-bold text-gray-800">{avgRating}</span>
                                    <span className="text-gray-500 text-sm">({feedbacks.length} reviews)</span>
                                </div>
                            )}
                        </div>
                    </section>

                    <hr className="border-gray-100" />

                    {/* Description */}
                    {homestay.description && (
                        <section>
                            <h2 className="text-xl font-bold text-gray-900 mb-3">📝 About this Homestay</h2>
                            <p className="text-gray-600 leading-relaxed whitespace-pre-line">{homestay.description}</p>
                        </section>
                    )}

                    {/* Amenities */}
                    {homestay.amenities?.length > 0 && (
                        <section>
                            <h2 className="text-xl font-bold text-gray-900 mb-4">🛎️ Amenities</h2>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                {homestay.amenities.map(a => {
                                    const cfg = amenityConfig[a] || { icon: <Star size={18} />, color: 'bg-gray-50 text-gray-600 border-gray-100' };
                                    return (
                                        <div key={a} className={`flex items-center gap-3 p-3.5 rounded-2xl border font-semibold text-sm ${cfg.color}`}>
                                            {cfg.icon} {a}
                                        </div>
                                    );
                                })}
                            </div>
                        </section>
                    )}

                    {/* Reviews */}
                    <section>
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-bold text-gray-900">⭐ Guest Reviews</h2>
                            <button onClick={() => setShowFeedback(!showFeedback)}
                                className="flex items-center gap-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold px-4 py-2 rounded-xl text-sm transition-colors border border-indigo-100">
                                ✍️ Write a Review
                            </button>
                        </div>

                        {/* Feedback Form */}
                        <AnimatePresence>
                            {showFeedback && (
                                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="overflow-hidden mb-6">
                                    <form onSubmit={handleFeedbackSubmit}
                                        className="bg-white border border-indigo-100 rounded-2xl p-6 shadow-sm space-y-4">
                                        <h3 className="font-bold text-gray-800 text-lg">Your Experience</h3>
                                        {feedbackMsg && (
                                            <p className={`text-sm font-medium px-4 py-2 rounded-xl ${feedbackMsg.startsWith('✅') ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>
                                                {feedbackMsg}
                                            </p>
                                        )}
                                        <div>
                                            <p className="text-sm text-gray-600 font-medium mb-2">Your Rating</p>
                                            <StarRating value={feedbackForm.rating} onChange={r => setFeedbackForm(p => ({ ...p, rating: r }))} size={28} />
                                        </div>
                                        <div>
                                            <label className="text-sm font-medium text-gray-600 block mb-1.5">Your Review</label>
                                            <textarea required value={feedbackForm.review}
                                                onChange={e => setFeedbackForm(p => ({ ...p, review: e.target.value }))}
                                                placeholder="Share your experience—what was special, what could be better..."
                                                rows={4}
                                                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-gray-800 placeholder-gray-400 focus:outline-none focus:border-indigo-400 transition-colors resize-none" />
                                        </div>
                                        <div>
                                            <label className="text-sm font-medium text-gray-600 block mb-1.5">Upload Photos (max 2)</label>
                                            <label className={`block cursor-pointer border-2 border-dashed rounded-xl p-4 text-center transition-colors ${feedbackImages.length >= 2 ? 'border-gray-200 opacity-50 cursor-not-allowed' : 'border-gray-300 hover:border-indigo-400'}`}>
                                                <Upload size={20} className="mx-auto text-gray-400 mb-1" />
                                                <span className="text-sm text-gray-500">Click to add photos</span>
                                                <input type="file" accept="image/*" multiple onChange={handleFeedbackImageChange}
                                                    disabled={feedbackImages.length >= 2} className="hidden" />
                                            </label>
                                            {feedbackPreviews.length > 0 && (
                                                <div className="flex gap-3 mt-3">
                                                    {feedbackPreviews.map((src, i) => (
                                                        <div key={i} className="relative w-20 h-20 rounded-xl overflow-hidden border border-gray-200 group">
                                                            <img src={src} alt="" className="w-full h-full object-cover" />
                                                            <button type="button" onClick={() => { setFeedbackImages(p => p.filter((_, j) => j !== i)); setFeedbackPreviews(p => p.filter((_, j) => j !== i)); }}
                                                                className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                                                <X size={10} />
                                                            </button>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex gap-3 pt-2">
                                            <button type="button" onClick={() => setShowFeedback(false)}
                                                className="flex-1 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-semibold hover:bg-gray-50 transition-colors">
                                                Cancel
                                            </button>
                                            <button type="submit" disabled={feedbackSubmitting}
                                                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold transition-colors disabled:opacity-60">
                                                <Send size={16} /> {feedbackSubmitting ? 'Submitting...' : 'Submit Review'}
                                            </button>
                                        </div>
                                    </form>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {feedbacks.length === 0 ? (
                            <div className="text-center py-12 text-gray-400 bg-gray-50 rounded-2xl">
                                <Star size={40} className="mx-auto mb-3 opacity-30" />
                                <p className="font-semibold">No reviews yet</p>
                                <p className="text-sm mt-1">Be the first to share your experience!</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {feedbacks.map(fb => (
                                    <div key={fb._id} className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
                                        <div className="flex items-start justify-between mb-3">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-700 font-bold text-sm">
                                                    {fb.userName?.charAt(0)?.toUpperCase()}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-gray-900 text-sm">{fb.userName}</p>
                                                    <p className="text-gray-400 text-xs">{new Date(fb.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                                                </div>
                                            </div>
                                            <StarRating value={fb.rating} size={16} />
                                        </div>
                                        <p className="text-gray-700 text-sm leading-relaxed mb-3">{fb.review}</p>
                                        {fb.images?.length > 0 && (
                                            <div className="flex gap-2">
                                                {fb.images.map((img, i) => (
                                                    <img key={i} src={img.startsWith('http') ? img : `http://localhost:5000${img}`}
                                                        alt={`review-${i}`}
                                                        className="w-20 h-20 object-cover rounded-xl border border-gray-100 hover:scale-105 transition-transform cursor-zoom-in" />
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                </div>

                {/* Right — Booking Card (Sticky) */}
                <div className="lg:col-span-1">
                    <div className="sticky top-6 bg-white rounded-3xl border border-gray-200 shadow-xl overflow-hidden">
                        <div className="bg-gradient-to-br from-indigo-600 to-purple-700 p-6">
                            <div className="flex items-end gap-1 mb-1">
                                <span className="text-3xl font-black text-white">₹{homestay.pricePerNight?.toLocaleString()}</span>
                                <span className="text-indigo-200 mb-1">/night</span>
                            </div>
                            {isAvail ? (
                                <p className="text-emerald-300 text-sm font-semibold">✅ {available} room{available !== 1 ? 's' : ''} available</p>
                            ) : (
                                <p className="text-red-300 text-sm font-semibold">❌ Fully booked</p>
                            )}
                        </div>

                        {bookingStatus === 'success' ? (
                            <div className="p-6 text-center">
                                <CheckCircle size={48} className="mx-auto text-emerald-500 mb-3" />
                                <p className="font-bold text-gray-900 text-lg mb-2">Booking Sent!</p>
                                <p className="text-gray-500 text-sm leading-relaxed">{bookingMsg}</p>
                                <button onClick={() => setBookingStatus(null)}
                                    className="mt-4 w-full py-2.5 rounded-xl border border-gray-200 text-gray-600 font-semibold hover:bg-gray-50 transition-colors text-sm">
                                    Book Again
                                </button>
                            </div>
                        ) : (
                            <form onSubmit={handleBooking} className="p-6 space-y-4">
                                {bookingStatus === 'error' && (
                                    <div className="bg-red-50 text-red-600 rounded-xl px-4 py-3 text-sm font-medium flex items-center gap-2">
                                        <XCircle size={16} /> {bookingMsg}
                                    </div>
                                )}

                                <div>
                                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">Check-in</label>
                                    <div className="relative">
                                        <Calendar size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                        <input type="date" required min={today}
                                            value={bookingForm.checkIn}
                                            onChange={e => setBookingForm(p => ({ ...p, checkIn: e.target.value }))}
                                            className="w-full border border-gray-200 rounded-xl pl-9 pr-3 py-2.5 text-gray-700 focus:outline-none focus:border-indigo-400 text-sm transition-colors" />
                                    </div>
                                </div>

                                <div>
                                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">Check-out</label>
                                    <div className="relative">
                                        <Calendar size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                        <input type="date" required min={bookingForm.checkIn || today}
                                            value={bookingForm.checkOut}
                                            onChange={e => setBookingForm(p => ({ ...p, checkOut: e.target.value }))}
                                            className="w-full border border-gray-200 rounded-xl pl-9 pr-3 py-2.5 text-gray-700 focus:outline-none focus:border-indigo-400 text-sm transition-colors" />
                                    </div>
                                </div>

                                <div>
                                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">Rooms Needed</label>
                                    <div className="relative">
                                        <Users size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                        <input type="number" required min={1} max={available || 1}
                                            value={bookingForm.roomsRequested}
                                            onChange={e => setBookingForm(p => ({ ...p, roomsRequested: e.target.value }))}
                                            className="w-full border border-gray-200 rounded-xl pl-9 pr-3 py-2.5 text-gray-700 focus:outline-none focus:border-indigo-400 text-sm transition-colors" />
                                    </div>
                                    <p className="text-xs text-gray-400 mt-1">{available} available · {homestay.totalRooms} total</p>
                                </div>

                                {bookingForm.checkIn && bookingForm.checkOut && (
                                    <div className="bg-indigo-50 rounded-xl p-3 text-sm">
                                        <div className="flex justify-between text-gray-600 mb-1">
                                            <span>Nights × Rooms</span>
                                            <span>
                                                {Math.max(1, Math.ceil((new Date(bookingForm.checkOut) - new Date(bookingForm.checkIn)) / (1000*60*60*24)))}
                                                {' '} × {bookingForm.roomsRequested}
                                            </span>
                                        </div>
                                        <div className="flex justify-between font-bold text-gray-900 border-t border-indigo-100 pt-1 mt-1">
                                            <span>Estimated Total</span>
                                            <span className="text-indigo-700">
                                                ₹{(Math.max(1, Math.ceil((new Date(bookingForm.checkOut) - new Date(bookingForm.checkIn)) / (1000*60*60*24))) * homestay.pricePerNight * (bookingForm.roomsRequested || 1)).toLocaleString()}
                                            </span>
                                        </div>
                                    </div>
                                )}

                                <button type="submit" disabled={!isAvail || bookingLoading}
                                    className={`w-full py-3.5 rounded-2xl font-bold text-base transition-all ${isAvail ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}>
                                    {bookingLoading ? '⏳ Sending...' : isAvail ? '🏡 Request Booking' : '❌ Fully Booked'}
                                </button>

                                <p className="text-center text-xs text-gray-400">Vendor will confirm your booking within 24h</p>
                            </form>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HomestayDetailPage;
