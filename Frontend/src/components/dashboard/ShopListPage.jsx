import { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ShoppingBag, MapPin, Heart, ArrowRight, X, ChevronRight, ChevronLeft,
    CheckCircle, Package, Truck, Phone, User, Info, Compass
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const CATEGORIES = ['All', 'Handicrafts', 'Textiles', 'Jewelry', 'Souvenirs', 'Art & Decor', 'Other'];

// ── Image Carousel Component ────────────────────────────────────────────────
const ImageCarousel = ({ images }) => {
    const [idx, setIdx] = useState(0);

    // Auto slide every 4 seconds
    useEffect(() => {
        if (!images || images.length <= 1) return;
        const interval = setInterval(() => setIdx(i => (i + 1) % images.length), 4000);
        return () => clearInterval(interval);
    }, [images]);

    const handlePrev = (e) => { e.stopPropagation(); setIdx(i => i === 0 ? images.length - 1 : i - 1); };
    const handleNext = (e) => { e.stopPropagation(); setIdx(i => (i + 1) % images.length); };

    if (!images || images.length === 0) return <div className="w-full h-full bg-gray-100 flex items-center justify-center text-gray-400"><ShoppingBag opacity={0.3} size={40} /></div>;

    return (
        <div className="relative w-full h-full overflow-hidden group">
            <AnimatePresence initial={false}>
                <motion.img
                    key={idx}
                    src={`http://localhost:5000${images[idx]}`}
                    initial={{ opacity: 0, scale: 1.05 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5 }}
                    className="absolute inset-0 w-full h-full object-cover"
                />
            </AnimatePresence>

            {images.length > 1 && (
                <>
                    <button onClick={handlePrev} className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-black/30 hover:bg-black/50 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all backdrop-blur-sm"><ChevronLeft size={16} /></button>
                    <button onClick={handleNext} className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-black/30 hover:bg-black/50 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all backdrop-blur-sm"><ChevronRight size={16} /></button>
                    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5">
                        {images.map((_, i) => (
                            <div key={i} className={`h-1.5 rounded-full transition-all ${i === idx ? 'w-4 bg-white' : 'w-1.5 bg-white/50'}`} />
                        ))}
                    </div>
                </>
            )}
        </div>
    );
};

// ── Independent Checkout Modal ──────────────────────────────────────────────
const CheckoutModal = ({ product, open, onClose }) => {
    const [step, setStep] = useState(1); // 1: Info, 2: Success
    const [quantity, setQuantity] = useState(1);
    const [form, setForm] = useState({ touristName: '', phone: '', address: '', instructions: '' });
    const [loading, setLoading] = useState(false);

    if (!open) return null;

    const handleCheckout = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const { data } = await axios.post('/api/shop/checkout', {
                productId: product._id,
                quantity,
                deliveryDetails: form
            }, { withCredentials: true });

            if (data.success) {
                setStep(2);
            } else {
                alert(data.message || 'Checkout failed');
            }
        } catch (error) {
            alert('Connection error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white rounded-3xl w-full max-w-xl overflow-hidden shadow-2xl relative">

                {/* Header */}
                <div className="bg-gray-50 border-b border-gray-100 p-5 flex justify-between items-center">
                    <h3 className="font-bold text-gray-800 flex items-center gap-2">
                        {step === 1 ? <><ShoppingBag size={18} className="text-emerald-600" /> Direct Checkout</> : '🎉 Order Complete!'}
                    </h3>
                    <button onClick={onClose} className="p-1 text-gray-400 hover:bg-gray-200 rounded-full transition-all"><X size={20} /></button>
                </div>

                {step === 1 ? (
                    <div className="p-6">
                        {/* Product Summary */}
                        <div className="flex gap-4 p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100 mb-6">
                            <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0">
                                <ImageCarousel images={product.images} />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="font-bold text-gray-800 text-lg leading-tight truncate">{product.productName}</p>
                                <p className="text-gray-500 text-sm mt-0.5 truncate">{product.culturalStory?.origin || product.category}</p>
                                <div className="flex items-center justify-between mt-2">
                                    <p className="font-black text-emerald-600 text-lg">₹{product.price * quantity}</p>

                                    <div className="flex items-center gap-3 bg-white border border-emerald-200 rounded-lg px-2 py-1 shadow-sm">
                                        <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="text-gray-500 hover:text-emerald-600 text-lg leading-none font-bold">−</button>
                                        <span className="font-bold text-gray-800 min-w-[20px] text-center">{quantity}</span>
                                        <button onClick={() => setQuantity(q => Math.min(product.stock, q + 1))} className="text-gray-500 hover:text-emerald-600 text-lg leading-none font-bold">+</button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Delivery Form */}
                        <form id="checkoutForm" onSubmit={handleCheckout} className="space-y-4">
                            <div>
                                <label className="text-xs font-bold text-gray-700 flex items-center gap-1.5 mb-1"><User size={14} className="text-emerald-500" /> Full Name</label>
                                <input required value={form.touristName} onChange={e => setForm(f => ({ ...f, touristName: e.target.value }))}
                                    className="w-full bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-4 py-2.5 text-sm outline-none" placeholder="Enter your name" />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-700 flex items-center gap-1.5 mb-1"><Phone size={14} className="text-emerald-500" /> Contact Number</label>
                                <input required type="tel" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                                    className="w-full bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-4 py-2.5 text-sm outline-none" placeholder="+91 9876543210" />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-700 flex items-center gap-1.5 mb-1"><Truck size={14} className="text-emerald-500" /> Delivery Address</label>
                                <textarea required rows={2} value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))}
                                    className="w-full bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-4 py-2.5 text-sm outline-none resize-none" placeholder="Room/Hotel Number, Street, City" />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-700 flex items-center gap-1.5 mb-1"><Info size={14} className="text-emerald-500" /> Special Instructions (Optional)</label>
                                <input value={form.instructions} onChange={e => setForm(f => ({ ...f, instructions: e.target.value }))}
                                    className="w-full bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-4 py-2.5 text-sm outline-none" placeholder="e.g. Leave at reception" />
                            </div>
                        </form>

                        {/* Actions */}
                        <div className="mt-8">
                            <button form="checkoutForm" type="submit" disabled={loading}
                                className="w-full bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 disabled:opacity-70 text-white font-black text-lg py-3.5 rounded-2xl shadow-xl shadow-emerald-500/30 flex items-center justify-center gap-2 transition-all">
                                {loading ? 'Processing...' : `Pay ₹${product.price * quantity} & Place Order`}
                            </button>
                            <p className="text-center text-xs text-gray-400 mt-3 flex items-center justify-center gap-1">
                                <Package size={12} /> Direct order. The vendor will contact you directly.
                            </p>
                        </div>
                    </div>
                ) : (
                    <div className="p-10 text-center flex flex-col items-center">
                        <div className="w-20 h-20 bg-emerald-100 text-emerald-500 rounded-full flex items-center justify-center mb-6 shadow-xl shadow-emerald-100">
                            <CheckCircle size={40} />
                        </div>
                        <h2 className="text-2xl font-black text-gray-800 mb-2">Order Sent Locally!</h2>
                        <p className="text-gray-500 mb-8 max-w-sm">
                            Your order for <b>{product.productName}</b> has been sent directly to the artisan. They will begin preparing it shortly.
                        </p>
                        <button onClick={onClose} className="bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold py-3 px-8 rounded-xl transition-all">
                            Continue Exploring
                        </button>
                    </div>
                )}
            </motion.div>
        </div>
    );
};

// ── Main Module ─────────────────────────────────────────────────────────────
const ShopListPage = () => {
    const navigate = useNavigate();
    const [products, setProducts] = useState([]);
    const [category, setCategory] = useState('All');
    const [sort, setSort] = useState('distance');

    // User Location
    const [userLoc, setUserLoc] = useState({ lat: null, lng: null });

    // UI State
    const [loading, setLoading] = useState(true);
    const [checkoutProduct, setCheckoutProduct] = useState(null);

    // 1. Get browser location for Haversine
    useEffect(() => {
        if ("geolocation" in navigator) {
            navigator.geolocation.getCurrentPosition(
                (pos) => setUserLoc({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
                () => console.warn('Location denied, sorting by newest fallback.')
            );
        }
    }, []);

    // 2. Fetch Products
    useEffect(() => {
        const fetchProducts = async () => {
            setLoading(true);
            try {
                const params = new URLSearchParams();
                if (category !== 'All') params.append('category', category);
                if (sort) params.append('sort', sort);
                if (userLoc.lat && userLoc.lng) {
                    params.append('lat', userLoc.lat);
                    params.append('lng', userLoc.lng);
                }

                const { data } = await axios.get(`/api/shop/products?${params.toString()}`, { withCredentials: true });
                if (data.success) setProducts(data.products);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        fetchProducts();
    }, [category, sort, userLoc.lat, userLoc.lng]);

    // 3. Save feature
    const toggleSave = async (id, currentStatus) => {
        try {
            // Optimistic UI update
            setProducts(products.map(p => p._id === id ? { ...p, isSaved: !currentStatus } : p));
            await axios.post('/api/shop/save', { productId: id }, { withCredentials: true });
        } catch (error) {
            alert('Error updating saved products');
            setProducts(products.map(p => p._id === id ? { ...p, isSaved: currentStatus } : p)); // revert
        }
    };

    return (
        <div className="pb-24">

            {/* Header Area */}
            <div className="bg-gradient-to-br from-amber-600 via-orange-500 to-red-500 rounded-3xl p-8 mb-8 relative overflow-hidden shadow-xl shadow-orange-500/20">
                <div className="absolute -right-10 -bottom-10 opacity-20"><ShoppingBag size={250} /></div>

                <div className="relative z-10 max-w-2xl">
                    <div className="flex items-center gap-2 mb-3 bg-white/20 w-fit px-3 py-1 rounded-full text-white text-xs font-bold backdrop-blur-md border border-white/20">
                        <Compass size={14} /> Local Crafts & Souvenirs
                    </div>
                    <h1 className="text-4xl font-black text-white mb-3">Discover Local Artistry</h1>
                    <p className="text-orange-100 font-medium">Explore unique handicrafts and support deep-rooted local artists directly.</p>
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center mb-6">
                <div className="flex gap-2 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0 scrollbar-hide">
                    {CATEGORIES.map(c => (
                        <button key={c} onClick={() => setCategory(c)}
                            className={`whitespace-nowrap px-4 py-2 rounded-xl text-sm font-bold border-2 transition-all ${category === c ? 'bg-orange-500 border-orange-500 text-white shadow-md shadow-orange-500/20' : 'bg-white border-transparent text-gray-500 hover:border-orange-200 hover:text-orange-600'
                                }`}>
                            {c}
                        </button>
                    ))}
                </div>

                <select value={sort} onChange={e => setSort(e.target.value)}
                    className="bg-white border border-gray-200 text-gray-700 text-sm font-bold rounded-xl px-4 py-2 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100 transition-all cursor-pointer">
                    <option value="distance">📍 Nearest to Me</option>
                    <option value="price_asc">💰 Price: Low to High</option>
                    <option value="price_desc">💎 Price: High to Low</option>
                    <option value="newest">✨ Newest Arrivals</option>
                </select>
            </div>

            {/* Product Grid */}
            {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 animate-pulse">
                    {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                        <div key={i} className="bg-white rounded-3xl h-80 border border-gray-100" />
                    ))}
                </div>
            ) : products.length === 0 ? (
                <div className="bg-white rounded-3xl border border-gray-100 p-16 text-center shadow-sm">
                    <div className="w-20 h-20 bg-orange-50 rounded-full flex items-center justify-center mx-auto mb-4 text-orange-400">
                        <ShoppingBag size={32} />
                    </div>
                    <h3 className="text-xl font-bold text-gray-800 mb-2">No items found</h3>
                    <p className="text-gray-500">We couldn't find any local goods matching your criteria.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {products.map(product => (
                        <motion.div key={product._id}
                            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                            className="bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl hover:border-orange-200 transition-all flex flex-col group relative">

                            {/* Save Button */}
                            <button onClick={(e) => { e.stopPropagation(); toggleSave(product._id, product.isSaved); }}
                                className="absolute top-3 right-3 z-20 w-8 h-8 rounded-full bg-white/80 backdrop-blur-md flex items-center justify-center shadow-sm hover:bg-white transition-all">
                                <Heart size={16} className={product.isSaved ? "fill-red-500 text-red-500" : "text-gray-500"} />
                            </button>

                            {/* Distance Badge */}
                            {product.distKm !== null && (
                                <div className="absolute top-3 left-3 z-20 bg-black/60 backdrop-blur-md text-white px-2 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                                    <MapPin size={10} className="text-orange-400" /> {product.distKm} km
                                </div>
                            )}

                            {/* Image Carousel */}
                            <div className="aspect-square w-full relative">
                                <ImageCarousel images={product.images} />
                            </div>

                            <div className="p-5 flex-1 flex flex-col">
                                <span className="text-[10px] font-black uppercase tracking-wider text-orange-500 mb-1">{product.category}</span>
                                <h3 className="font-bold text-gray-900 text-lg leading-tight mb-1 truncate">{product.productName}</h3>

                                {/* Cultural Story snippet */}
                                {product.culturalStory?.origin && (
                                    <p className="text-xs text-gray-500 mb-3 flex items-start gap-1 line-clamp-1">
                                        <Info size={12} className="shrink-0 mt-0.5 text-amber-500" />
                                        From: {product.culturalStory.origin}
                                    </p>
                                )}

                                <div className="mt-auto">
                                    <p className="text-2xl font-black text-gray-900 mb-4">₹{product.price}</p>

                                    <div className="grid grid-cols-5 gap-2">
                                        {/* Buy Now - Direct Checkout Focus */}
                                        <button onClick={() => setCheckoutProduct(product)}
                                            className="col-span-4 bg-gray-900 hover:bg-black text-white rounded-xl py-2.5 font-bold flex items-center justify-center gap-2 transition-all group-hover:bg-gradient-to-r group-hover:from-orange-500 group-hover:to-red-500 group-hover:shadow-lg group-hover:shadow-orange-500/30">
                                            <ShoppingBag size={16} /> Buy Now
                                        </button>

                                        {/* View Details Toggle (Placeholder for future expansion) */}
                                        <button className="col-span-1 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-xl flex items-center justify-center transition-colors border border-transparent hover:border-gray-300">
                                            <ArrowRight size={18} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}

            {/* Independent Checkout Flow Modal */}
            <CheckoutModal
                open={!!checkoutProduct}
                product={checkoutProduct}
                onClose={() => setCheckoutProduct(null)}
            />

        </div>
    );
};

export default ShopListPage;
