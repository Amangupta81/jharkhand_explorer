import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Sparkles, Calendar, Users, Wallet, Heart, MapPin, Utensils, Home,
    Clock, Send, RefreshCw, TrendingDown, Plus, Minus, ChevronDown,
    ChevronUp, Star, PartyPopper, ArrowLeft, Zap, CheckCircle,
    Coffee, Sun, Moon, Sunset, Navigation
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

// ─────────────────────────────────────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────────────────────────────────────

const BUDGET_OPTIONS = [
    { id: 'Economy',  label: 'Economy',  icon: '💰', desc: 'Budget-friendly stays & meals', color: 'from-green-500 to-emerald-600' },
    { id: 'Standard', label: 'Standard', icon: '✈️', desc: 'Comfort with value for money',  color: 'from-blue-500 to-indigo-600' },
    { id: 'Luxury',   label: 'Luxury',   icon: '👑', desc: 'Premium experiences & stays',   color: 'from-purple-500 to-pink-600' },
];

const INTEREST_OPTIONS = [
    { id: 'Adventure', label: 'Adventure', emoji: '🏔️' },
    { id: 'Culture',   label: 'Culture',   emoji: '🏛️' },
    { id: 'Food',      label: 'Food',      emoji: '🍛' },
    { id: 'Relaxation',label: 'Relaxation',emoji: '🌿' },
    { id: 'Nature',    label: 'Nature',    emoji: '🌊' },
    { id: 'History',   label: 'History',   emoji: '🗿' },
];

const COMPANION_OPTIONS = [
    { id: 'Solo',    label: 'Solo',    emoji: '🧳' },
    { id: 'Couple',  label: 'Couple',  emoji: '💑' },
    { id: 'Family',  label: 'Family',  emoji: '👨‍👩‍👧' },
    { id: 'Friends', label: 'Friends', emoji: '👫' },
];

const LOADING_MESSAGES = [
    '🔍 Scanning platform places and destinations...',
    '📍 Clustering locations by proximity...',
    '🧠 AI crafting your personalized route...',
    '🍽️ Pairing the best restaurants to your plan...',
    '🏡 Matching homestays to your budget...',
    '📅 Fine-tuning the daily schedule...',
    '✨ Finalizing your perfect itinerary...',
];

const QUICK_ACTIONS = [
    { id: 'regenerate',     label: 'Regenerate Plan',     icon: <RefreshCw size={14} />,    prompt: 'Regenerate the entire itinerary with a fresh perspective while keeping the same preferences.' },
    { id: 'cheaper',        label: 'Make it Cheaper',     icon: <TrendingDown size={14} />, prompt: 'Make this itinerary more budget-friendly by replacing expensive options with cheaper alternatives.' },
    { id: 'more_food',      label: 'More Food Spots',     icon: <Utensils size={14} />,     prompt: 'Add more unique food spots and dining experiences throughout the trip.' },
    { id: 'more_adventure', label: 'More Adventure',      icon: <Zap size={14} />,          prompt: 'Replace relaxation activities with more adventurous and exciting options.' },
    { id: 'slower_pace',    label: 'Slower Pace',         icon: <Clock size={14} />,        prompt: 'Reduce the number of activities per day and add more leisurely time between spots.' },
];

// ─────────────────────────────────────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────────────────────────────────────

const TimeSlotIcon = ({ slot }) => {
    const map = { Morning: <Coffee size={14} />, Afternoon: <Sun size={14} />, Evening: <Sunset size={14} />, Night: <Moon size={14} /> };
    return map[slot] || <Clock size={14} />;
};

const ActivityCard = ({ activity }) => (
    <motion.div
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        className="flex gap-3 bg-white rounded-2xl p-4 shadow-sm border border-gray-100 hover:shadow-md hover:border-emerald-100 transition-all group"
    >
        <div className="flex flex-col items-center gap-1 shrink-0">
            <div className="w-8 h-8 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center">
                <TimeSlotIcon slot={activity.time_slot} />
            </div>
            <div className="w-px flex-1 bg-gray-100 min-h-[20px]" />
        </div>
        <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
                <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">{activity.time_slot}</span>
                <span className="text-xs px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-100 font-medium">{activity.category}</span>
                {activity.distance_from_previous && activity.distance_from_previous !== 'Starting point' && (
                    <span className="text-xs flex items-center gap-1 text-gray-400">
                        <Navigation size={10} /> {activity.distance_from_previous}
                    </span>
                )}
            </div>
            <p className="font-bold text-gray-900 text-base leading-tight mb-1">{activity.name}</p>
            {activity.reason_for_selection && (
                <p className="text-xs text-gray-500 leading-relaxed">{activity.reason_for_selection}</p>
            )}
        </div>
    </motion.div>
);

const FoodCard = ({ food }) => (
    <div className="flex items-center gap-3 bg-orange-50 rounded-xl p-3 border border-orange-100">
        <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center shrink-0">
            <Utensils size={14} className="text-orange-600" />
        </div>
        <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
                <span className="text-xs font-bold text-orange-600 uppercase">{food.meal}</span>
                {food.cuisine && <span className="text-xs text-orange-400">· {food.cuisine}</span>}
            </div>
            <p className="font-semibold text-gray-800 text-sm truncate">{food.name}</p>
            {food.reason_for_selection && (
                <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{food.reason_for_selection}</p>
            )}
        </div>
    </div>
);

const StayCard = ({ stay }) => (
    <div className="flex items-center gap-3 bg-indigo-50 rounded-xl p-3 border border-indigo-100">
        <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center shrink-0">
            <Home size={14} className="text-indigo-600" />
        </div>
        <div className="flex-1 min-w-0">
            <span className="text-xs font-bold text-indigo-600 uppercase">Tonight's Stay</span>
            <p className="font-semibold text-gray-800 text-sm">{stay.name}</p>
            <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5 truncate">
                <MapPin size={10} /> {stay.location}
                {stay.price_per_night && <span className="ml-1 font-semibold text-indigo-600">{stay.price_per_night}/night</span>}
            </p>
        </div>
    </div>
);

const EventCard = ({ event }) => (
    <div className="flex items-center gap-3 bg-rose-50 rounded-xl p-3 border border-rose-100">
        <div className="w-8 h-8 bg-rose-100 rounded-full flex items-center justify-center shrink-0">
            <PartyPopper size={14} className="text-rose-600" />
        </div>
        <div className="flex-1 min-w-0">
            <span className="text-xs font-bold text-rose-600 uppercase">Event</span>
            <p className="font-semibold text-gray-800 text-sm">{event.name}</p>
            {event.time && <p className="text-xs text-gray-500">🕐 {event.time}</p>}
        </div>
    </div>
);

const DayCard = ({ day, defaultOpen = false }) => {
    const [open, setOpen] = useState(defaultOpen);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden"
        >
            {/* Day Header */}
            <button
                onClick={() => setOpen(!open)}
                className="w-full flex items-center gap-4 p-5 sm:p-6 text-left hover:bg-gray-50 transition-colors"
            >
                <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center text-white font-black text-lg shrink-0 shadow-md shadow-emerald-500/30">
                    {day.day_number}
                </div>
                <div className="flex-1 min-w-0">
                    <p className="text-xs text-gray-500 font-semibold mb-0.5">
                        <Calendar size={11} className="inline mr-1" />{day.date}
                    </p>
                    <h3 className="font-bold text-gray-900 text-base leading-tight truncate">{day.daily_theme}</h3>
                    <p className="text-xs text-gray-400 mt-0.5">
                        {day.activities?.length || 0} activities · {day.food?.length || 0} meals
                        {day.events?.length > 0 && ` · ${day.events.length} event(s)`}
                    </p>
                </div>
                <div className="text-gray-400 shrink-0">
                    {open ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                </div>
            </button>

            {/* Expanded Content */}
            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="overflow-hidden"
                    >
                        <div className="px-5 sm:px-6 pb-6 space-y-5 border-t border-gray-100 pt-4">

                            {/* Activities */}
                            {day.activities?.length > 0 && (
                                <div>
                                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                                        <MapPin size={12} /> Activities
                                    </h4>
                                    <div className="space-y-3">
                                        {day.activities.map((act, i) => (
                                            <ActivityCard key={i} activity={act} />
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Food */}
                            {day.food?.length > 0 && (
                                <div>
                                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                                        <Utensils size={12} /> Meals
                                    </h4>
                                    <div className="space-y-2">
                                        {day.food.map((f, i) => <FoodCard key={i} food={f} />)}
                                    </div>
                                </div>
                            )}

                            {/* Events */}
                            {day.events?.length > 0 && (
                                <div>
                                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                                        <PartyPopper size={12} /> Events
                                    </h4>
                                    <div className="space-y-2">
                                        {day.events.map((ev, i) => <EventCard key={i} event={ev} />)}
                                    </div>
                                </div>
                            )}

                            {/* Stay */}
                            {day.stay?.name && (
                                <div>
                                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                                        <Home size={12} /> Accommodation
                                    </h4>
                                    <StayCard stay={day.stay} />
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

// ─────────────────────────────────────────────────────────────────────────────
// Screen 1: Planning Form
// ─────────────────────────────────────────────────────────────────────────────

const PlanningForm = ({ onGenerate }) => {
    const today = new Date().toISOString().split('T')[0];
    const [days, setDays] = useState(3);
    const [budget, setBudget] = useState('Standard');
    const [interests, setInterests] = useState(['Culture', 'Food']);
    const [startDate, setStartDate] = useState(today);
    const [endDate, setEndDate] = useState('');
    const [companions, setCompanions] = useState('Solo');

    const toggleInterest = (id) =>
        setInterests(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

    const handleGenerate = () => {
        if (!startDate) return alert('Please select a start date.');
        const end = endDate || (() => {
            const d = new Date(startDate);
            d.setDate(d.getDate() + days - 1);
            return d.toISOString().split('T')[0];
        })();
        onGenerate({ days, budget, interests, startDate, endDate: end, companions });
    };

    return (
        <div className="p-4 sm:p-8 max-w-3xl mx-auto space-y-8">
            {/* Hero */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-900 via-teal-800 to-slate-900 p-8 sm:p-10 shadow-2xl border border-emerald-900/50">
                <div className="absolute top-0 right-0 opacity-10 text-[180px] leading-none select-none pointer-events-none">🗺️</div>
                <div className="relative z-10">
                    <div className="flex items-center gap-2 mb-4 bg-white/10 w-fit px-3 py-1.5 rounded-full text-emerald-200 text-sm font-medium border border-white/10 backdrop-blur-md">
                        <Sparkles size={15} /> AI Itinerary Planner
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-bold text-white mb-3 tracking-tight">
                        Design Your Perfect<br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">
                            Jharkhand Getaway ✨
                        </span>
                    </h1>
                    <p className="text-emerald-100/70 text-base">
                        Tell us your preferences — our AI will craft a hyper-personalized, zero-hallucination itinerary using only verified platform data.
                    </p>
                </div>
            </motion.div>

            {/* Form Card */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 sm:p-8 space-y-8">

                {/* Days */}
                <div>
                    <label className="text-sm font-bold text-gray-700 mb-3 block">How many days? <span className="text-emerald-600 font-black text-lg">{days}</span></label>
                    <div className="flex items-center gap-4">
                        <button onClick={() => setDays(d => Math.max(1, d - 1))}
                            className="w-10 h-10 rounded-full border-2 border-gray-200 hover:border-emerald-400 flex items-center justify-center text-gray-600 font-bold transition-all hover:bg-emerald-50">
                            <Minus size={18} />
                        </button>
                        <div className="flex-1 h-2 bg-gray-100 rounded-full relative">
                            <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${(days / 14) * 100}%` }} />
                        </div>
                        <button onClick={() => setDays(d => Math.min(14, d + 1))}
                            className="w-10 h-10 rounded-full border-2 border-gray-200 hover:border-emerald-400 flex items-center justify-center text-gray-600 font-bold transition-all hover:bg-emerald-50">
                            <Plus size={18} />
                        </button>
                    </div>
                    <div className="flex justify-between text-xs text-gray-400 mt-2 px-12"><span>1 day</span><span>14 days</span></div>
                </div>

                {/* Dates */}
                <div>
                    <label className="text-sm font-bold text-gray-700 mb-3 block flex items-center gap-1.5"><Calendar size={15} className="text-emerald-600" /> Travel Dates</label>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="text-xs text-gray-500 mb-1 block">Start Date *</label>
                            <input type="date" min={today} value={startDate} onChange={e => setStartDate(e.target.value)}
                                className="w-full border border-gray-200 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 rounded-xl px-4 py-2.5 text-sm outline-none transition-all" />
                        </div>
                        <div>
                            <label className="text-xs text-gray-500 mb-1 block">End Date (optional)</label>
                            <input type="date" min={startDate || today} value={endDate} onChange={e => setEndDate(e.target.value)}
                                className="w-full border border-gray-200 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 rounded-xl px-4 py-2.5 text-sm outline-none transition-all" />
                        </div>
                    </div>
                </div>

                {/* Budget */}
                <div>
                    <label className="text-sm font-bold text-gray-700 mb-3 block flex items-center gap-1.5"><Wallet size={15} className="text-emerald-600" /> Budget</label>
                    <div className="grid grid-cols-3 gap-3">
                        {BUDGET_OPTIONS.map(b => (
                            <button key={b.id} onClick={() => setBudget(b.id)}
                                className={`relative p-4 rounded-2xl border-2 transition-all text-left ${
                                    budget === b.id
                                        ? 'border-emerald-500 bg-emerald-50 shadow-md shadow-emerald-500/10'
                                        : 'border-gray-200 hover:border-gray-300 bg-white'
                                }`}>
                                {budget === b.id && (
                                    <div className="absolute top-2 right-2"><CheckCircle size={14} className="text-emerald-500" /></div>
                                )}
                                <span className="text-2xl block mb-1">{b.icon}</span>
                                <p className="font-bold text-sm text-gray-800">{b.label}</p>
                                <p className="text-xs text-gray-400 mt-0.5 leading-tight">{b.desc}</p>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Interests */}
                <div>
                    <label className="text-sm font-bold text-gray-700 mb-3 block flex items-center gap-1.5"><Heart size={15} className="text-emerald-600" /> Interests <span className="font-normal text-gray-400">(select all that apply)</span></label>
                    <div className="flex flex-wrap gap-2">
                        {INTEREST_OPTIONS.map(it => (
                            <button key={it.id} onClick={() => toggleInterest(it.id)}
                                className={`flex items-center gap-2 px-4 py-2 rounded-full border-2 font-semibold text-sm transition-all ${
                                    interests.includes(it.id)
                                        ? 'bg-emerald-600 border-emerald-600 text-white shadow-md shadow-emerald-500/20'
                                        : 'border-gray-200 text-gray-600 hover:border-emerald-300 hover:text-emerald-700'
                                }`}>
                                <span>{it.emoji}</span> {it.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Companions */}
                <div>
                    <label className="text-sm font-bold text-gray-700 mb-3 block flex items-center gap-1.5"><Users size={15} className="text-emerald-600" /> Travelling as</label>
                    <div className="grid grid-cols-4 gap-3">
                        {COMPANION_OPTIONS.map(c => (
                            <button key={c.id} onClick={() => setCompanions(c.id)}
                                className={`py-4 rounded-2xl border-2 flex flex-col items-center gap-1.5 font-semibold text-sm transition-all ${
                                    companions === c.id
                                        ? 'border-emerald-500 bg-emerald-50 text-emerald-700 shadow-md shadow-emerald-500/10'
                                        : 'border-gray-200 text-gray-600 hover:border-gray-300'
                                }`}>
                                <span className="text-2xl">{c.emoji}</span>
                                {c.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Generate Button */}
                <button onClick={handleGenerate}
                    disabled={interests.length === 0}
                    className="w-full py-4 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 disabled:from-gray-300 disabled:to-gray-300 text-white font-black text-lg rounded-2xl transition-all shadow-xl shadow-emerald-500/30 flex items-center justify-center gap-3">
                    <Sparkles size={22} />
                    Generate My Itinerary
                </button>
                {interests.length === 0 && (
                    <p className="text-xs text-center text-red-400">Select at least one interest to continue.</p>
                )}
            </motion.div>
        </div>
    );
};

// ─────────────────────────────────────────────────────────────────────────────
// Screen 2: Loading
// ─────────────────────────────────────────────────────────────────────────────

const LoadingScreen = () => {
    const [msgIdx, setMsgIdx] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => setMsgIdx(i => (i + 1) % LOADING_MESSAGES.length), 1800);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="flex items-center justify-center min-h-[70vh] p-8">
            <div className="text-center max-w-md">
                {/* Animated brain */}
                <div className="relative w-28 h-28 mx-auto mb-8">
                    <div className="absolute inset-0 rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 animate-ping opacity-20" />
                    <div className="absolute inset-2 rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 animate-ping opacity-30" style={{ animationDelay: '0.3s' }} />
                    <div className="relative w-28 h-28 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full flex items-center justify-center shadow-2xl shadow-emerald-500/40">
                        <span className="text-5xl">🧠</span>
                    </div>
                </div>

                <h2 className="text-2xl font-black text-gray-800 mb-3">Crafting Your Plan</h2>
                <p className="text-gray-500 mb-8">Our AI is analyzing platform data and building your personalized itinerary...</p>

                {/* Progress messages */}
                <AnimatePresence mode="wait">
                    <motion.div
                        key={msgIdx}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="bg-emerald-50 border border-emerald-100 rounded-2xl px-6 py-4 text-emerald-700 font-semibold text-sm"
                    >
                        {LOADING_MESSAGES[msgIdx]}
                    </motion.div>
                </AnimatePresence>

                {/* Progress dots */}
                <div className="flex justify-center gap-2 mt-6">
                    {LOADING_MESSAGES.map((_, i) => (
                        <div key={i} className={`w-2 h-2 rounded-full transition-all duration-500 ${i <= msgIdx ? 'bg-emerald-500' : 'bg-gray-200'}`} />
                    ))}
                </div>
            </div>
        </div>
    );
};

// ─────────────────────────────────────────────────────────────────────────────
// Screen 3: Itinerary Timeline
// ─────────────────────────────────────────────────────────────────────────────

const ItineraryView = ({ itinerary, itineraryId, userInput, onReset, onRefine, refining }) => {
    const [showExplain, setShowExplain] = useState(false);
    const [chatInput, setChatInput] = useState('');
    const chatRef = useRef(null);

    const handleQuickAction = (prompt) => onRefine(prompt);
    const handleChatSend = () => {
        if (!chatInput.trim()) return;
        onRefine(chatInput);
        setChatInput('');
    };

    return (
        <div className="max-w-3xl mx-auto p-4 sm:p-6 space-y-6 pb-32">

            {/* Back button */}
            <button onClick={onReset}
                className="flex items-center gap-2 text-gray-500 hover:text-gray-800 text-sm font-semibold transition-colors">
                <ArrowLeft size={16} /> Plan a new trip
            </button>

            {/* Hero Summary Card */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-900 via-teal-800 to-slate-900 p-6 sm:p-8 shadow-2xl border border-emerald-900/30">
                <div className="absolute top-0 right-0 opacity-10 text-[150px] leading-none select-none pointer-events-none">🗺️</div>
                <div className="relative z-10">
                    {/* Metadata chips */}
                    <div className="flex flex-wrap gap-2 mb-4">
                        <span className="bg-white/10 border border-white/20 text-emerald-200 text-xs px-3 py-1.5 rounded-full font-semibold flex items-center gap-1">
                            <Calendar size={11} /> {userInput?.days} days
                        </span>
                        <span className="bg-white/10 border border-white/20 text-emerald-200 text-xs px-3 py-1.5 rounded-full font-semibold flex items-center gap-1">
                            <Wallet size={11} /> {userInput?.budget}
                        </span>
                        <span className="bg-white/10 border border-white/20 text-emerald-200 text-xs px-3 py-1.5 rounded-full font-semibold flex items-center gap-1">
                            <Users size={11} /> {userInput?.companions}
                        </span>
                        {userInput?.interests?.map(i => (
                            <span key={i} className="bg-emerald-600/30 border border-emerald-500/30 text-emerald-200 text-xs px-3 py-1.5 rounded-full font-semibold">{i}</span>
                        ))}
                    </div>

                    <h1 className="text-2xl sm:text-3xl font-black text-white mb-3 leading-tight">
                        Your Jharkhand Adventure 🌿
                    </h1>

                    {itinerary.summary && (
                        <p className="text-emerald-100/80 text-sm leading-relaxed mb-4">{itinerary.summary}</p>
                    )}

                    {/* Budget */}
                    {itinerary.total_estimated_budget && (
                        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-3 inline-flex items-center gap-2">
                            <Wallet size={16} className="text-emerald-300" />
                            <span className="text-white font-bold text-sm">Estimated Budget: {itinerary.total_estimated_budget}</span>
                        </div>
                    )}
                </div>
            </motion.div>

            {/* Explainability Accordion */}
            {itinerary.explainability && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
                    className="bg-amber-50 border border-amber-100 rounded-2xl overflow-hidden">
                    <button onClick={() => setShowExplain(!showExplain)}
                        className="w-full flex items-center justify-between p-4 text-left">
                        <span className="flex items-center gap-2 font-bold text-amber-800 text-sm">
                            <Sparkles size={16} className="text-amber-500" /> Why this plan was chosen for you
                        </span>
                        {showExplain ? <ChevronUp size={16} className="text-amber-500" /> : <ChevronDown size={16} className="text-amber-500" />}
                    </button>
                    <AnimatePresence>
                        {showExplain && (
                            <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
                                <p className="px-4 pb-4 text-amber-700 text-sm leading-relaxed">{itinerary.explainability}</p>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>
            )}

            {/* Quick Actions */}
            <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Quick Modifications</p>
                <div className="flex gap-2 flex-wrap">
                    {QUICK_ACTIONS.map(qa => (
                        <button key={qa.id} onClick={() => handleQuickAction(qa.prompt)}
                            disabled={refining}
                            className="flex items-center gap-1.5 px-4 py-2 bg-white border-2 border-gray-200 hover:border-emerald-400 hover:text-emerald-700 hover:bg-emerald-50 text-gray-600 text-xs font-semibold rounded-full transition-all disabled:opacity-50">
                            {qa.icon} {qa.label}
                        </button>
                    ))}
                </div>
                {refining && (
                    <p className="text-xs text-emerald-600 font-semibold mt-2 flex items-center gap-1">
                        <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                        AI is refining your plan...
                    </p>
                )}
            </div>

            {/* Day-by-Day Timeline */}
            <div>
                <h2 className="text-lg font-black text-gray-800 mb-4 flex items-center gap-2">
                    <MapPin size={18} className="text-emerald-600" /> Day-by-Day Itinerary
                </h2>
                <div className="space-y-4">
                    {itinerary.days?.map((day, idx) => (
                        <DayCard key={day.day_number || idx} day={day} defaultOpen={idx === 0} />
                    ))}
                </div>
            </div>

            {/* Floating "Ask AI to Modify" Chat */}
            <div className="fixed bottom-0 left-0 right-0 z-50 p-4 bg-white/90 backdrop-blur-xl border-t border-gray-200 shadow-lg">
                <div className="max-w-3xl mx-auto">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center shrink-0">
                            <Sparkles size={14} className="text-emerald-600" />
                        </div>
                        <div className="flex-1 relative">
                            <input
                                ref={chatRef}
                                type="text"
                                value={chatInput}
                                onChange={e => setChatInput(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && handleChatSend()}
                                placeholder='Ask AI: "Add a morning yoga activity" or "Replace all Non-Veg meals"...'
                                disabled={refining}
                                className="w-full bg-gray-100 focus:bg-white border border-gray-200 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 rounded-full py-2.5 pl-4 pr-12 text-sm outline-none transition-all disabled:opacity-60"
                            />
                            <button onClick={handleChatSend} disabled={refining || !chatInput.trim()}
                                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-300 text-white rounded-full flex items-center justify-center transition-colors">
                                <Send size={13} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// ─────────────────────────────────────────────────────────────────────────────
// Main Page: State Machine
// ─────────────────────────────────────────────────────────────────────────────

const ItineraryPlannerPage = () => {
    const [screen, setScreen] = useState('form'); // 'form' | 'loading' | 'result'
    const [itinerary, setItinerary] = useState(null);
    const [itineraryId, setItineraryId] = useState(null);
    const [userInput, setUserInput] = useState(null);
    const [refining, setRefining] = useState(false);
    const [error, setError] = useState(null);

    const handleGenerate = async (formData) => {
        setUserInput(formData);
        setScreen('loading');
        setError(null);

        try {
            const res = await fetch('/api/ai/itinerary/generate', {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });
            const data = await res.json();

            if (data.success) {
                setItinerary(data.itinerary);
                setItineraryId(data.itineraryId);
                setScreen('result');
            } else {
                setError(data.message || 'Failed to generate itinerary.');
                setScreen('form');
            }
        } catch (err) {
            setError('Connection error. Please check your internet and try again.');
            setScreen('form');
        }
    };

    const handleRefine = async (modificationRequest) => {
        if (refining) return;
        setRefining(true);

        try {
            const res = await fetch('/api/ai/itinerary/refine', {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    itineraryId,
                    currentItinerary: itinerary,
                    modificationRequest,
                }),
            });
            const data = await res.json();
            if (data.success) {
                setItinerary(data.itinerary);
                if (data.itineraryId) setItineraryId(data.itineraryId);
            } else {
                alert(data.message || 'Refinement failed. Please try again.');
            }
        } catch {
            alert('Connection error during refinement.');
        } finally {
            setRefining(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {error && (
                <div className="max-w-2xl mx-auto mt-6 mx-4 sm:mx-auto">
                    <div className="bg-red-50 border border-red-100 rounded-2xl p-4 flex items-start gap-3">
                        <span className="text-red-500 text-lg shrink-0">⚠️</span>
                        <div>
                            <p className="font-bold text-red-700 text-sm">Generation Failed</p>
                            <p className="text-red-600 text-sm mt-0.5">{error}</p>
                        </div>
                        <button onClick={() => setError(null)} className="ml-auto text-red-400 hover:text-red-600">✕</button>
                    </div>
                </div>
            )}

            <AnimatePresence mode="wait">
                {screen === 'form' && (
                    <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                        <PlanningForm onGenerate={handleGenerate} />
                    </motion.div>
                )}
                {screen === 'loading' && (
                    <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                        <LoadingScreen />
                    </motion.div>
                )}
                {screen === 'result' && itinerary && (
                    <motion.div key="result" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                        <ItineraryView
                            itinerary={itinerary}
                            itineraryId={itineraryId}
                            userInput={userInput}
                            onReset={() => { setScreen('form'); setItinerary(null); }}
                            onRefine={handleRefine}
                            refining={refining}
                        />
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default ItineraryPlannerPage;
