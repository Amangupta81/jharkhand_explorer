import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import {
    Plus, Trash2, Edit, X, ChevronLeft, ChevronRight,
    Wifi, Car, Utensils, Zap, Check, Clock, CheckCircle, XCircle,
    BedDouble, MapPin, Phone, IndianRupee, Users, Star, RefreshCw, Image
} from 'lucide-react';

const AMENITY_OPTIONS = [
    { key: 'WiFi', icon: <Wifi size={16} /> },
    { key: 'AC', icon: <Zap size={16} /> },
    { key: 'Parking', icon: <Car size={16} /> },
    { key: 'Food', icon: <Utensils size={16} /> },
    { key: 'Geyser', icon: <Zap size={16} /> },
    { key: 'TV', icon: <Star size={16} /> },
];

// ── Image Carousel ────────────────────────────────────────────────────────────
const ImageCarousel = ({ images }) => {
    const [current, setCurrent] = useState(0);
    const timerRef = useRef(null);

    useEffect(() => {
        if (images.length <= 1) return;
        timerRef.current = setInterval(() => {
            setCurrent(c => (c + 1) % images.length);
        }, 6000);
        return () => clearInterval(timerRef.current);
    }, [images.length]);

    if (!images.length) {
        return (
            <div className="w-full h-52 bg-gray-700 rounded-xl flex items-center justify-center text-gray-500">
                <Image size={32} />
            </div>
        );
    }

    return (
        <div className="relative w-full h-52 rounded-xl overflow-hidden group">
            {images.map((src, i) => (
                <img
                    key={i}
                    src={src.startsWith('http') ? src : `http://localhost:5000${src}`}
                    alt={`slide-${i}`}
                    className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${i === current ? 'opacity-100' : 'opacity-0'}`}
                />
            ))}
            {images.length > 1 && (
                <>
                    <button
                        onClick={e => { e.stopPropagation(); setCurrent(c => (c - 1 + images.length) % images.length); }}
                        className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    ><ChevronLeft size={18} /></button>
                    <button
                        onClick={e => { e.stopPropagation(); setCurrent(c => (c + 1) % images.length); }}
                        className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    ><ChevronRight size={18} /></button>
                    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5">
                        {images.map((_, i) => (
                            <button key={i} onClick={e => { e.stopPropagation(); setCurrent(i); }}
                                className={`w-1.5 h-1.5 rounded-full transition-all ${i === current ? 'bg-white w-4' : 'bg-white/50'}`} />
                        ))}
                    </div>
                </>
            )}
        </div>
    );
};

// ── Status Badge ──────────────────────────────────────────────────────────────
const StatusBadge = ({ status }) => {
    const cfg = {
        pending: { color: 'bg-amber-500/20 text-amber-400 border-amber-500/30', icon: <Clock size={12} />, label: 'Pending' },
        confirmed: { color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30', icon: <CheckCircle size={12} />, label: 'Confirmed' },
        rejected: { color: 'bg-red-500/20 text-red-400 border-red-500/30', icon: <XCircle size={12} />, label: 'Rejected' },
    };
    const c = cfg[status] || cfg.pending;
    return (
        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${c.color}`}>
            {c.icon} {c.label}
        </span>
    );
};

// ── Main Component ────────────────────────────────────────────────────────────
const HomestayDashboard = () => {
    const [homestays, setHomestays] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [activeTab, setActiveTab] = useState('properties');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [formError, setFormError] = useState('');
    const [imageFiles, setImageFiles] = useState([]);
    const [imagePreviews, setImagePreviews] = useState([]);
    const [customAmenity, setCustomAmenity] = useState('');

    const emptyForm = {
        title: '', description: '', pricePerNight: '', totalRooms: '',
        address: '', contact: '', amenities: [],
    };
    const [formData, setFormData] = useState(emptyForm);

    useEffect(() => {
        fetchHomestays();
        fetchBookings();
        const interval = setInterval(fetchBookings, 15000);
        return () => clearInterval(interval);
    }, []);

    const fetchHomestays = async () => {
        try {
            setLoading(true);
            const { data } = await axios.get('/api/admin/homestay', { withCredentials: true });
            if (data.success) setHomestays(data.homestays);
        } catch (e) { console.error(e); }
        finally { setLoading(false); }
    };

    const fetchBookings = async () => {
        try {
            const { data } = await axios.get('/api/booking/admin', { withCredentials: true });
            if (data.success) setBookings(data.bookings);
        } catch (e) { console.error(e); }
    };

    const handleImageChange = (e) => {
        const files = Array.from(e.target.files);
        setImageFiles(prev => [...prev, ...files]);
        const previews = files.map(f => URL.createObjectURL(f));
        setImagePreviews(prev => [...prev, ...previews]);
    };

    const removePreview = (idx) => {
        setImageFiles(prev => prev.filter((_, i) => i !== idx));
        setImagePreviews(prev => prev.filter((_, i) => i !== idx));
    };

    const toggleAmenity = (key) => {
        setFormData(prev => ({
            ...prev,
            amenities: prev.amenities.includes(key)
                ? prev.amenities.filter(a => a !== key)
                : [...prev.amenities, key],
        }));
    };

    const addCustomAmenity = () => {
        const val = customAmenity.trim();
        if (val && !formData.amenities.includes(val)) {
            setFormData(prev => ({ ...prev, amenities: [...prev.amenities, val] }));
            setCustomAmenity('');
        }
    };

    const openAddModal = () => {
        setEditingId(null);
        setFormData(emptyForm);
        setImageFiles([]);
        setImagePreviews([]);
        setFormError('');
        setIsModalOpen(true);
    };

    const openEditModal = (property) => {
        setEditingId(property._id);
        setFormData({
            title: property.title,
            description: property.description || '',
            pricePerNight: property.pricePerNight,
            totalRooms: property.totalRooms,
            address: property.location?.address || '',
            contact: property.contact,
            amenities: property.amenities || [],
        });
        setImageFiles([]);
        setImagePreviews([]);
        setFormError('');
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setFormError('');
        if (!editingId && imageFiles.length < 3) {
            setFormError('Please upload at least 3 images.');
            return;
        }
        setSubmitting(true);
        try {
            const fd = new FormData();
            Object.entries(formData).forEach(([k, v]) => {
                if (k === 'amenities') fd.append(k, v.join(','));
                else fd.append(k, v);
            });
            imageFiles.forEach(f => fd.append('images', f));

            const url = editingId ? `/api/admin/homestay/${editingId}` : '/api/admin/homestay';
            const method = editingId ? 'put' : 'post';
            const { data } = await axios[method](url, fd, {
                withCredentials: true,
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            if (data.success) {
                fetchHomestays();
                setIsModalOpen(false);
            } else {
                setFormError(data.message || 'Failed to save property.');
            }
        } catch {
            setFormError('Request failed. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete this property? This cannot be undone.')) return;
        try {
            const { data } = await axios.delete(`/api/admin/homestay/${id}`, { withCredentials: true });
            if (data.success) fetchHomestays();
        } catch { alert('Delete failed.'); }
    };

    const handleBookingAction = async (bookingId, status) => {
        try {
            const { data } = await axios.put(`/api/booking/admin/${bookingId}`, { status }, { withCredentials: true });
            if (data.success) fetchBookings();
            else alert(data.message);
        } catch { alert('Action failed.'); }
    };

    const pendingCount = bookings.filter(b => b.status === 'pending').length;

    return (
        <div className="space-y-6 p-1">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-white">🏡 Homestay Management</h2>
                    <p className="text-gray-400 text-sm mt-1">{homestays.length} properties · {pendingCount} pending requests</p>
                </div>
                <button
                    onClick={openAddModal}
                    className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white px-5 py-2.5 rounded-xl transition-all shadow-lg shadow-blue-500/20 font-semibold shrink-0"
                >
                    <Plus size={20} /> Add Property
                </button>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 bg-gray-900/60 p-1 rounded-xl w-fit">
                {['properties', 'bookings'].map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-5 py-2 rounded-lg text-sm font-semibold capitalize transition-all ${activeTab === tab ? 'bg-blue-600 text-white shadow-md' : 'text-gray-400 hover:text-white'}`}
                    >
                        {tab === 'bookings' ? `Booking Requests ${pendingCount > 0 ? `(${pendingCount})` : ''}` : 'My Properties'}
                    </button>
                ))}
            </div>

            {/* === PROPERTIES TAB === */}
            {activeTab === 'properties' && (
                <>
                    {loading ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {[1, 2, 3].map(n => (
                                <div key={n} className="bg-gray-800 rounded-2xl p-5 animate-pulse">
                                    <div className="h-52 bg-gray-700 rounded-xl mb-4" />
                                    <div className="h-5 bg-gray-700 rounded w-3/4 mb-2" />
                                    <div className="h-4 bg-gray-700 rounded w-1/2" />
                                </div>
                            ))}
                        </div>
                    ) : homestays.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-24 text-gray-500">
                            <BedDouble size={56} className="mb-4 opacity-30" />
                            <p className="text-lg font-semibold">No properties yet</p>
                            <p className="text-sm mt-1">Click "Add Property" to get started</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {homestays.map(property => {
                                const available = property.totalRooms - property.bookedRooms;
                                return (
                                    <div key={property._id} className="bg-gray-800 border border-gray-700 rounded-2xl overflow-hidden hover:border-blue-500/40 transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/5 group">
                                        <ImageCarousel images={property.images || []} />

                                        <div className="p-5">
                                            <div className="flex justify-between items-start mb-2">
                                                <h3 className="text-lg font-bold text-white leading-tight">{property.title}</h3>
                                                {available > 0 ? (
                                                    <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-bold px-2 py-1 rounded-full shrink-0 ml-2">{available} Available</span>
                                                ) : (
                                                    <span className="bg-red-500/20 text-red-400 border border-red-500/30 text-xs font-bold px-2 py-1 rounded-full shrink-0 ml-2">Fully Booked</span>
                                                )}
                                            </div>

                                            <p className="text-gray-400 text-sm mb-3 flex items-center gap-1">
                                                <MapPin size={13} className="shrink-0" /> {property.location?.address}
                                            </p>

                                            {property.description && (
                                                <p className="text-gray-500 text-xs mb-3 line-clamp-2">{property.description}</p>
                                            )}

                                            <div className="flex items-center justify-between mb-4 bg-gray-900/60 rounded-xl p-3">
                                                <div className="flex items-center gap-1 text-blue-400 font-bold">
                                                    <IndianRupee size={15} />
                                                    <span>{property.pricePerNight.toLocaleString()}</span>
                                                    <span className="text-gray-500 font-normal text-xs">/night</span>
                                                </div>
                                                <div className="flex items-center gap-1 text-gray-400 text-sm">
                                                    <BedDouble size={15} />
                                                    <span>{property.totalRooms} total</span>
                                                </div>
                                                <div className="flex items-center gap-1 text-gray-400 text-sm">
                                                    <Phone size={13} />
                                                    <span className="text-xs">{property.contact}</span>
                                                </div>
                                            </div>

                                            {property.amenities?.length > 0 && (
                                                <div className="flex flex-wrap gap-1.5 mb-4">
                                                    {property.amenities.slice(0, 5).map(a => (
                                                        <span key={a} className="bg-gray-700 text-gray-300 text-xs px-2 py-0.5 rounded-full">{a}</span>
                                                    ))}
                                                    {property.amenities.length > 5 && (
                                                        <span className="bg-gray-700 text-gray-400 text-xs px-2 py-0.5 rounded-full">+{property.amenities.length - 5}</span>
                                                    )}
                                                </div>
                                            )}

                                            <div className="flex justify-end gap-2 pt-3 border-t border-gray-700">
                                                <button onClick={() => openEditModal(property)}
                                                    className="flex items-center gap-1.5 px-3 py-1.5 text-gray-400 hover:text-blue-400 bg-gray-900 hover:bg-blue-500/10 rounded-lg transition-all text-sm font-medium">
                                                    <Edit size={15} /> Edit
                                                </button>
                                                <button onClick={() => handleDelete(property._id)}
                                                    className="flex items-center gap-1.5 px-3 py-1.5 text-gray-400 hover:text-red-400 bg-gray-900 hover:bg-red-500/10 rounded-lg transition-all text-sm font-medium">
                                                    <Trash2 size={15} /> Delete
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </>
            )}

            {/* === BOOKINGS TAB === */}
            {activeTab === 'bookings' && (
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <p className="text-gray-400 text-sm">{bookings.length} total booking requests</p>
                        <button onClick={fetchBookings} className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-all">
                            <RefreshCw size={16} />
                        </button>
                    </div>

                    {bookings.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-16 text-gray-500">
                            <Clock size={48} className="mb-4 opacity-30" />
                            <p className="font-semibold">No booking requests yet</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {bookings.map(b => (
                                <div key={b._id} className="bg-gray-800 border border-gray-700 rounded-2xl p-5 hover:border-gray-600 transition-all">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-2 flex-wrap">
                                                <h4 className="font-bold text-white">{b.userName}</h4>
                                                <StatusBadge status={b.status} />
                                            </div>
                                            <p className="text-blue-400 text-sm font-semibold mb-2">
                                                🏡 {b.homestayId?.title || 'Property'}
                                            </p>
                                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                                                <div className="bg-gray-900/60 rounded-lg p-2.5">
                                                    <p className="text-gray-500 text-xs mb-0.5">Check-in</p>
                                                    <p className="text-white font-medium">{new Date(b.checkIn).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}</p>
                                                </div>
                                                <div className="bg-gray-900/60 rounded-lg p-2.5">
                                                    <p className="text-gray-500 text-xs mb-0.5">Check-out</p>
                                                    <p className="text-white font-medium">{new Date(b.checkOut).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}</p>
                                                </div>
                                                <div className="bg-gray-900/60 rounded-lg p-2.5">
                                                    <p className="text-gray-500 text-xs mb-0.5">Rooms</p>
                                                    <p className="text-white font-medium">{b.roomsRequested} room(s)</p>
                                                </div>
                                                <div className="bg-gray-900/60 rounded-lg p-2.5">
                                                    <p className="text-gray-500 text-xs mb-0.5">Total</p>
                                                    <p className="text-emerald-400 font-bold">₹{b.totalPrice?.toLocaleString()}</p>
                                                </div>
                                            </div>
                                            <p className="text-gray-500 text-xs mt-2 flex items-center gap-1">
                                                <Users size={12} /> {b.userEmail}
                                            </p>
                                        </div>

                                        {b.status === 'pending' && (
                                            <div className="flex gap-2 sm:flex-col">
                                                <button
                                                    onClick={() => handleBookingAction(b._id, 'confirmed')}
                                                    className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-all"
                                                >
                                                    <Check size={16} /> Confirm
                                                </button>
                                                <button
                                                    onClick={() => handleBookingAction(b._id, 'rejected')}
                                                    className="flex items-center gap-1.5 bg-red-600/80 hover:bg-red-500 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-all"
                                                >
                                                    <X size={16} /> Reject
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* ── Add / Edit Modal ─────────────────────────────────────────────── */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-gray-800 rounded-3xl w-full max-w-2xl border border-gray-700 shadow-2xl overflow-y-auto max-h-[92vh]">
                        <div className="flex items-center justify-between p-6 border-b border-gray-700">
                            <h3 className="text-xl font-bold text-white">{editingId ? '✏️ Edit Property' : '➕ Add New Property'}</h3>
                            <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-gray-700 rounded-full text-gray-400 hover:text-white transition-colors">
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-5">
                            {formError && (
                                <div className="bg-red-500/15 border border-red-500/30 text-red-400 rounded-xl px-4 py-3 text-sm font-medium">
                                    ⚠️ {formError}
                                </div>
                            )}

                            {/* Title */}
                            <div>
                                <label className="text-sm font-semibold text-gray-300 mb-1.5 block">Property Title *</label>
                                <input type="text" required value={formData.title}
                                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                                    placeholder="e.g. Forest View Homestay"
                                    className="w-full bg-gray-900 border border-gray-600 focus:border-blue-500 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 outline-none transition-colors" />
                            </div>

                            {/* Description */}
                            <div>
                                <label className="text-sm font-semibold text-gray-300 mb-1.5 block">Description</label>
                                <textarea value={formData.description}
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                    placeholder="Describe your homestay — ambiance, views, special features..."
                                    rows={3}
                                    className="w-full bg-gray-900 border border-gray-600 focus:border-blue-500 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 outline-none transition-colors resize-none" />
                            </div>

                            {/* Price & Rooms */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm font-semibold text-gray-300 mb-1.5 block">Price per Night (₹) *</label>
                                    <input type="number" required min="1" value={formData.pricePerNight}
                                        onChange={e => setFormData({ ...formData, pricePerNight: e.target.value })}
                                        placeholder="e.g. 1500"
                                        className="w-full bg-gray-900 border border-gray-600 focus:border-blue-500 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 outline-none transition-colors" />
                                </div>
                                <div>
                                    <label className="text-sm font-semibold text-gray-300 mb-1.5 block">Total Rooms *</label>
                                    <input type="number" required min="1" value={formData.totalRooms}
                                        onChange={e => setFormData({ ...formData, totalRooms: e.target.value })}
                                        placeholder="e.g. 5"
                                        className="w-full bg-gray-900 border border-gray-600 focus:border-blue-500 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 outline-none transition-colors" />
                                </div>
                            </div>

                            {/* Address */}
                            <div>
                                <label className="text-sm font-semibold text-gray-300 mb-1.5 block">Location / Address *</label>
                                <input type="text" required value={formData.address}
                                    onChange={e => setFormData({ ...formData, address: e.target.value })}
                                    placeholder="e.g. Betla, Latehar, Jharkhand"
                                    className="w-full bg-gray-900 border border-gray-600 focus:border-blue-500 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 outline-none transition-colors" />
                                <p className="text-gray-500 text-xs mt-1">📍 Coordinates will be auto-detected from address</p>
                            </div>

                            {/* Contact */}
                            <div>
                                <label className="text-sm font-semibold text-gray-300 mb-1.5 block">Contact Number *</label>
                                <input type="text" required value={formData.contact}
                                    onChange={e => setFormData({ ...formData, contact: e.target.value })}
                                    placeholder="e.g. +91 98765 43210"
                                    className="w-full bg-gray-900 border border-gray-600 focus:border-blue-500 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 outline-none transition-colors" />
                            </div>

                            {/* Amenities */}
                            <div>
                                <label className="text-sm font-semibold text-gray-300 mb-2 block">Amenities</label>
                                <div className="flex flex-wrap gap-2 mb-3">
                                    {AMENITY_OPTIONS.map(a => (
                                        <button key={a.key} type="button" onClick={() => toggleAmenity(a.key)}
                                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium border transition-all ${formData.amenities.includes(a.key) ? 'bg-blue-600 border-blue-500 text-white' : 'bg-gray-900 border-gray-600 text-gray-400 hover:border-blue-500'}`}>
                                            {a.icon} {a.key}
                                        </button>
                                    ))}
                                </div>
                                {/* Custom amenity */}
                                <div className="flex gap-2">
                                    <input type="text" value={customAmenity}
                                        onChange={e => setCustomAmenity(e.target.value)}
                                        onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addCustomAmenity(); } }}
                                        placeholder="Add custom amenity..."
                                        className="flex-1 bg-gray-900 border border-gray-600 focus:border-blue-500 rounded-xl px-3 py-2 text-white placeholder-gray-500 outline-none text-sm transition-colors" />
                                    <button type="button" onClick={addCustomAmenity}
                                        className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-xl text-sm font-medium transition-colors">
                                        Add
                                    </button>
                                </div>
                                {formData.amenities.length > 0 && (
                                    <div className="flex flex-wrap gap-1.5 mt-2">
                                        {formData.amenities.map(a => (
                                            <span key={a} className="inline-flex items-center gap-1 bg-blue-900/40 text-blue-300 border border-blue-500/30 text-xs px-2.5 py-1 rounded-full">
                                                {a}
                                                <button type="button" onClick={() => setFormData(prev => ({ ...prev, amenities: prev.amenities.filter(x => x !== a) }))}>
                                                    <X size={10} />
                                                </button>
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Image Upload */}
                            <div>
                                <label className="text-sm font-semibold text-gray-300 mb-2 block">
                                    Property Images {!editingId && <span className="text-red-400">* (min 3)</span>}
                                </label>
                                <label className="block cursor-pointer">
                                    <div className="border-2 border-dashed border-gray-600 hover:border-blue-500 rounded-xl p-6 text-center transition-colors">
                                        <Image size={28} className="mx-auto text-gray-500 mb-2" />
                                        <p className="text-gray-400 text-sm font-medium">Click to upload images</p>
                                        <p className="text-gray-600 text-xs mt-1">PNG, JPG, WebP accepted</p>
                                    </div>
                                    <input type="file" multiple accept="image/*" onChange={handleImageChange} className="hidden" />
                                </label>
                                {imagePreviews.length > 0 && (
                                    <div className="flex gap-3 mt-3 flex-wrap">
                                        {imagePreviews.map((src, i) => (
                                            <div key={i} className="relative w-20 h-20 rounded-xl overflow-hidden border border-gray-600 group">
                                                <img src={src} alt={`preview-${i}`} className="w-full h-full object-cover" />
                                                <button type="button" onClick={() => removePreview(i)}
                                                    className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <X size={10} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Submit */}
                            <div className="flex justify-end gap-3 pt-4 border-t border-gray-700">
                                <button type="button" onClick={() => setIsModalOpen(false)}
                                    className="px-5 py-2.5 rounded-xl text-gray-400 hover:text-white hover:bg-gray-700 transition-colors font-medium">
                                    Cancel
                                </button>
                                <button type="submit" disabled={submitting}
                                    className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 disabled:opacity-60 text-white px-8 py-2.5 rounded-xl font-bold transition-all shadow-lg shadow-blue-500/20">
                                    {submitting ? '⏳ Saving...' : editingId ? '💾 Update Property' : '🏡 Save Property'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default HomestayDashboard;
