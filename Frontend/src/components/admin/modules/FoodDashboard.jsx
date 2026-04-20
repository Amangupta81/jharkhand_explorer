import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Plus, Trash2, Check, X, UtensilsCrossed, Store, CalendarClock, ChevronDown, Upload, Star, Clock, Phone, MapPin, DollarSign } from 'lucide-react';

// ── Price Level Badge ─────────────────────────────────────────────────────────
const PriceLabel = ({ level }) => {
    const labels = { 1: '₹ Budget', 2: '₹₹ Mid-Range', 3: '₹₹₹ Premium' };
    return <span>{labels[level] || '₹'}</span>;
};

// ── Cuisine chips ─────────────────────────────────────────────────────────────
const ALL_CUISINES = ['Punjabi', 'South Indian', 'Street Food', 'Chinese', 'Continental', 'Local / Tribal', 'Fast Food', 'Mughlai', 'Gujarati', 'Bengali'];

const FoodDashboard = () => {
    const [activeTab, setActiveTab] = useState('menu');

    // Menu state
    const [foods, setFoods] = useState([]);
    const [isMenuModalOpen, setIsMenuModalOpen] = useState(false);
    const [menuForm, setMenuForm] = useState({ dishName: '', category: 'Veg', price: '', description: '', isAvailable: true });
    const [menuImage, setMenuImage] = useState(null);
    const [menuLoading, setMenuLoading] = useState(false);

    // Restaurant profile state
    const [profile, setProfile] = useState(null);
    const [profileForm, setProfileForm] = useState({
        restaurantName: '', description: '', address: '',
        latitude: '', longitude: '', priceLevel: 1,
        openHoursOpen: '08:00', openHoursClose: '22:00',
        contactPhone: '', rating: '', isActive: true,
    });
    const [selectedCuisines, setSelectedCuisines] = useState([]);
    const [profileImages, setProfileImages] = useState([]);
    const [profileSaving, setProfileSaving] = useState(false);
    const profileImgRef = useRef();

    // Bookings state
    const [bookings, setBookings] = useState([]);
    const [bookingFilter, setBookingFilter] = useState('all');

    // ── Fetch all data on load ───────────────────────────────────────────────
    useEffect(() => {
        fetchFoods();
        fetchProfile();
        fetchBookings();
    }, []);

    // ── Menu ─────────────────────────────────────────────────────────────────
    const fetchFoods = async () => {
        try {
            const { data } = await axios.get('/api/admin/food', { withCredentials: true });
            if (data.success) setFoods(data.foodItems);
        } catch {}
    };

    const handleMenuSubmit = async (e) => {
        e.preventDefault();
        setMenuLoading(true);
        try {
            const fd = new FormData();
            Object.entries(menuForm).forEach(([k, v]) => fd.append(k, v));
            if (menuImage) fd.append('image', menuImage);

            const { data } = await axios.post('/api/admin/food', fd, {
                withCredentials: true,
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            if (data.success) {
                fetchFoods();
                setIsMenuModalOpen(false);
                setMenuForm({ dishName: '', category: 'Veg', price: '', description: '', isAvailable: true });
                setMenuImage(null);
            } else { alert(data.message); }
        } catch { alert('Failed to add food item'); }
        finally { setMenuLoading(false); }
    };

    const handleDeleteFood = async (id) => {
        if (!confirm('Delete this item?')) return;
        try {
            const { data } = await axios.delete(`/api/admin/food/${id}`, { withCredentials: true });
            if (data.success) fetchFoods();
        } catch { alert('Failed to delete item'); }
    };

    const toggleAvailability = async (id, current) => {
        try {
            await axios.patch(`/api/admin/food/${id}/availability`, { isAvailable: !current }, { withCredentials: true });
            fetchFoods();
        } catch {}
    };

    // ── Restaurant Profile ────────────────────────────────────────────────────
    const fetchProfile = async () => {
        try {
            const { data } = await axios.get('/api/admin/food/restaurant', { withCredentials: true });
            if (data.success && data.profile) {
                const p = data.profile;
                setProfile(p);
                setProfileForm({
                    restaurantName: p.restaurantName || '',
                    description: p.description || '',
                    address: p.address || '',
                    latitude: p.location?.latitude || '',
                    longitude: p.location?.longitude || '',
                    priceLevel: p.priceLevel || 1,
                    openHoursOpen: p.openHours?.open || '08:00',
                    openHoursClose: p.openHours?.close || '22:00',
                    contactPhone: p.contactPhone || '',
                    rating: p.rating || '',
                    isActive: p.isActive ?? true,
                });
                setSelectedCuisines(p.cuisineTypes || []);
            }
        } catch {}
    };

    const handleProfileSave = async (e) => {
        e.preventDefault();
        setProfileSaving(true);
        try {
            const fd = new FormData();
            Object.entries(profileForm).forEach(([k, v]) => fd.append(k, v));
            fd.append('cuisineTypes', JSON.stringify(selectedCuisines));
            profileImages.forEach(f => fd.append('images', f));

            const { data } = await axios.post('/api/admin/food/restaurant', fd, {
                withCredentials: true,
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            if (data.success) { setProfile(data.profile); setProfileImages([]); alert('Profile saved!'); }
            else alert(data.message);
        } catch { alert('Failed to save profile'); }
        finally { setProfileSaving(false); }
    };

    const removeProfileImage = async (imgUrl) => {
        try {
            const { data } = await axios.delete('/api/admin/food/restaurant/image', {
                withCredentials: true, data: { imageUrl: imgUrl }
            });
            if (data.success) setProfile(data.profile);
        } catch {}
    };

    const toggleCuisine = (c) => setSelectedCuisines(prev =>
        prev.includes(c) ? prev.filter(x => x !== c) : [...prev, c]
    );

    // ── Bookings ─────────────────────────────────────────────────────────────
    const fetchBookings = async () => {
        try {
            const { data } = await axios.get('/api/admin/food/bookings', { withCredentials: true });
            if (data.success) setBookings(data.bookings);
        } catch {}
    };

    const handleBookingStatus = async (id, status) => {
        try {
            await axios.patch(`/api/admin/food/bookings/${id}`, { status }, { withCredentials: true });
            fetchBookings();
        } catch {}
    };

    const filteredBookings = bookings.filter(b =>
        bookingFilter === 'all' ? true : b.status === bookingFilter
    );

    const tabs = [
        { id: 'menu',     label: 'Menu Items',     icon: <UtensilsCrossed size={16} /> },
        { id: 'profile',  label: 'Restaurant Info', icon: <Store size={16} /> },
        { id: 'bookings', label: 'Table Bookings',  icon: <CalendarClock size={16} /> },
    ];

    // ─────────────────────────────────────────────────────────────────────────
    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-white">Food & Restaurant</h2>
                    <p className="text-gray-400 text-sm mt-1">Manage your restaurant profile, menu, and bookings</p>
                </div>
                {activeTab === 'menu' && (
                    <button onClick={() => setIsMenuModalOpen(true)}
                        className="flex items-center gap-2 bg-orange-600 hover:bg-orange-500 text-white px-5 py-2.5 rounded-xl transition-all font-semibold shadow-lg shadow-orange-500/20">
                        <Plus size={18} /> Add Dish
                    </button>
                )}
            </div>

            {/* Tab bar */}
            <div className="flex gap-2 border-b border-gray-700 pb-0">
                {tabs.map(t => (
                    <button key={t.id} onClick={() => setActiveTab(t.id)}
                        className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold rounded-t-xl border-b-2 transition-all ${
                            activeTab === t.id
                                ? 'text-orange-400 border-orange-400 bg-gray-800/50'
                                : 'text-gray-400 border-transparent hover:text-gray-200'
                        }`}>
                        {t.icon} {t.label}
                        {t.id === 'bookings' && bookings.filter(b => b.status === 'pending').length > 0 && (
                            <span className="bg-orange-500 text-white text-xs px-1.5 py-0.5 rounded-full">
                                {bookings.filter(b => b.status === 'pending').length}
                            </span>
                        )}
                    </button>
                ))}
            </div>

            {/* ── TAB: Menu Items ────────────────────────────────────────────── */}
            {activeTab === 'menu' && (
                <div className="bg-gray-800 rounded-2xl overflow-hidden border border-gray-700">
                    <table className="w-full text-left text-gray-300">
                        <thead className="bg-[#111827] text-xs uppercase font-semibold text-gray-400">
                            <tr>
                                <th className="px-6 py-4">Image</th>
                                <th className="px-6 py-4">Item Name</th>
                                <th className="px-6 py-4">Category</th>
                                <th className="px-6 py-4">Price</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-700">
                            {foods.map(item => (
                                <tr key={item._id} className="hover:bg-gray-700/40 transition-colors">
                                    <td className="px-6 py-3">
                                        {item.image ? (
                                            <img src={`http://localhost:5000${item.image}`} alt={item.dishName}
                                                className="w-12 h-12 rounded-xl object-cover" />
                                        ) : (
                                            <div className="w-12 h-12 rounded-xl bg-gray-700 flex items-center justify-center text-gray-500 text-xl">🍽️</div>
                                        )}
                                    </td>
                                    <td className="px-6 py-3 font-medium text-white">
                                        <div className="font-semibold">{item.dishName}</div>
                                        {item.description && <div className="text-xs text-gray-500 line-clamp-1 mt-0.5">{item.description}</div>}
                                    </td>
                                    <td className="px-6 py-3">
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${
                                            item.category === 'Veg' ? 'border-green-500/50 text-green-400 bg-green-500/10' :
                                            item.category === 'Non-Veg' ? 'border-red-500/50 text-red-400 bg-red-500/10' :
                                            item.category === 'Vegan' ? 'border-emerald-500/50 text-emerald-400 bg-emerald-500/10' :
                                            item.category === 'Jain' ? 'border-yellow-500/50 text-yellow-400 bg-yellow-500/10' :
                                            'border-blue-500/50 text-blue-400 bg-blue-500/10'
                                        }`}>{item.category}</span>
                                    </td>
                                    <td className="px-6 py-3 text-orange-400 font-bold">₹{item.price}</td>
                                    <td className="px-6 py-3">
                                        <button onClick={() => toggleAvailability(item._id, item.isAvailable)}
                                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                                                item.isAvailable
                                                    ? 'bg-emerald-500/10 text-emerald-400 hover:bg-red-500/10 hover:text-red-400'
                                                    : 'bg-gray-700 text-gray-400 hover:bg-emerald-500/10 hover:text-emerald-400'
                                            }`}>
                                            {item.isAvailable ? '✅ Available' : '❌ Unavailable'}
                                        </button>
                                    </td>
                                    <td className="px-6 py-3 text-right">
                                        <button onClick={() => handleDeleteFood(item._id)}
                                            className="p-2 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all">
                                            <Trash2 size={16} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {foods.length === 0 && (
                                <tr><td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                                    <UtensilsCrossed size={40} className="mx-auto mb-3 opacity-30" />
                                    <p>No menu items yet. Add your first dish!</p>
                                </td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {/* ── TAB: Restaurant Profile ────────────────────────────────────── */}
            {activeTab === 'profile' && (
                <form onSubmit={handleProfileSave} className="space-y-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Left column */}
                        <div className="space-y-5">
                            <div className="bg-gray-800 rounded-2xl p-6 border border-gray-700">
                                <h3 className="text-white font-bold mb-5 flex items-center gap-2"><Store size={18} className="text-orange-400" /> Basic Info</h3>
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-sm text-gray-400">Restaurant Name *</label>
                                        <input required value={profileForm.restaurantName}
                                            onChange={e => setProfileForm(p => ({ ...p, restaurantName: e.target.value }))}
                                            placeholder="e.g. Desi Swad Dhaba"
                                            className="w-full bg-gray-900 border border-gray-700 focus:border-orange-500 rounded-xl px-4 py-2.5 text-white mt-1 outline-none transition-colors" />
                                    </div>
                                    <div>
                                        <label className="text-sm text-gray-400">Short Description</label>
                                        <textarea value={profileForm.description}
                                            onChange={e => setProfileForm(p => ({ ...p, description: e.target.value }))}
                                            rows={3} placeholder="What makes your restaurant special?"
                                            className="w-full bg-gray-900 border border-gray-700 focus:border-orange-500 rounded-xl px-4 py-2.5 text-white mt-1 outline-none transition-colors resize-none" />
                                    </div>
                                    <div>
                                        <label className="text-sm text-gray-400 flex items-center gap-1"><MapPin size={14} /> Address</label>
                                        <input value={profileForm.address}
                                            onChange={e => setProfileForm(p => ({ ...p, address: e.target.value }))}
                                            placeholder="Full address"
                                            className="w-full bg-gray-900 border border-gray-700 focus:border-orange-500 rounded-xl px-4 py-2.5 text-white mt-1 outline-none transition-colors" />
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <label className="text-sm text-gray-400">Latitude</label>
                                            <input type="number" step="any" value={profileForm.latitude}
                                                onChange={e => setProfileForm(p => ({ ...p, latitude: e.target.value }))}
                                                placeholder="e.g. 23.3441"
                                                className="w-full bg-gray-900 border border-gray-700 focus:border-orange-500 rounded-xl px-4 py-2.5 text-white mt-1 outline-none" />
                                        </div>
                                        <div>
                                            <label className="text-sm text-gray-400">Longitude</label>
                                            <input type="number" step="any" value={profileForm.longitude}
                                                onChange={e => setProfileForm(p => ({ ...p, longitude: e.target.value }))}
                                                placeholder="e.g. 85.3096"
                                                className="w-full bg-gray-900 border border-gray-700 focus:border-orange-500 rounded-xl px-4 py-2.5 text-white mt-1 outline-none" />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-gray-800 rounded-2xl p-6 border border-gray-700">
                                <h3 className="text-white font-bold mb-5 flex items-center gap-2"><Clock size={18} className="text-orange-400" /> Hours & Pricing</h3>
                                <div className="space-y-4">
                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <label className="text-sm text-gray-400">Opens at</label>
                                            <input type="time" value={profileForm.openHoursOpen}
                                                onChange={e => setProfileForm(p => ({ ...p, openHoursOpen: e.target.value }))}
                                                className="w-full bg-gray-900 border border-gray-700 focus:border-orange-500 rounded-xl px-4 py-2.5 text-white mt-1 outline-none" />
                                        </div>
                                        <div>
                                            <label className="text-sm text-gray-400">Closes at</label>
                                            <input type="time" value={profileForm.openHoursClose}
                                                onChange={e => setProfileForm(p => ({ ...p, openHoursClose: e.target.value }))}
                                                className="w-full bg-gray-900 border border-gray-700 focus:border-orange-500 rounded-xl px-4 py-2.5 text-white mt-1 outline-none" />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-sm text-gray-400 flex items-center gap-1"><DollarSign size={14} /> Price Level</label>
                                        <div className="flex gap-3 mt-2">
                                            {[1, 2, 3].map(lvl => (
                                                <button key={lvl} type="button"
                                                    onClick={() => setProfileForm(p => ({ ...p, priceLevel: lvl }))}
                                                    className={`flex-1 py-2 rounded-xl text-sm font-bold border transition-all ${
                                                        profileForm.priceLevel === lvl
                                                            ? 'bg-orange-600 border-orange-500 text-white'
                                                            : 'border-gray-600 text-gray-400 hover:border-gray-500'
                                                    }`}>
                                                    {'₹'.repeat(lvl)}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <label className="text-sm text-gray-400 flex items-center gap-1"><Phone size={14} /> Contact</label>
                                            <input value={profileForm.contactPhone}
                                                onChange={e => setProfileForm(p => ({ ...p, contactPhone: e.target.value }))}
                                                placeholder="+91 ..."
                                                className="w-full bg-gray-900 border border-gray-700 focus:border-orange-500 rounded-xl px-4 py-2.5 text-white mt-1 outline-none" />
                                        </div>
                                        <div>
                                            <label className="text-sm text-gray-400 flex items-center gap-1"><Star size={14} /> Rating (1–5)</label>
                                            <input type="number" min="1" max="5" step="0.1" value={profileForm.rating}
                                                onChange={e => setProfileForm(p => ({ ...p, rating: e.target.value }))}
                                                placeholder="4.2"
                                                className="w-full bg-gray-900 border border-gray-700 focus:border-orange-500 rounded-xl px-4 py-2.5 text-white mt-1 outline-none" />
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between bg-gray-900 rounded-xl px-4 py-3">
                                        <span className="text-sm text-gray-300 font-medium">Restaurant is Active (visible to users)</span>
                                        <button type="button" onClick={() => setProfileForm(p => ({ ...p, isActive: !p.isActive }))}
                                            className={`w-12 h-6 rounded-full transition-all relative ${profileForm.isActive ? 'bg-orange-500' : 'bg-gray-600'}`}>
                                            <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${profileForm.isActive ? 'translate-x-6' : 'translate-x-0.5'}`} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Right column */}
                        <div className="space-y-5">
                            <div className="bg-gray-800 rounded-2xl p-6 border border-gray-700">
                                <h3 className="text-white font-bold mb-4">Cuisine Types</h3>
                                <div className="flex flex-wrap gap-2">
                                    {ALL_CUISINES.map(c => (
                                        <button key={c} type="button" onClick={() => toggleCuisine(c)}
                                            className={`px-4 py-2 rounded-full text-sm font-medium border transition-all ${
                                                selectedCuisines.includes(c)
                                                    ? 'bg-orange-600 border-orange-500 text-white'
                                                    : 'border-gray-600 text-gray-400 hover:border-gray-400'
                                            }`}>{c}</button>
                                    ))}
                                </div>
                            </div>

                            <div className="bg-gray-800 rounded-2xl p-6 border border-gray-700">
                                <h3 className="text-white font-bold mb-4 flex items-center gap-2"><Upload size={16} className="text-orange-400" /> Restaurant Photos</h3>

                                {/* Existing images */}
                                {profile?.images?.length > 0 && (
                                    <div className="grid grid-cols-3 gap-2 mb-4">
                                        {profile.images.map((img, i) => (
                                            <div key={i} className="relative group">
                                                <img src={`http://localhost:5000${img}`} alt=""
                                                    className="w-full h-24 object-cover rounded-xl" />
                                                <button type="button" onClick={() => removeProfileImage(img)}
                                                    className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <X size={12} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <div onClick={() => profileImgRef.current?.click()}
                                    className="border-2 border-dashed border-gray-600 hover:border-orange-500 rounded-xl p-6 text-center cursor-pointer transition-colors">
                                    <Upload size={24} className="mx-auto text-gray-500 mb-2" />
                                    <p className="text-sm text-gray-400">Click to upload photos (max 5)</p>
                                    <p className="text-xs text-gray-600 mt-1">{profileImages.length} new file(s) selected</p>
                                </div>
                                <input ref={profileImgRef} type="file" multiple accept="image/*"
                                    className="hidden"
                                    onChange={e => setProfileImages(Array.from(e.target.files).slice(0, 5))} />
                            </div>
                        </div>
                    </div>

                    <button type="submit" disabled={profileSaving}
                        className="w-full sm:w-auto px-8 py-3 bg-orange-600 hover:bg-orange-500 disabled:bg-gray-600 text-white font-bold rounded-xl transition-all shadow-lg shadow-orange-500/20">
                        {profileSaving ? 'Saving...' : '💾 Save Restaurant Profile'}
                    </button>
                </form>
            )}

            {/* ── TAB: Table Bookings ────────────────────────────────────────── */}
            {activeTab === 'bookings' && (
                <div className="space-y-4">
                    {/* Filter */}
                    <div className="flex gap-2 flex-wrap">
                        {['all', 'pending', 'confirmed', 'rejected'].map(f => (
                            <button key={f} onClick={() => setBookingFilter(f)}
                                className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-all capitalize ${
                                    bookingFilter === f
                                        ? 'bg-orange-600 border-orange-500 text-white'
                                        : 'border-gray-700 text-gray-400 hover:border-gray-500'
                                }`}>{f}</button>
                        ))}
                        <button onClick={fetchBookings} className="ml-auto px-4 py-2 text-gray-400 hover:text-white text-sm">↻ Refresh</button>
                    </div>

                    {filteredBookings.length === 0 ? (
                        <div className="py-16 text-center text-gray-500">
                            <CalendarClock size={40} className="mx-auto mb-3 opacity-30" />
                            <p>No {bookingFilter !== 'all' ? bookingFilter : ''} bookings yet</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                            {filteredBookings.map(b => (
                                <div key={b._id} className="bg-gray-800 rounded-2xl p-5 border border-gray-700">
                                    <div className="flex items-start justify-between mb-4">
                                        <div>
                                            <p className="text-white font-bold text-lg">{b.userName}</p>
                                            {b.userPhone && <p className="text-gray-400 text-sm flex items-center gap-1 mt-0.5"><Phone size={12} /> {b.userPhone}</p>}
                                        </div>
                                        <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${
                                            b.status === 'pending'   ? 'bg-yellow-500/20 text-yellow-400' :
                                            b.status === 'confirmed' ? 'bg-emerald-500/20 text-emerald-400' :
                                            'bg-red-500/20 text-red-400'
                                        }`}>{b.status === 'pending' ? '🟡' : b.status === 'confirmed' ? '✅' : '❌'} {b.status}</span>
                                    </div>

                                    <div className="space-y-2 text-sm text-gray-300 mb-4">
                                        <div className="flex items-center gap-2"><CalendarClock size={14} className="text-orange-400" /> {b.date} at {b.time}</div>
                                        <div className="flex items-center gap-2">👥 {b.guests} guest{b.guests > 1 ? 's' : ''}</div>
                                        {b.note && <div className="text-gray-500 text-xs bg-gray-900 rounded-lg p-2">"{b.note}"</div>}
                                    </div>

                                    {b.status === 'pending' && (
                                        <div className="flex gap-2">
                                            <button onClick={() => handleBookingStatus(b._id, 'confirmed')}
                                                className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold rounded-xl transition-all">
                                                <Check size={15} /> Accept
                                            </button>
                                            <button onClick={() => handleBookingStatus(b._id, 'rejected')}
                                                className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-red-600/80 hover:bg-red-600 text-white text-sm font-semibold rounded-xl transition-all">
                                                <X size={15} /> Reject
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* ── Menu Item Modal ────────────────────────────────────────────── */}
            {isMenuModalOpen && (
                <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-gray-800 rounded-3xl w-full max-w-md p-6 border border-gray-700 shadow-2xl">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold text-white">Add Menu Item</h3>
                            <button onClick={() => setIsMenuModalOpen(false)} className="text-gray-400 hover:text-white p-1"><X size={20} /></button>
                        </div>
                        <form onSubmit={handleMenuSubmit} className="space-y-4">
                            <div>
                                <label className="text-sm text-gray-300">Dish Name *</label>
                                <input required value={menuForm.dishName}
                                    onChange={e => setMenuForm(p => ({ ...p, dishName: e.target.value }))}
                                    className="w-full bg-gray-900 border border-gray-700 focus:border-orange-500 rounded-xl px-4 py-2.5 text-white mt-1 outline-none" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm text-gray-300">Category *</label>
                                    <select value={menuForm.category}
                                        onChange={e => setMenuForm(p => ({ ...p, category: e.target.value }))}
                                        className="w-full bg-gray-900 border border-gray-700 focus:border-orange-500 rounded-xl px-4 py-2.5 text-white mt-1 outline-none">
                                        {['Veg', 'Non-Veg', 'Vegan', 'Jain', 'High-Protein'].map(c => (
                                            <option key={c} value={c} className="bg-gray-800">{c}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="text-sm text-gray-300">Price (₹) *</label>
                                    <input type="number" required value={menuForm.price}
                                        onChange={e => setMenuForm(p => ({ ...p, price: e.target.value }))}
                                        className="w-full bg-gray-900 border border-gray-700 focus:border-orange-500 rounded-xl px-4 py-2.5 text-white mt-1 outline-none" />
                                </div>
                            </div>
                            <div>
                                <label className="text-sm text-gray-300">Description</label>
                                <textarea value={menuForm.description} rows={2}
                                    onChange={e => setMenuForm(p => ({ ...p, description: e.target.value }))}
                                    className="w-full bg-gray-900 border border-gray-700 focus:border-orange-500 rounded-xl px-4 py-2.5 text-white mt-1 outline-none resize-none" />
                            </div>
                            <div>
                                <label className="text-sm text-gray-300">Dish Image (optional)</label>
                                <input type="file" accept="image/*" onChange={e => setMenuImage(e.target.files[0])}
                                    className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-2.5 text-gray-400 mt-1 text-sm" />
                            </div>
                            <div className="flex justify-end gap-3 pt-2">
                                <button type="button" onClick={() => setIsMenuModalOpen(false)} className="px-5 py-2.5 rounded-xl text-gray-400 hover:text-white transition-colors">Cancel</button>
                                <button type="submit" disabled={menuLoading}
                                    className="bg-orange-600 hover:bg-orange-500 disabled:bg-gray-600 text-white px-6 py-2.5 rounded-xl font-semibold transition-all">
                                    {menuLoading ? 'Saving...' : 'Add Item'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FoodDashboard;
