import { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ShieldCheck, ShieldAlert, Users, Store, Coffee, Calendar, Home,
  Plus, Pencil, Trash2, X, MapPin, Star, Image, ChevronRight, Layers
} from 'lucide-react';

const CATEGORIES = ['Waterfalls', 'Temples', 'Markets', 'Hidden Gems'];

// ─── Discovery Form Modal ─────────────────────────────────────────────────────
const DiscoveryModal = ({ editItem, onClose, onSave }) => {
  const [form, setForm] = useState({
    title: editItem?.title || '',
    category: editItem?.category || CATEGORIES[0],
    description: editItem?.description || '',
    highlights: editItem?.highlights?.join(', ') || '',
    bestTime: editItem?.bestTime || 'Year Round',
    entryFee: editItem?.entryFee || 'Free',
    idealDuration: editItem?.idealDuration || '1-2 Hours',
    images: editItem?.images?.[0] || '',
    latitude: editItem?.location?.latitude || '',
    longitude: editItem?.location?.longitude || '',
    address: editItem?.location?.address || '',
    rating: editItem?.rating || '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.category || !form.description || !form.latitude || !form.longitude || !form.address) {
      setError('Please fill all required fields.');
      return;
    }
    setSaving(true);
    const payload = {
      title: form.title,
      category: form.category,
      description: form.description,
      highlights: form.highlights ? form.highlights.split(',').map(s => s.trim()).filter(Boolean) : [],
      bestTime: form.bestTime,
      entryFee: form.entryFee,
      idealDuration: form.idealDuration,
      images: form.images ? [form.images] : [],
      location: {
        latitude: parseFloat(form.latitude),
        longitude: parseFloat(form.longitude),
        address: form.address,
      },
      rating: form.rating ? parseFloat(form.rating) : 0,
    };
    await onSave(payload);
    setSaving(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 20 }}
        className="bg-gray-900 border border-gray-700 rounded-3xl p-8 w-full max-w-lg max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-white">
            {editItem ? '✏️ Edit Place' : '➕ Add New Place'}
          </h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-700 rounded-full text-gray-400 transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5 block">Title *</label>
            <input
              name="title" value={form.title} onChange={handleChange}
              placeholder="e.g. Hundru Falls"
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5 block">Category *</label>
            <select
              name="category" value={form.category} onChange={handleChange}
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition"
            >
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5 block">Description *</label>
            <textarea
              name="description" value={form.description} onChange={handleChange}
              rows={3} placeholder="Write a short description..."
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 transition resize-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5 block">Highlights (comma separated)</label>
            <input
              name="highlights" value={form.highlights} onChange={handleChange}
              placeholder="e.g. Trekking, Photography, Viewpoint"
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 transition"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5 block">Best Time</label>
              <input
                name="bestTime" value={form.bestTime} onChange={handleChange}
                placeholder="e.g. Oct to Feb"
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 transition"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5 block">Entry Fee</label>
              <input
                name="entryFee" value={form.entryFee} onChange={handleChange}
                placeholder="e.g. ₹50 / Free"
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 transition"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5 block">Duration</label>
              <input
                name="idealDuration" value={form.idealDuration} onChange={handleChange}
                placeholder="e.g. 2-3 Hours"
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 transition"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5 block flex items-center gap-1">
              <Image size={12} /> Image URL (optional)
            </label>
            <input
              name="images" value={form.images} onChange={handleChange}
              placeholder="https://... or /uploads/..."
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 transition"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5 block">Latitude *</label>
              <input
                name="latitude" type="number" step="any" value={form.latitude} onChange={handleChange}
                placeholder="e.g. 23.3441"
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 transition"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5 block">Longitude *</label>
              <input
                name="longitude" type="number" step="any" value={form.longitude} onChange={handleChange}
                placeholder="e.g. 85.3096"
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 transition"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5 block">Address *</label>
            <input
              name="address" value={form.address} onChange={handleChange}
              placeholder="e.g. Hundru, Ranchi, Jharkhand"
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 transition"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5 block flex items-center gap-1">
              <Star size={12} /> Rating (0–5)
            </label>
            <input
              name="rating" type="number" step="0.1" min="0" max="5" value={form.rating} onChange={handleChange}
              placeholder="e.g. 4.7"
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 transition"
            />
          </div>

          {error && (
            <p className="text-red-400 text-sm font-medium bg-red-400/10 px-4 py-2 rounded-xl">{error}</p>
          )}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 py-3 rounded-xl border border-gray-700 text-gray-400 hover:bg-gray-800 font-semibold transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={saving}
              className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition-colors disabled:opacity-60">
              {saving ? 'Saving...' : editItem ? 'Save Changes' : 'Add Place'}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────
const SuperAdminDashboard = () => {
  const [activeSection, setActiveSection] = useState('overview'); // 'overview' | 'discovery'
  const [admins, setAdmins] = useState([]);
  const [stats, setStats] = useState([]);
  const [ecosystem, setEcosystem] = useState(null);
  const [deepAnalytics, setDeepAnalytics] = useState(null);
  const [pendingCount, setPendingCount] = useState(0);

  // Discovery state
  const [discoveries, setDiscoveries] = useState([]);
  const [discLoading, setDiscLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => {
    fetchAdmins();
    fetchStats();
  }, []);

  useEffect(() => {
    if (activeSection === 'discovery') fetchDiscoveries();
  }, [activeSection]);

  const fetchAdmins = async () => {
    try {
      const { data } = await axios.get('/api/admin/super/admins', { withCredentials: true });
      if (data.success) setAdmins(data.admins);
    } catch (error) { console.error(error); }
  };

  const fetchStats = async () => {
    try {
      const { data } = await axios.get('/api/admin/super/stats', { withCredentials: true });
      if (data.success) {
        setStats(data.stats);
        setPendingCount(data.pendingCount);
        setEcosystem(data.ecosystemStats);
        setDeepAnalytics(data.deepAnalytics);
      }
    } catch (error) { console.error(error); }
  };

  const fetchDiscoveries = async () => {
    setDiscLoading(true);
    try {
      const { data } = await axios.get('/api/discovery', { withCredentials: true });
      if (data.success) setDiscoveries(data.discoveries);
    } catch (e) { console.error(e); }
    finally { setDiscLoading(false); }
  };

  const handleToggleStatus = async (adminId, currentStatus) => {
    try {
      const { data } = await axios.put(`/api/admin/super/admins/${adminId}`, { isApproved: !currentStatus }, { withCredentials: true });
      if (data.success) { fetchAdmins(); fetchStats(); }
      else { alert(data.message); }
    } catch (error) { alert('Failed to update status'); }
  };

  const handleSaveDiscovery = async (payload) => {
    try {
      if (editItem) {
        await axios.put(`/api/admin/discovery/${editItem._id}`, payload, { withCredentials: true });
      } else {
        await axios.post('/api/admin/discovery', payload, { withCredentials: true });
      }
      setModalOpen(false);
      setEditItem(null);
      fetchDiscoveries();
    } catch (e) { console.error('Save error:', e); }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/admin/discovery/${id}`, { withCredentials: true });
      setDeleteConfirm(null);
      fetchDiscoveries();
    } catch (e) { console.error(e); }
  };

  const getRoleIcon = (role) => {
    switch(role) {
      case 'homestay': return <Home size={18} className="text-blue-400" />;
      case 'food': return <Coffee size={18} className="text-orange-400" />;
      case 'shop': return <Store size={18} className="text-green-400" />;
      case 'event': return <Calendar size={18} className="text-purple-400" />;
      default: return <Users size={18} className="text-gray-400" />;
    }
  };

  const getRoleColor = (role) => {
    switch(role) {
      case 'homestay': return 'bg-blue-500/10 text-blue-400 border-blue-500/30';
      case 'food': return 'bg-orange-500/10 text-orange-400 border-orange-500/30';
      case 'shop': return 'bg-green-500/10 text-green-400 border-green-500/30';
      case 'event': return 'bg-purple-500/10 text-purple-400 border-purple-500/30';
      default: return 'bg-gray-500/10 text-gray-400 border-gray-500/30';
    }
  };

  const getCategoryColor = (cat) => {
    const map = {
      'Waterfalls': 'text-blue-400 bg-blue-400/10 border-blue-400/30',
      'Temples': 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30',
      'Markets': 'text-orange-400 bg-orange-400/10 border-orange-400/30',
      'Hidden Gems': 'text-purple-400 bg-purple-400/10 border-purple-400/30',
    };
    return map[cat] || 'text-gray-400 bg-gray-400/10 border-gray-400/30';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">Super Admin</h2>
        {/* Section Switcher */}
        <div className="flex items-center bg-gray-800 border border-gray-700 rounded-2xl p-1 gap-1">
          <button
            onClick={() => setActiveSection('overview')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all
              ${activeSection === 'overview' ? 'bg-emerald-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
          >
            <ShieldCheck size={16} /> Overview
          </button>
          <button
            onClick={() => setActiveSection('discovery')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all
              ${activeSection === 'discovery' ? 'bg-emerald-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
          >
            <Layers size={16} /> Discovery
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">

        {/* ── OVERVIEW SECTION ── */}
        {activeSection === 'overview' && (
          <motion.div key="overview" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
            
            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-gray-800 border border-gray-700 p-6 rounded-2xl">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-red-500/20 text-red-400 rounded-xl"><ShieldAlert size={24} /></div>
                  <div>
                    <p className="text-gray-400 text-sm">Pending Approvals</p>
                    <p className="text-3xl font-bold text-white">{pendingCount}</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-gray-800 border border-gray-700 p-6 rounded-2xl">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-blue-500/20 text-blue-400 rounded-xl"><ShieldCheck size={24} /></div>
                  <div>
                    <p className="text-gray-400 text-sm">Total Vendors</p>
                    <p className="text-3xl font-bold text-white">{admins.length}</p>
                  </div>
                </div>
              </div>

              {ecosystem && (
                <div className="bg-gray-800 border border-gray-700 p-6 rounded-2xl lg:col-span-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-purple-500/20 text-purple-400 rounded-xl"><Users size={24} /></div>
                      <div>
                        <p className="text-gray-400 text-sm">Registered Tourists</p>
                        <p className="text-3xl font-bold text-white">{ecosystem.tourists}</p>
                      </div>
                    </div>
                    <div className="flex gap-4 border-l border-gray-700 pl-4">
                      <div className="text-center">
                        <p className="text-xs text-gray-500 mb-1">Homestays</p>
                        <span className="bg-blue-500/10 text-blue-400 px-2 py-1 rounded-md text-sm font-bold">{ecosystem.homestays}</span>
                      </div>
                      <div className="text-center">
                        <p className="text-xs text-gray-500 mb-1">Food Items</p>
                        <span className="bg-orange-500/10 text-orange-400 px-2 py-1 rounded-md text-sm font-bold">{ecosystem.foods}</span>
                      </div>
                      <div className="text-center">
                        <p className="text-xs text-gray-500 mb-1">Products</p>
                        <span className="bg-green-500/10 text-green-400 px-2 py-1 rounded-md text-sm font-bold">{ecosystem.shops}</span>
                      </div>
                      <div className="text-center">
                        <p className="text-xs text-gray-500 mb-1">Events</p>
                        <span className="bg-purple-500/10 text-purple-400 px-2 py-1 rounded-md text-sm font-bold">{ecosystem.events}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {deepAnalytics && (
              <div>
                <h3 className="text-lg font-bold text-white mb-4">Deep Category Insights</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                  <div className="bg-gray-800 border border-blue-500/30 p-5 rounded-2xl relative overflow-hidden group hover:border-blue-500/60 transition-all">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity"><Home size={64} className="text-blue-500" /></div>
                    <h4 className="text-blue-400 font-bold mb-4">Homestays</h4>
                    <div className="space-y-3 relative z-10">
                      <div className="flex justify-between border-b border-gray-700/50 pb-2"><span className="text-gray-400 text-sm">Avg Price/Night</span><span className="font-medium text-white">₹{deepAnalytics.homestay.avgPrice}</span></div>
                      <div className="flex justify-between"><span className="text-gray-400 text-sm">Total Network Beds</span><span className="font-bold text-blue-400 bg-blue-500/10 px-2 rounded-md">{deepAnalytics.homestay.totalRooms} capacity</span></div>
                    </div>
                  </div>
                  <div className="bg-gray-800 border border-orange-500/30 p-5 rounded-2xl relative overflow-hidden group hover:border-orange-500/60 transition-all">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity"><Coffee size={64} className="text-orange-500" /></div>
                    <h4 className="text-orange-400 font-bold mb-4">Culinary Network</h4>
                    <div className="grid grid-cols-2 gap-4 relative z-10 pt-2">
                      <div className="text-center bg-gray-900 rounded-xl p-2 border border-green-500/20"><p className="text-xs text-green-400 mb-1 font-semibold uppercase tracking-wider">Veg</p><p className="text-xl font-bold text-white">{deepAnalytics.food.veg}</p></div>
                      <div className="text-center bg-gray-900 rounded-xl p-2 border border-red-500/20"><p className="text-xs text-red-400 mb-1 font-semibold uppercase tracking-wider">Non-Veg</p><p className="text-xl font-bold text-white">{deepAnalytics.food.nonVeg}</p></div>
                    </div>
                  </div>
                  <div className="bg-gray-800 border border-green-500/30 p-5 rounded-2xl relative overflow-hidden group hover:border-green-500/60 transition-all">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity"><Store size={64} className="text-green-500" /></div>
                    <h4 className="text-green-400 font-bold mb-4">Local Shops</h4>
                    <div className="space-y-3 relative z-10">
                      <div className="flex justify-between border-b border-gray-700/50 pb-2"><span className="text-gray-400 text-sm">Network Inventory</span><span className="font-medium text-white">{deepAnalytics.shop.totalInventory} items</span></div>
                      <div className="flex justify-between"><span className="text-gray-400 text-sm flex items-center gap-1"><ShieldAlert size={14} className="text-yellow-500" /> Low Stock Alerts</span><span className="font-bold text-yellow-400 bg-yellow-400/10 px-2 rounded-md">{deepAnalytics.shop.lowStock}</span></div>
                    </div>
                  </div>
                  <div className="bg-gray-800 border border-purple-500/30 p-5 rounded-2xl relative overflow-hidden group hover:border-purple-500/60 transition-all">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity"><Calendar size={64} className="text-purple-500" /></div>
                    <h4 className="text-purple-400 font-bold mb-4">Event Hostings</h4>
                    <div className="space-y-3 relative z-10">
                      <div className="flex justify-between border-b border-gray-700/50 pb-2"><span className="text-gray-400 text-sm">Max Event Capacity</span><span className="font-medium text-white">{deepAnalytics.event.totalCapacity} attendees</span></div>
                      <div className="flex justify-between"><span className="text-gray-400 text-sm">Upcoming / Past</span><div className="flex gap-2"><span className="font-bold text-purple-400">{deepAnalytics.event.upcoming}</span><span className="text-gray-600">/</span><span className="font-bold text-gray-400">{deepAnalytics.event.past}</span></div></div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Vendor List */}
            <div className="bg-gray-800 border border-gray-700 rounded-2xl overflow-hidden">
              <div className="p-6 border-b border-gray-700"><h3 className="text-lg font-bold text-white">Vendor Management</h3></div>
              <table className="w-full text-left text-gray-300">
                <thead className="bg-[#111827] text-xs uppercase font-semibold text-gray-400">
                  <tr>
                    <th className="px-6 py-4">Name & Email</th>
                    <th className="px-6 py-4">Domain Role</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700">
                  {admins.map(admin => (
                    <tr key={admin._id} className="hover:bg-gray-700/30 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-medium text-white">{admin.name}</div>
                        <div className="text-sm text-gray-500">{admin.email}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold border ${getRoleColor(admin.role)} uppercase tracking-wider`}>
                          {getRoleIcon(admin.role)} {admin.role}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {admin.isApproved ? (
                          <span className="flex items-center gap-2 text-emerald-400 bg-emerald-400/10 px-3 py-1 rounded-md text-xs w-max"><ShieldCheck size={14} /> Approved</span>
                        ) : (
                          <span className="flex items-center gap-2 text-yellow-400 bg-yellow-400/10 px-3 py-1 rounded-md text-xs w-max"><ShieldAlert size={14} /> Pending</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleToggleStatus(admin._id, admin.isApproved)}
                          className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${admin.isApproved ? 'bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white' : 'bg-emerald-500 text-white hover:bg-emerald-600 shadow-lg'}`}
                        >
                          {admin.isApproved ? 'Revoke Access' : 'Approve Application'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {/* ── DISCOVERY MANAGEMENT SECTION ── */}
        {activeSection === 'discovery' && (
          <motion.div key="discovery" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="space-y-6">
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-white">Discovery Management</h3>
                <p className="text-gray-400 text-sm mt-1">
                  {discoveries.length} place{discoveries.length !== 1 ? 's' : ''} in the system
                </p>
              </div>
              <button
                onClick={() => { setEditItem(null); setModalOpen(true); }}
                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-3 rounded-xl font-semibold transition-all shadow-lg shadow-emerald-500/20"
              >
                <Plus size={18} /> Add New Place
              </button>
            </div>

            {/* Discovery Grid */}
            {discLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {[1,2,3,4,5,6].map((n) => (
                  <div key={n} className="bg-gray-800 border border-gray-700 rounded-2xl overflow-hidden animate-pulse">
                    <div className="h-40 bg-gray-700" />
                    <div className="p-4 space-y-2">
                      <div className="h-4 bg-gray-700 rounded w-3/4" />
                      <div className="h-3 bg-gray-700 rounded w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : discoveries.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 bg-gray-800/50 rounded-3xl border border-gray-700 border-dashed">
                <MapPin size={48} className="text-gray-600 mb-4" />
                <p className="text-gray-400 font-semibold text-lg">No discovery places yet</p>
                <p className="text-gray-600 text-sm mt-1 mb-6">Start by adding your first destination</p>
                <button
                  onClick={() => { setEditItem(null); setModalOpen(true); }}
                  className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2.5 rounded-xl font-semibold transition-all"
                >
                  <Plus size={16} /> Add First Place
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {discoveries.map((item) => {
                  const imgSrc = item.images?.[0]
                    ? item.images[0].startsWith('http') ? item.images[0] : `http://localhost:5000${item.images[0]}`
                    : null;

                  return (
                    <motion.div
                      key={item._id}
                      layout
                      initial={{ opacity: 0, scale: 0.97 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-gray-800 border border-gray-700 rounded-2xl overflow-hidden group hover:border-gray-500 transition-all"
                    >
                      {/* Image */}
                      <div className="h-40 bg-gray-700 relative overflow-hidden">
                        {imgSrc ? (
                          <img src={imgSrc} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-600">
                            <Image size={32} />
                          </div>
                        )}
                        <span className={`absolute top-3 left-3 border text-xs font-semibold px-2.5 py-1 rounded-lg ${getCategoryColor(item.category)}`}>
                          {item.category}
                        </span>
                        {item.rating > 0 && (
                          <span className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-md text-white text-xs font-bold px-2.5 py-1 rounded-lg flex items-center gap-1">
                            <Star size={12} className="text-amber-400 fill-amber-400" /> {item.rating}
                          </span>
                        )}
                      </div>

                      {/* Content */}
                      <div className="p-4">
                        <h4 className="font-bold text-white mb-1 leading-tight">{item.title}</h4>
                        {item.description && (
                          <p className="text-gray-400 text-xs line-clamp-2 mb-3">{item.description}</p>
                        )}
                        {item.location?.address && (
                          <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-4">
                            <MapPin size={11} /> {item.location.address}
                          </div>
                        )}
                        {/* Actions */}
                        <div className="flex gap-2">
                          <button
                            onClick={() => { setEditItem(item); setModalOpen(true); }}
                            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-gray-700 hover:bg-gray-600 text-gray-300 text-xs font-semibold transition-colors"
                          >
                            <Pencil size={13} /> Edit
                          </button>
                          <button
                            onClick={() => setDeleteConfirm(item._id)}
                            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white text-xs font-semibold transition-colors"
                          >
                            <Trash2 size={13} /> Delete
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Discovery Add/Edit Modal ── */}
      <AnimatePresence>
        {modalOpen && (
          <DiscoveryModal
            editItem={editItem}
            onClose={() => { setModalOpen(false); setEditItem(null); }}
            onSave={handleSaveDiscovery}
          />
        )}
      </AnimatePresence>

      {/* ── Delete Confirm Modal ── */}
      <AnimatePresence>
        {deleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              className="bg-gray-900 border border-red-500/30 rounded-3xl p-8 max-w-sm w-full text-center"
            >
              <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash2 size={28} className="text-red-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Delete Place?</h3>
              <p className="text-gray-400 text-sm mb-6">This action cannot be undone. The discovery place will be permanently removed.</p>
              <div className="flex gap-3">
                <button onClick={() => setDeleteConfirm(null)}
                  className="flex-1 py-3 rounded-xl border border-gray-700 text-gray-400 hover:bg-gray-800 font-semibold transition-colors">
                  Cancel
                </button>
                <button onClick={() => handleDelete(deleteConfirm)}
                  className="flex-1 py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold transition-colors">
                  Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SuperAdminDashboard;
