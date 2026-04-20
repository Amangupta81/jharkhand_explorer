import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UtensilsCrossed, X, Send, Sparkles, Bot, MapPin, Star, Clock } from 'lucide-react';
import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

// ── Time of day helper ────────────────────────────────────────────────────────
const getTimeOfDay = () => {
    const h = new Date().getHours();
    if (h >= 5  && h < 11) return 'morning (breakfast time)';
    if (h >= 11 && h < 15) return 'afternoon (lunch time)';
    if (h >= 15 && h < 19) return 'evening (snack time)';
    return 'night (dinner time)';
};

// ── Build system prompt with live restaurant context ─────────────────────────
const buildSystemPrompt = (restaurants, userLocation) => {
    const timeOfDay = getTimeOfDay();

    const restaurantContext = restaurants.length > 0
        ? restaurants.map((r, i) =>
            `${i + 1}. ${r.name} | Rating: ${r.rating ? r.rating + '⭐' : 'N/A'} | ${r.priceLevel} | ` +
            `${r.distKm ? '📍 ' + r.distKm + ' km away' : r.address || 'Jharkhand'} | ` +
            `${r.openNow === true ? '🟢 Open' : r.openNow === false ? '🔴 Closed' : '🕐 Hours unknown'} | ` +
            `Hours: ${r.openHours} | Cuisines: ${r.cuisines?.join(', ') || 'Various'} | ` +
            `Dishes: ${r.dishes?.slice(0, 5).join(', ') || 'Ask for menu'}`
        ).join('\n')
        : 'No registered vendor restaurants available yet.';

    return `You are an expert AI Food & Restaurant Assistant for the Jharkhand Explorer Smart Tourism Platform.
You are a friendly, knowledgeable local food guide helping tourists discover the best food experiences in Jharkhand, India.

CURRENT CONTEXT:
- Time of Day: ${timeOfDay}
- User Location: ${userLocation ? `Lat ${userLocation.lat}, Lng ${userLocation.lng}` : 'Jharkhand, India (exact location not detected)'}
- Current Date/Time: ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}

REGISTERED RESTAURANTS ON THIS PLATFORM:
${restaurantContext}

YOUR RESPONSIBILITIES:
1. Recommend restaurants from the registered list above (prioritize these over generic suggestions).
2. Suggest 3-5 dishes based on cuisine type, time of day (${timeOfDay}), dietary preference, and context.
3. Detect and respond to user intent: "hungry" = quick nearby food; "romantic dinner" = premium (₹₹₹); "cheap food" = budget (₹); "local cuisine" = Jharkhand specialties.
4. For Jharkhand specialties, mention: Dhuska, Litti Chokha, Rugra Curry, Handia, Pittha, Chilka Roti, Bamboo Shoot Curry.
5. If user asks about booking, guide them to use the "Book Table" button on the restaurant card.
6. Be conversational but concise. Never fabricate restaurant data.

STRICT RESPONSE FORMAT (always use this):
👉 Recommended Restaurants:
1. [Name] – ⭐[Rating] – 📍[Distance/Location] – [🟢 Open / 🔴 Closed]
2. [Name] – ⭐[Rating] – 📍[Distance/Location] – [Status]

👉 Suggested Dishes:
• [Dish 1 with brief note]
• [Dish 2 with brief note]
• [Dish 3 with brief note]

👉 Why These Recommendations:
[2-3 sentences explaining based on user context, time, preference]

👉 Booking Option:
[Guide user to click "Book Table" on a restaurant card, or say "Would you like me to suggest the best time to visit?"]

If no matching restaurant is found in the database, say: "I couldn't find live vendor data for that, but here are popular suggestions based on Jharkhand's cuisine." Then provide general recommendations.`;
};

// ── Quick reply chips ─────────────────────────────────────────────────────────
const QUICK_REPLIES = [
    { label: "I'm hungry 🍽️",       text: "I'm hungry, suggest something nearby" },
    { label: "Vegetarian 🥦",        text: "Show me vegetarian options" },
    { label: "Cheap food 💰",        text: "I want cheap budget-friendly food" },
    { label: "Best rated ⭐",        text: "What are the top-rated restaurants here?" },
    { label: "Local cuisine 🍛",     text: "I want to try authentic local Jharkhand food" },
    { label: "Romantic dinner 🕯️",  text: "Suggest a good place for a romantic dinner" },
];

// ── Render structured AI response nicely ─────────────────────────────────────
const FormattedMessage = ({ text }) => {
    const lines = text.split('\n');
    return (
        <div className="space-y-1 text-sm leading-relaxed">
            {lines.map((line, i) => {
                if (line.startsWith('👉')) {
                    return <p key={i} className="font-bold text-orange-300 mt-3 first:mt-0">{line}</p>;
                }
                if (/^\d+\./.test(line)) {
                    return <p key={i} className="pl-2 text-gray-200">{line}</p>;
                }
                if (line.startsWith('•')) {
                    return <p key={i} className="pl-2 text-emerald-300">{line}</p>;
                }
                return line.trim() ? <p key={i} className="text-gray-300">{line}</p> : <br key={i} />;
            })}
        </div>
    );
};

// ── Main Component ────────────────────────────────────────────────────────────
const FoodAIAssistant = ({ restaurants = [], userLocation = null }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([{
        role: 'assistant',
        text: `🍽️ Johar! I'm your AI Food Guide for Jharkhand.\n\nTell me what you're craving — I'll find the best options for you! It's currently ${getTimeOfDay()}, perfect for ${
            getTimeOfDay().includes('morning') ? 'breakfast 🌅' :
            getTimeOfDay().includes('afternoon') ? 'lunch 🌞' :
            getTimeOfDay().includes('evening') ? 'evening snacks 🌆' : 'dinner 🌙'
        }.`
    }]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [showQuickReplies, setShowQuickReplies] = useState(true);
    const messagesEndRef = useRef(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const sendMessage = async (messageText) => {
        const userMsg = messageText || input.trim();
        if (!userMsg) return;

        setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
        setInput('');
        setIsLoading(true);
        setShowQuickReplies(false);

        if (!genAI) {
            setMessages(prev => [...prev, {
                role: 'assistant',
                text: '⚠️ AI is unavailable: Gemini API Key missing. Please add VITE_GEMINI_API_KEY to your .env file.'
            }]);
            setIsLoading(false);
            return;
        }

        try {
            const systemPrompt = buildSystemPrompt(restaurants, userLocation);

            const model = genAI.getGenerativeModel({
                model: 'gemini-2.5-flash',
                systemInstruction: systemPrompt,
            });

            const chat = model.startChat({
                history: messages.slice(1).map(m => ({
                    role: m.role === 'assistant' ? 'model' : 'user',
                    parts: [{ text: m.text }]
                })),
                generationConfig: { maxOutputTokens: 600 }
            });

            const result = await chat.sendMessage(userMsg);
            const text = result.response.text();
            setMessages(prev => [...prev, { role: 'assistant', text }]);
        } catch (error) {
            const errText = error.message?.includes('404') || error.message?.includes('400')
                ? '❌ API Error: Invalid or restricted key.'
                : "I couldn't connect right now, but here are some popular Jharkhand suggestions:\n\n👉 Recommended Restaurants:\nCheck our vendors list above.\n\n👉 Suggested Dishes:\n• Dhuska (crispy rice-lentil fritters)\n• Litti Chokha (traditional Bihari/Jharkhand staple)\n• Rugra Curry (wild mushroom delicacy)\n\n👉 Why These Recommendations:\nThese are iconic local dishes that every tourist must try in Jharkhand!";
            setMessages(prev => [...prev, { role: 'assistant', text: errText }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 40, scale: 0.92 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 40, scale: 0.92 }}
                        className="fixed bottom-28 right-6 lg:bottom-32 lg:right-10 w-[360px] sm:w-[420px] h-[580px] bg-gray-900 rounded-3xl shadow-2xl flex flex-col overflow-hidden z-[55] border border-orange-900/40"
                        style={{ boxShadow: '0 25px 60px rgba(0,0,0,0.5), 0 0 0 1px rgba(251,146,60,0.15)' }}
                    >
                        {/* Header */}
                        <div className="bg-gradient-to-r from-orange-700 via-amber-600 to-orange-600 p-4 flex justify-between items-center shrink-0">
                            <div className="flex items-center gap-3">
                                <div className="bg-white/20 p-2 rounded-full backdrop-blur-sm">
                                    <UtensilsCrossed size={18} className="text-white" />
                                </div>
                                <div>
                                    <h3 className="text-white font-bold text-sm tracking-wide">AI Food Guide</h3>
                                    <p className="text-orange-100 text-xs flex items-center gap-1">
                                        <Sparkles size={10} /> Smart Restaurant Assistant
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-1">
                                {restaurants.length > 0 && (
                                    <span className="text-[10px] bg-white/20 text-orange-100 px-2 py-1 rounded-full mr-1">
                                        {restaurants.length} restaurants loaded
                                    </span>
                                )}
                                <button onClick={() => setIsOpen(false)}
                                    className="p-1.5 rounded-full hover:bg-white/10 text-white/80 hover:text-white transition-colors">
                                    <X size={18} />
                                </button>
                            </div>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-900/50">
                            {messages.map((msg, idx) => (
                                <motion.div
                                    key={idx}
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className={`flex gap-2.5 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
                                >
                                    <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
                                        msg.role === 'user'
                                            ? 'bg-orange-600 text-white'
                                            : 'bg-gradient-to-br from-orange-500 to-amber-600 text-white'
                                    }`}>
                                        {msg.role === 'user' ? '👤' : '🍴'}
                                    </div>
                                    <div className={`px-4 py-3 rounded-2xl max-w-[85%] shadow-sm ${
                                        msg.role === 'user'
                                            ? 'bg-orange-600 text-white rounded-tr-sm'
                                            : 'bg-gray-800 border border-gray-700/50 rounded-tl-sm'
                                    }`}>
                                        {msg.role === 'assistant' && idx > 0
                                            ? <FormattedMessage text={msg.text} />
                                            : <p className="text-sm leading-relaxed whitespace-pre-line">{msg.text}</p>
                                        }
                                    </div>
                                </motion.div>
                            ))}

                            {isLoading && (
                                <div className="flex gap-2.5">
                                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center text-xs">🍴</div>
                                    <div className="px-4 py-3 bg-gray-800 border border-gray-700/50 rounded-2xl rounded-tl-sm flex items-center gap-1.5">
                                        {[0, 0.15, 0.3].map((delay, i) => (
                                            <div key={i} className="w-1.5 h-1.5 bg-orange-400 rounded-full animate-bounce" style={{ animationDelay: `${delay}s` }} />
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Quick replies */}
                            {showQuickReplies && !isLoading && (
                                <div className="space-y-2">
                                    <p className="text-xs text-gray-500 pl-1">Quick suggestions:</p>
                                    <div className="flex flex-wrap gap-2">
                                        {QUICK_REPLIES.map((qr) => (
                                            <button key={qr.label}
                                                onClick={() => sendMessage(qr.text)}
                                                className="text-xs px-3 py-2 bg-gray-800 hover:bg-orange-900/40 border border-gray-700 hover:border-orange-600/50 text-gray-300 hover:text-orange-300 rounded-xl transition-all font-medium">
                                                {qr.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input */}
                        <div className="p-4 bg-gray-900 border-t border-gray-800 shrink-0">
                            <form onSubmit={(e) => { e.preventDefault(); sendMessage(); }} className="flex items-center gap-2 relative">
                                <input
                                    type="text"
                                    value={input}
                                    onChange={e => setInput(e.target.value)}
                                    placeholder="Ask about food, restaurants..."
                                    className="w-full bg-gray-800 border border-gray-700 focus:border-orange-500 focus:ring-1 focus:ring-orange-500/30 rounded-full py-3 pl-5 pr-12 text-sm text-gray-200 placeholder-gray-500 outline-none transition-all"
                                />
                                <button type="submit"
                                    disabled={isLoading || !input.trim()}
                                    className="absolute right-2 w-8 h-8 bg-orange-600 hover:bg-orange-500 disabled:bg-gray-700 text-white rounded-full flex items-center justify-center transition-colors">
                                    <Send size={14} className="mr-0.5" />
                                </button>
                            </form>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Floating trigger button */}
            <motion.button
                onClick={() => setIsOpen(!isOpen)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                title="Ask AI Food Guide"
                className={`fixed bottom-24 right-6 lg:bottom-28 lg:right-10 w-14 h-14 rounded-full flex items-center justify-center shadow-2xl z-[50] transition-all duration-300 ${
                    isOpen
                        ? 'bg-gray-700 hover:bg-gray-600 shadow-gray-500/30'
                        : 'bg-gradient-to-br from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 shadow-orange-500/40'
                }`}
            >
                <span className="text-white text-xl relative">
                    {isOpen ? <X size={22} /> : '🍴'}
                    {!isOpen && (
                        <span className="absolute -top-1 -right-1 bg-emerald-500 w-2.5 h-2.5 rounded-full border-2 border-orange-600 animate-pulse" />
                    )}
                </span>
            </motion.button>
        </>
    );
};

export default FoodAIAssistant;
