import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Plus, Trash2, Edit, ShoppingBag, PackageOpen, Box, MapPin, Check, X, Image as ImageIcon } from 'lucide-react';

const CATEGORIES = ['Handicrafts', 'Textiles', 'Jewelry', 'Souvenirs', 'Art & Decor', 'Other'];

const ShopDashboard = () => {
    const [activeTab, setActiveTab] = useState('products');
    
    // Products State
    const [products, setProducts] = useState([]);
    const [isProductModalOpen, setIsProductModalOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    
    const [form, setForm] = useState({
        productName: '', category: 'Handicrafts', price: '', stock: '', description: '',
        address: '', latitude: '', longitude: '', contactNumber: '',
        culturalStory: '', origin: '', isActive: true
    });
    const [images, setImages] = useState([]);
    const fileInputRef = useRef(null);

    // Orders State
    const [orders, setOrders] = useState([]);

    useEffect(() => {
        if (activeTab === 'products') fetchProducts();
        else fetchOrders();
    }, [activeTab]);

    // ── PRODUCTS API ────────────────────────────────────────────────────────
    
    const fetchProducts = async () => {
        try {
            const { data } = await axios.get('/api/admin/shop/product', { withCredentials: true });
            if (data.success) setProducts(data.products);
        } catch (err) { console.error(err); }
    };

    const handleProductSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const fd = new FormData();
            Object.keys(form).forEach(key => fd.append(key, form[key]));
            images.forEach(img => fd.append('images', img));

            const { data } = await axios.post('/api/admin/shop/product', fd, {
                withCredentials: true,
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            if (data.success) {
                fetchProducts();
                setIsProductModalOpen(false);
                setForm({
                    productName: '', category: 'Handicrafts', price: '', stock: '', description: '',
                    address: '', latitude: '', longitude: '', contactNumber: '',
                    culturalStory: '', origin: '', isActive: true
                });
                setImages([]);
            } else {
                alert(data.message);
            }
        } catch (error) {
            alert('Error adding product');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteProduct = async (id) => {
        if (!confirm('Are you sure you want to delete this product?')) return;
        try {
            await axios.delete(`/api/admin/shop/product/${id}`, { withCredentials: true });
            fetchProducts();
        } catch (error) { alert('Error deleting product'); }
    };

    // ── ORDERS API ──────────────────────────────────────────────────────────

    const fetchOrders = async () => {
        try {
            const { data } = await axios.get('/api/admin/shop/orders', { withCredentials: true });
            if (data.success) setOrders(data.orders);
        } catch (err) { console.error(err); }
    };

    const handleOrderStatus = async (id, status) => {
        try {
            await axios.patch(`/api/admin/shop/orders/${id}/status`, { status }, { withCredentials: true });
            fetchOrders();
        } catch (err) { alert('Failed to update status'); }
    };

    // ── RENDER ─────────────────────────────────────────────────────────────

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-white">Shops & Crafts Marketplace</h2>
                    <p className="text-gray-400 text-sm mt-1">Manage your unique products and handle direct orders.</p>
                </div>
                {activeTab === 'products' && (
                    <button onClick={() => setIsProductModalOpen(true)}
                        className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2.5 rounded-xl font-bold transition-all shadow-lg shadow-emerald-500/20">
                        <Plus size={18} /> Add New Product
                    </button>
                )}
            </div>

            {/* Tabs */}
            <div className="flex gap-2 border-b border-gray-700">
                <button onClick={() => setActiveTab('products')}
                    className={`flex items-center gap-2 px-5 py-3 font-semibold text-sm border-b-2 transition-all ${
                        activeTab === 'products' ? 'text-emerald-400 border-emerald-400' : 'text-gray-400 border-transparent hover:text-gray-200'
                    }`}>
                    <ShoppingBag size={16} /> Products Inventory
                </button>
                <button onClick={() => setActiveTab('orders')}
                    className={`flex items-center gap-2 px-5 py-3 font-semibold text-sm border-b-2 transition-all ${
                        activeTab === 'orders' ? 'text-emerald-400 border-emerald-400' : 'text-gray-400 border-transparent hover:text-gray-200'
                    }`}>
                    <PackageOpen size={16} /> Incoming Orders
                    {orders.filter(o => o.status === 'pending').length > 0 && (
                        <span className="bg-emerald-500 text-white text-xs px-1.5 py-0.5 rounded-full ml-1">
                            {orders.filter(o => o.status === 'pending').length}
                        </span>
                    )}
                </button>
            </div>

            {/* TAB 1: PRODUCTS INVENTORY */}
            {activeTab === 'products' && (
                <div className="bg-gray-800 rounded-2xl overflow-hidden border border-gray-700">
                    <table className="w-full text-left text-gray-300">
                        <thead className="bg-[#111827] text-xs uppercase font-semibold text-gray-400">
                            <tr>
                                <th className="px-6 py-4">Product</th>
                                <th className="px-6 py-4">Category</th>
                                <th className="px-6 py-4">Price</th>
                                <th className="px-6 py-4">Stock</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-700">
                            {products.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="py-12 text-center text-gray-500">
                                        <Box size={40} className="mx-auto mb-3 opacity-30" />
                                        <p>No products added yet. Add your craft!</p>
                                    </td>
                                </tr>
                            ) : products.map(item => (
                                <tr key={item._id} className="hover:bg-gray-700/50 transition-colors">
                                    <td className="px-6 py-4 flex items-center gap-3">
                                        {item.images?.length > 0 ? (
                                            <img src={`http://localhost:5000${item.images[0]}`} alt={item.productName} className="w-12 h-12 rounded-lg object-cover" />
                                        ) : (
                                            <div className="w-12 h-12 bg-gray-700 rounded-lg flex items-center justify-center text-gray-500"><ImageIcon size={18} /></div>
                                        )}
                                        <div>
                                            <p className="font-bold text-white">{item.productName}</p>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                                            {item.category}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 font-bold text-gray-200">₹{item.price}</td>
                                    <td className="px-6 py-4">
                                        {item.stock > 0 
                                            ? <span className="text-emerald-400 font-semibold">{item.stock} left</span> 
                                            : <span className="text-red-400 font-semibold">Out of Stock</span>}
                                    </td>
                                    <td className="px-6 py-4">
                                        {item.isActive ? <span className="text-blue-400">Active</span> : <span className="text-gray-500">Hidden</span>}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button onClick={() => handleDeleteProduct(item._id)} className="p-2 text-gray-500 hover:text-red-400 transition-colors">
                                            <Trash2 size={16} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* TAB 2: INCOMING ORDERS */}
            {activeTab === 'orders' && (
                <div className="space-y-4">
                    {orders.length === 0 ? (
                        <div className="py-16 text-center text-gray-500 bg-gray-800 rounded-2xl border border-gray-700">
                            <PackageOpen size={40} className="mx-auto mb-3 opacity-30" />
                            <p>No orders received yet.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {orders.map(order => (
                                <div key={order._id} className="bg-gray-800 border border-gray-700 rounded-2xl p-5 hover:border-gray-600 transition-colors">
                                    <div className="flex justify-between items-start mb-3">
                                        <div>
                                            <p className="font-bold text-white mb-0.5">Order #{order._id.slice(-6).toUpperCase()}</p>
                                            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                                                order.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                                                order.status === 'accepted' ? 'bg-blue-500/20 text-blue-400' :
                                                order.status === 'delivered' ? 'bg-emerald-500/20 text-emerald-400' :
                                                'bg-red-500/20 text-red-400'
                                            }`}>
                                                {order.status.toUpperCase()}
                                            </span>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-sm font-bold text-emerald-400">₹{order.totalAmount}</p>
                                            <p className="text-xs text-gray-500">{order.quantity} item(s)</p>
                                        </div>
                                    </div>
                                    <div className="bg-gray-900 rounded-xl p-3 mb-4 border border-gray-700/50">
                                        <p className="text-sm text-gray-300 font-semibold mb-1 flex items-center gap-2">
                                            <ShoppingBag size={14} className="text-emerald-500" /> 
                                            {order.productId?.productName || 'Product Unavailable'}
                                        </p>
                                        <p className="text-xs text-gray-400 mt-2"><span className="text-gray-500">Customer:</span> {order.deliveryDetails?.touristName}</p>
                                        <p className="text-xs text-gray-400"><span className="text-gray-500">Phone:</span> {order.deliveryDetails?.phone}</p>
                                        <p className="text-xs text-gray-400 line-clamp-2"><span className="text-gray-500">Address:</span> {order.deliveryDetails?.address}</p>
                                        {order.deliveryDetails?.instructions && (
                                            <p className="text-xs text-yellow-500 mt-1 italic">"{order.deliveryDetails.instructions}"</p>
                                        )}
                                    </div>
                                    {order.status === 'pending' && (
                                        <div className="flex gap-2">
                                            <button onClick={() => handleOrderStatus(order._id, 'accepted')}
                                                className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-2 rounded-xl text-xs font-bold transition-all flex justify-center items-center gap-1">
                                                <Check size={14} /> Accept
                                            </button>
                                            <button onClick={() => handleOrderStatus(order._id, 'rejected')}
                                                className="flex-1 bg-red-600/80 hover:bg-red-600 text-white py-2 rounded-xl text-xs font-bold transition-all flex justify-center items-center gap-1">
                                                <X size={14} /> Reject
                                            </button>
                                        </div>
                                    )}
                                    {order.status === 'accepted' && (
                                        <button onClick={() => handleOrderStatus(order._id, 'delivered')}
                                            className="w-full bg-blue-600 hover:bg-blue-500 text-white py-2 rounded-xl text-xs font-bold transition-all">
                                            Mark as Delivered
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* PRODUCT ADD MODAL */}
            {isProductModalOpen && (
                <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-gray-800 rounded-3xl w-full max-w-3xl overflow-hidden border border-gray-700 shadow-2xl flex flex-col max-h-[90vh]">
                        <div className="bg-gray-900 border-b border-gray-700 p-5 flex justify-between items-center shrink-0">
                            <h3 className="text-xl font-bold text-white">Add New Product</h3>
                            <button onClick={() => setIsProductModalOpen(false)} className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"><X size={20} /></button>
                        </div>
                        <div className="p-6 overflow-y-auto custom-scrollbar">
                            <form id="productForm" onSubmit={handleProductSubmit} className="space-y-6">
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* BASIC INFO */}
                                    <div className="space-y-4">
                                        <h4 className="text-xs font-bold text-emerald-500 uppercase tracking-wider mb-2">Basic Information</h4>
                                        <div>
                                            <label className="text-xs text-gray-400 mb-1 block">Product Name *</label>
                                            <input required value={form.productName} onChange={e => setForm(f => ({ ...f, productName: e.target.value }))}
                                                className="w-full bg-gray-900 border border-gray-700 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-white outline-none" />
                                        </div>
                                        <div className="grid grid-cols-2 gap-3">
                                            <div>
                                                <label className="text-xs text-gray-400 mb-1 block">Category *</label>
                                                <select required value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                                                    className="w-full bg-gray-900 border border-gray-700 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-white outline-none">
                                                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                                                </select>
                                            </div>
                                            <div>
                                                <label className="text-xs text-gray-400 mb-1 block">Contact Number</label>
                                                <input value={form.contactNumber} onChange={e => setForm(f => ({ ...f, contactNumber: e.target.value }))}
                                                    className="w-full bg-gray-900 border border-gray-700 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-white outline-none" placeholder="+91..." />
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-3">
                                            <div>
                                                <label className="text-xs text-gray-400 mb-1 block">Price (₹) *</label>
                                                <input type="number" required value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))}
                                                    className="w-full bg-gray-900 border border-gray-700 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-white outline-none" />
                                            </div>
                                            <div>
                                                <label className="text-xs text-gray-400 mb-1 block">Stock Quantity *</label>
                                                <input type="number" required value={form.stock} onChange={e => setForm(f => ({ ...f, stock: e.target.value }))}
                                                    className="w-full bg-gray-900 border border-gray-700 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-white outline-none" />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="text-xs text-gray-400 mb-1 block">Product Description</label>
                                            <textarea value={form.description} rows={3} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                                                className="w-full bg-gray-900 border border-gray-700 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-white outline-none resize-none" />
                                        </div>
                                    </div>

                                    {/* STORY & LOCATION */}
                                    <div className="space-y-4">
                                        <h4 className="text-xs font-bold text-amber-500 uppercase tracking-wider mb-2">Cultural Storytelling</h4>
                                        <div>
                                            <label className="text-xs text-gray-400 mb-1 block">Artisan Background / Craft Origin</label>
                                            <input value={form.origin} onChange={e => setForm(f => ({ ...f, origin: e.target.value }))}
                                                className="w-full bg-gray-900 border border-gray-700 focus:border-amber-500 rounded-xl px-4 py-2.5 text-white outline-none" placeholder="e.g., Tribal village of Hazaribagh" />
                                        </div>
                                        <div>
                                            <label className="text-xs text-gray-400 mb-1 block">Cultural Significance</label>
                                            <textarea value={form.culturalStory} rows={3} onChange={e => setForm(f => ({ ...f, culturalStory: e.target.value }))}
                                                className="w-full bg-gray-900 border border-gray-700 focus:border-amber-500 rounded-xl px-4 py-2.5 text-white outline-none resize-none" placeholder="Tell the beautiful story behind this craft..." />
                                        </div>

                                        <h4 className="text-xs font-bold text-blue-500 uppercase tracking-wider mb-2 mt-6">Shop Location</h4>
                                        <div>
                                            <label className="text-xs text-gray-400 mb-1 block flex items-center gap-1"><MapPin size={11} /> Shop Address *</label>
                                            <input required value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))}
                                                className="w-full bg-gray-900 border border-gray-700 focus:border-blue-500 rounded-xl px-4 py-2.5 text-white outline-none" />
                                        </div>
                                        <div className="grid grid-cols-2 gap-3">
                                            <div>
                                                <label className="text-xs text-gray-400 mb-1 block">Latitude</label>
                                                <input type="number" step="any" value={form.latitude} onChange={e => setForm(f => ({ ...f, latitude: e.target.value }))}
                                                    className="w-full bg-gray-900 border border-gray-700 focus:border-blue-500 rounded-xl px-4 py-2.5 text-white outline-none" />
                                            </div>
                                            <div>
                                                <label className="text-xs text-gray-400 mb-1 block">Longitude</label>
                                                <input type="number" step="any" value={form.longitude} onChange={e => setForm(f => ({ ...f, longitude: e.target.value }))}
                                                    className="w-full bg-gray-900 border border-gray-700 focus:border-blue-500 rounded-xl px-4 py-2.5 text-white outline-none" />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* IMAGES */}
                                <div>
                                    <h4 className="text-xs font-bold text-purple-500 uppercase tracking-wider mb-2">Images (Max 4)</h4>
                                    <div 
                                        onClick={() => fileInputRef.current?.click()}
                                        className="border-2 border-dashed border-gray-700 hover:border-purple-500 rounded-2xl p-8 text-center cursor-pointer transition-colors bg-gray-900/50">
                                        <ImageIcon size={28} className="mx-auto text-gray-500 mb-3" />
                                        <p className="text-sm text-gray-400">{images.length > 0 ? `${images.length} file(s) selected` : 'Click to select product images'}</p>
                                    </div>
                                    <input ref={fileInputRef} type="file" multiple accept="image/*" className="hidden"
                                        onChange={e => setImages(Array.from(e.target.files).slice(0, 4))} />
                                </div>
                            </form>
                        </div>
                        <div className="bg-gray-900 border-t border-gray-700 p-5 shrink-0 flex justify-end gap-3">
                            <button onClick={() => setIsProductModalOpen(false)} className="px-5 py-2.5 rounded-xl text-gray-400 hover:text-white font-medium transition-colors">Cancel</button>
                            <button type="submit" form="productForm" disabled={loading}
                                className="bg-emerald-600 hover:bg-emerald-500 disabled:bg-gray-700 text-white px-6 py-2.5 rounded-xl font-bold transition-all shadow-lg shadow-emerald-500/20">
                                {loading ? 'Saving...' : 'Publish Product'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ShopDashboard;
