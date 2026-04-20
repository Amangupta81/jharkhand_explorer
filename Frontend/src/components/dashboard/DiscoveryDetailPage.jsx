import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { 
    MapPin, Star, Calendar, Clock, Ticket, ArrowLeft, Heart, 
    Share2, Sparkles, Navigation, Bookmark, Image as ImageIcon
} from 'lucide-react';

const DiscoveryDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [discovery, setDiscovery] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isSaved, setIsSaved] = useState(false);

    useEffect(() => {
        const fetchDiscovery = async () => {
            try {
                const { data } = await axios.get(`/api/discovery/${id}`, { withCredentials: true });
                if (data.success) {
                    setDiscovery(data.discovery);
                }
            } catch (error) {
                console.error("Failed to fetch discovery", error);
            } finally {
                setLoading(false);
            }
        };

        const checkSavedStatus = async () => {
            try {
                const res = await fetch('/api/user/saved-places', { credentials: 'include' });
                const data = await res.json();
                if (data.success) {
                    setIsSaved(data.savedPlaces.some(sp => (sp.placeId?._id || sp.placeId) === id));
                }
            } catch (e) {}
        };

        fetchDiscovery();
        checkSavedStatus();
    }, [id]);

    const handleSaveToggle = async () => {
        try {
            if (isSaved) {
                const res = await fetch(`/api/user/saved-places/${id}`, { method: 'DELETE', credentials: 'include' });
                if ((await res.json()).success) setIsSaved(false);
            } else {
                const res = await fetch('/api/user/save-place', { 
                    method: 'POST', credentials: 'include', 
                    headers: { 'Content-Type': 'application/json' }, 
                    body: JSON.stringify({ placeId: id }) 
                });
                if ((await res.json()).success) setIsSaved(true);
            }
        } catch (error) {
            console.error('Save toggle failed:', error);
        }
    };

    if (loading) {
        return (
            <div className="p-8 max-w-5xl mx-auto space-y-6 animate-pulse">
                <div className="h-96 bg-gray-200 dark:bg-gray-800 rounded-3xl w-full" />
                <div className="h-10 bg-gray-200 dark:bg-gray-800 rounded w-1/3" />
                <div className="h-32 bg-gray-200 dark:bg-gray-800 rounded w-full" />
            </div>
        );
    }

    if (!discovery) {
        return (
            <div className="p-20 text-center text-gray-500 flex flex-col items-center">
                <MapPin size={48} className="mb-4 opacity-50" />
                <h2 className="text-2xl font-bold dark:text-gray-200">Destination Not Found</h2>
                <button onClick={() => navigate('/dashboard')} className="mt-6 text-emerald-600 font-semibold hover:underline flex items-center gap-2">
                    <ArrowLeft size={16} /> Back to Dashboard
                </button>
            </div>
        );
    }

    const imgSrc = discovery.images?.[0]
        ? discovery.images[0].startsWith('http') ? discovery.images[0] : `http://localhost:5000${discovery.images[0]}`
        : 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80';

    return (
        <div className="max-w-6xl mx-auto pb-24">
            {/* Top Nav Actions */}
            <div className="flex justify-between items-center px-4 sm:px-8 pt-6 pb-4">
                <button onClick={() => navigate(-1)} className="p-2.5 bg-white dark:bg-gray-800 rounded-full shadow-sm hover:shadow-md transition-all text-gray-600 dark:text-gray-300 border border-gray-100 dark:border-gray-700 hover:-translate-x-1">
                    <ArrowLeft size={20} />
                </button>
                <div className="flex gap-3">
                    <button className="p-2.5 bg-white dark:bg-gray-800 rounded-full shadow-sm hover:shadow-md transition-all text-gray-600 dark:text-gray-300 border border-gray-100 dark:border-gray-700">
                        <Share2 size={20} />
                    </button>
                    <button onClick={handleSaveToggle} className={`p-2.5 bg-white dark:bg-gray-800 rounded-full shadow-sm hover:shadow-md transition-all border border-gray-100 dark:border-gray-700 ${isSaved ? 'text-rose-500' : 'text-gray-600 dark:text-gray-300 hover:text-rose-500'}`}>
                        <Heart size={20} className={isSaved ? 'fill-rose-500' : ''} />
                    </button>
                </div>
            </div>

            {/* Hero Image Section */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="px-4 sm:px-8">
                <div className="relative h-[60vh] min-h-[400px] w-full rounded-[3rem] overflow-hidden shadow-2xl">
                    <img src={imgSrc} alt={discovery.title} className="w-full h-full object-cover" />
                    
                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>

                    {/* Hero Content */}
                    <div className="absolute bottom-0 left-0 w-full p-8 sm:p-12">
                        <div className="flex flex-wrap items-center gap-3 mb-4">
                            <span className="bg-emerald-500 text-white text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider shadow-lg shadow-emerald-500/30">
                                {discovery.category}
                            </span>
                            {discovery.rating > 0 && (
                                <span className="bg-black/60 backdrop-blur-md border border-white/10 text-white text-sm font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5">
                                    <Star size={14} className="text-amber-400 fill-amber-400" /> {discovery.rating} Rating
                                </span>
                            )}
                        </div>
                        <h1 className="text-4xl sm:text-6xl font-black text-white mb-3 shadow-black/50 drop-shadow-lg">{discovery.title}</h1>
                        <p className="text-lg text-gray-200 flex items-center gap-2 drop-shadow-md font-medium">
                            <MapPin size={20} className="text-emerald-400" /> {discovery.location?.address}
                        </p>
                    </div>
                </div>
            </motion.div>

            {/* Content Split */}
            <div className="px-4 sm:px-8 mt-12 grid grid-cols-1 lg:grid-cols-3 gap-12">
                
                {/* Main Content Area (Left 2 Col) */}
                <div className="lg:col-span-2 space-y-10">
                    
                    {/* Highlights Tags */}
                    {discovery.highlights && discovery.highlights.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                            {discovery.highlights.map((h, i) => (
                                <span key={i} className="px-4 py-2 bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400 rounded-xl text-sm font-semibold border border-emerald-100 dark:border-emerald-800/50 flex items-center gap-1.5">
                                    <Sparkles size={14} /> {h}
                                </span>
                            ))}
                        </div>
                    )}

                    {/* About Section */}
                    <section>
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">About the Destination</h2>
                        <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-lg whitespace-pre-wrap">
                            {discovery.description}
                        </p>
                    </section>
                </div>

                {/* Right Info Panel */}
                <div className="space-y-6">
                    {/* Key Info Card */}
                    <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 border border-gray-100 dark:border-gray-700 shadow-xl shadow-gray-200/50 dark:shadow-none">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Excursion Details</h3>
                        
                        <div className="space-y-6">
                            <div className="flex items-start gap-4">
                                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-2xl"><Calendar size={20} /></div>
                                <div>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Best Time to Visit</p>
                                    <p className="text-gray-900 dark:text-white font-bold">{discovery.bestTime || 'Year Round'}</p>
                                </div>
                            </div>
                            
                            <div className="flex items-start gap-4">
                                <div className="p-3 bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 rounded-2xl"><Clock size={20} /></div>
                                <div>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Ideal Duration</p>
                                    <p className="text-gray-900 dark:text-white font-bold">{discovery.idealDuration || '1-2 Hours'}</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-4">
                                <div className="p-3 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded-2xl"><Ticket size={20} /></div>
                                <div>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Entry Fee</p>
                                    <p className="text-gray-900 dark:text-white font-bold">{discovery.entryFee || 'Free'}</p>
                                </div>
                            </div>
                        </div>

                        <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-700">
                            <button className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 transition-all hover:-translate-y-1">
                                <Navigation size={18} /> Get Directions
                            </button>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default DiscoveryDetailPage;
