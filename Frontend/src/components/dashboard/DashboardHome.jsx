import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, MapPin, Heart, Eye, ArrowRight, Calendar, Star, Clock, Home, Utensils } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

// ─── Haversine Distance Formula ──────────────────────────────────────────────
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLon / 2) *
    Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return (R * c).toFixed(1);
};

// ─── Skeleton Card ────────────────────────────────────────────────────────────
const SkeletonCard = () => (
  <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100 animate-pulse">
    <div className="h-48 bg-gray-200" />
    <div className="p-5 space-y-3">
      <div className="h-5 bg-gray-200 rounded-lg w-3/4" />
      <div className="h-4 bg-gray-200 rounded-lg w-1/2" />
    </div>
  </div>
);

// ─── Top Foods Static (kept for UI richness) ──────────────────────────────────
const topFoods = [
  { id: 1, name: 'Dhuska Platter', place: 'Ranchi Food Walk', img: 'https://images.unsplash.com/photo-1589302168068-964664d93cb0?w=300&q=80' },
  { id: 2, name: 'Litti Chokha', place: 'Desi Swad', img: 'https://images.unsplash.com/photo-1626804475297-41609ea373eb?w=300&q=80' },
  { id: 3, name: 'Rugra Curry', place: 'Tribal Kitchen', img: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=300&q=80' },
];

const POLL_INTERVAL = 30000; // 30 seconds for real-time polling

const DashboardHome = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('All');
  const [categories, setCategories] = useState(['All']);
  const [discoveries, setDiscoveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState(null);
  const [savedPlaceIds, setSavedPlaceIds] = useState(new Set());
  const [savingId, setSavingId] = useState(null);

  // ── Get user's geolocation on mount ────────────────────────────────────────
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        (err) => console.warn('Geolocation denied:', err.message)
      );
    }
  }, []);

  // ── Fetch saved places to know which hearts to fill ────────────────────────
  useEffect(() => {
    const fetchSavedPlaces = async () => {
      try {
        const res = await fetch('/api/user/saved-places', { credentials: 'include' });
        const data = await res.json();
        if (data.success) {
          const ids = new Set(data.savedPlaces.map((sp) => sp.placeId?._id || sp.placeId));
          setSavedPlaceIds(ids);
        }
      } catch (err) {
        console.error('Failed to fetch saved places:', err);
      }
    };
    fetchSavedPlaces();
  }, []);

  // ── Fetch discovery data + derive categories ────────────────────────────────
  const fetchDiscoveries = useCallback(async () => {
    try {
      const query = activeTab !== 'All' ? `?category=${encodeURIComponent(activeTab)}` : '';
      const res = await fetch(`/api/discovery${query}`);
      const data = await res.json();
      if (data.success) {
        setDiscoveries(data.discoveries);
        // Derive unique tabs from ALL items only on initial fetch
        if (activeTab === 'All' && data.discoveries.length > 0) {
          const unique = ['All', ...new Set(data.discoveries.map((d) => d.category))];
          setCategories(unique);
        }
      }
    } catch (err) {
      console.error('Failed to fetch discoveries:', err);
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  // Initial + polling every 30s for real-time Super Admin updates
  useEffect(() => {
    setLoading(true);
    fetchDiscoveries();
    const intervalId = setInterval(fetchDiscoveries, POLL_INTERVAL);
    return () => clearInterval(intervalId);
  }, [fetchDiscoveries]);

  // ── Save / Unsave a place ──────────────────────────────────────────────────
  const handleSaveToggle = async (placeId) => {
    setSavingId(placeId);
    const isSaved = savedPlaceIds.has(placeId);

    try {
      if (isSaved) {
        const res = await fetch(`/api/user/saved-places/${placeId}`, {
          method: 'DELETE',
          credentials: 'include',
        });
        const data = await res.json();
        if (data.success) {
          setSavedPlaceIds((prev) => {
            const next = new Set(prev);
            next.delete(placeId);
            return next;
          });
        }
      } else {
        const res = await fetch('/api/user/save-place', {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ placeId }),
        });
        const data = await res.json();
        if (data.success) {
          setSavedPlaceIds((prev) => new Set([...prev, placeId]));
        }
      }
    } catch (err) {
      console.error('Save toggle failed:', err);
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto space-y-8">

      {/* 1. Smart Planning Widget (Hero Section) */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-900 via-emerald-800 to-stone-900 border border-emerald-900/50 shadow-2xl p-8 sm:p-10"
      >
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <MapPin size={200} />
        </div>

        <div className="relative z-10 max-w-2xl">
          <div className="flex items-center gap-2 mb-4 bg-white/10 w-fit px-3 py-1.5 rounded-full text-emerald-200 text-sm font-medium border border-white/10 backdrop-blur-md">
            <Sparkles size={16} />
            <span>AI Trip Planner</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold text-white mb-4 tracking-tight">
            Design your perfect getaway instantly.
          </h1>
          <p className="text-emerald-100/80 text-lg mb-8">
            Tell us your preferences and let our AI craft a personalized itinerary using only real Jharkhand data.
          </p>

          <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-3 flex flex-col sm:flex-row gap-3 border border-white/20">
            <div className="flex-1 bg-white/5 rounded-xl px-4 py-3 flex items-center gap-3">
              <Calendar size={20} className="text-emerald-300 shrink-0" />
              <span className="text-white/70 text-sm font-medium">Days, budget, interests & more</span>
            </div>
            <button
              onClick={() => navigate('/dashboard/itinerary')}
              className="bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-white rounded-xl px-8 py-3 font-bold transition-all shadow-lg shadow-emerald-500/30 whitespace-nowrap flex items-center gap-2"
            >
              <Sparkles size={18} /> Generate Trip
            </button>
          </div>
        </div>
      </motion.section>

      {/* Main Grid Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

        {/* Left Content Area (8 cols) */}
        <div className="lg:col-span-8 space-y-8">

          {/* 2. Discovery Module */}
          <section>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-800 tracking-tight">Explore Jharkhand</h2>
              <button className="text-emerald-600 font-semibold text-sm hover:text-emerald-700 flex items-center gap-1 group">
                View All <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </div>

            {/* Filter Tabs — Dynamically derived from DB */}
            <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-hide">
              {categories.map((tab) => (
                <button
                  key={tab}
                  onClick={() => { setActiveTab(tab); setLoading(true); }}
                  className={`px-5 py-2 rounded-full text-sm font-semibold transition-all whitespace-nowrap
                    ${activeTab === tab
                      ? 'bg-gray-900 text-white shadow-md'
                      : 'bg-white text-gray-600 border border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Discovery Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-2">
              <AnimatePresence mode="wait">
                {loading ? (
                  // Skeleton Loaders
                  <>
                    {[1, 2, 3, 4].map((n) => <SkeletonCard key={n} />)}
                  </>
                ) : discoveries.length === 0 ? (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="col-span-2 flex flex-col items-center justify-center py-20 text-gray-400"
                  >
                    <MapPin size={48} className="mb-4 opacity-30" />
                    <p className="text-lg font-semibold">No places found in this category.</p>
                    <p className="text-sm mt-1">Super Admin hasn't added any yet.</p>
                  </motion.div>
                ) : (
                  discoveries.map((item, idx) => {
                    const isSaved = savedPlaceIds.has(item._id);
                    const isSaving = savingId === item._id;
                    const distance =
                      userLocation && item.location?.latitude && item.location?.longitude
                        ? calculateDistance(
                          userLocation.lat,
                          userLocation.lng,
                          item.location.latitude,
                          item.location.longitude
                        )
                        : null;

                    const imgSrc = item.images?.[0]
                      ? item.images[0].startsWith('http')
                        ? item.images[0]
                        : `http://localhost:5000${item.images[0]}`
                      : 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=500&q=80';

                    return (
                      <motion.div
                        key={item._id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ delay: idx * 0.07 }}
                        className="group bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer"
                      >
                        <div className="relative h-48 overflow-hidden bg-gray-200">
                          <img
                            src={imgSrc}
                            alt={item.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                          />
                          {/* Save Heart Button */}
                          <button
                            onClick={(e) => { e.stopPropagation(); handleSaveToggle(item._id); }}
                            disabled={isSaving}
                            className={`absolute top-4 right-4 backdrop-blur-sm p-2 rounded-full transition-all duration-200 shadow-md
                              ${isSaved
                                ? 'bg-rose-500 text-white scale-110'
                                : 'bg-white/90 text-gray-400 hover:text-rose-500 hover:bg-white'
                              } ${isSaving ? 'opacity-60 cursor-wait' : ''}`}
                          >
                            <Heart size={18} className={isSaved ? 'fill-white' : ''} />
                          </button>
                          {/* Rating Badge */}
                          <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-md text-white text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1">
                            <Star size={14} className="text-amber-400 fill-amber-400" />
                            {item.rating || '—'}
                          </div>
                          {/* Category Tag */}
                          <div className="absolute bottom-4 right-4 bg-emerald-600/80 backdrop-blur-md text-white text-xs font-semibold px-2.5 py-1 rounded-lg">
                            {item.category}
                          </div>
                        </div>
                        <div className="p-5">
                          <div className="flex justify-between items-start mb-2">
                            <h3 className="text-lg font-bold text-gray-900 leading-tight">{item.title}</h3>
                            <button onClick={(e) => { e.stopPropagation(); navigate(`/dashboard/discovery/${item._id}`); }} className="text-gray-400 hover:text-emerald-600 transition-colors">
                              <Eye size={18} />
                            </button>
                          </div>
                          {item.description && (
                            <p className="text-sm text-gray-500 mb-3 line-clamp-2">{item.description}</p>
                          )}
                          <div className="flex items-center gap-3 text-sm font-medium text-gray-500">
                            {distance !== null ? (
                              <span className="flex items-center gap-1 text-emerald-600 font-semibold">
                                <MapPin size={14} /> {distance} km away
                              </span>
                            ) : item.location?.address ? (
                              <span className="flex items-center gap-1">
                                <MapPin size={14} /> {item.location.address}
                              </span>
                            ) : null}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })
                )}
              </AnimatePresence>
            </div>
          </section>

          {/* 3. Top Foods Section */}
          <section className="bg-emerald-50 rounded-3xl p-6 sm:p-8 border border-emerald-100">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Top Foods Near You</h2>
                <p className="text-sm text-gray-500 mt-1 font-medium">Because you are exploring Ranchi</p>
              </div>
              <button className="p-2 bg-white rounded-full text-emerald-600 shadow-sm hover:shadow-md transition-shadow">
                <ArrowRight size={20} />
              </button>
            </div>

            <div className="flex gap-6 overflow-x-auto pb-4 scrollbar-hide snap-x">
              {topFoods.map((food) => (
                <div key={food.id} className="min-w-[200px] snap-start group cursor-pointer">
                  <div className="h-32 rounded-2xl overflow-hidden bg-gray-200 mb-3 shadow-sm group-hover:shadow-lg transition-shadow">
                    <img src={food.img} alt={food.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  </div>
                  <h4 className="font-bold text-gray-800">{food.name}</h4>
                  <p className="text-xs text-gray-500 font-medium flex items-center gap-1 mt-1">
                    <Utensils size={12} /> {food.place}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Content Area: User Context Panel (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100 sticky top-6">
            <h3 className="text-lg font-bold text-gray-900 mb-6">Your Trip Snapshot</h3>

            {/* Upcoming Booking */}
            <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 mb-6">
              <div className="flex items-start justify-between mb-3">
                <div className="bg-blue-100 p-2 rounded-lg text-blue-600">
                  <Home size={18} />
                </div>
                <span className="bg-blue-600 text-white text-[10px] uppercase font-bold px-2 py-1 rounded-full tracking-wider">Confirmed</span>
              </div>
              <h4 className="font-bold text-gray-900">Betla Forest Resthouse</h4>
              <p className="text-sm text-gray-600 mt-1 flex items-center gap-1">
                <Clock size={14} className="text-gray-400" /> Oct 15 - 17
              </p>
            </div>

            {/* Budget Usage */}
            <div className="mb-6">
              <div className="flex justify-between items-end mb-2">
                <span className="text-sm font-bold text-gray-600">Budget Usage</span>
                <span className="text-sm font-bold text-gray-900">₹8,500 / <span className="text-gray-400">₹15k</span></span>
              </div>
              <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full w-[56%]"></div>
              </div>
            </div>

            {/* Saved Places Count — Dynamic */}
            <div className="space-y-3">
              <button className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 text-left transition-colors border border-transparent hover:border-gray-100 group">
                <div className="flex items-center gap-3">
                  <Heart size={18} className="text-rose-500 fill-rose-500" />
                  <span className="font-semibold text-sm text-gray-700">
                    Saved Places ({savedPlaceIds.size})
                  </span>
                </div>
                <ArrowRight size={16} className="text-gray-300 group-hover:text-gray-600" />
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default DashboardHome;
