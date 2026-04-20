import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Bell, Mic, User, Map, BedDouble,
  Utensils, ShoppingBag, LogOut, FileText, ChevronLeft, Menu, X,
  CheckCircle, XCircle, Clock
} from 'lucide-react';
import TouristChatbot from './TouristChatbot';
import { useNavigate } from 'react-router-dom';

// ── Notification Panel ────────────────────────────────────────────────────────
const NotificationPanel = ({ notifications, unreadCount, onMarkAllRead, onMarkRead, onClose }) => {
  if (!notifications.length) {
    return (
      <motion.div initial={{ opacity: 0, y: 10, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10, scale: 0.95 }}
        className="absolute right-0 top-12 w-80 bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="font-bold text-gray-900">Notifications</h3>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-full text-gray-400"><X size={16} /></button>
        </div>
        <div className="py-10 text-center text-gray-400">
          <Bell size={32} className="mx-auto mb-2 opacity-30" />
          <p className="text-sm">No notifications yet</p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.95 }}
      className="absolute right-0 top-12 w-80 bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 overflow-hidden">
      <div className="p-4 border-b border-gray-100 flex items-center justify-between">
        <h3 className="font-bold text-gray-900">Notifications {unreadCount > 0 && <span className="ml-1 text-indigo-600">({unreadCount})</span>}</h3>
        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <button onClick={onMarkAllRead} className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold">Mark all read</button>
          )}
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-full text-gray-400"><X size={16} /></button>
        </div>
      </div>
      <div className="max-h-80 overflow-y-auto">
        {notifications.map(n => {
          const icon = n.type === 'booking_confirmed'
            ? <CheckCircle size={18} className="text-emerald-500 shrink-0" />
            : n.type === 'booking_rejected'
              ? <XCircle size={18} className="text-red-500 shrink-0" />
              : <Bell size={18} className="text-blue-500 shrink-0" />;

          return (
            <button key={n._id} onClick={() => onMarkRead(n._id)}
              className={`w-full flex items-start gap-3 p-4 hover:bg-gray-50 transition-colors text-left border-b border-gray-50 last:border-0 ${!n.isRead ? 'bg-indigo-50/40' : ''}`}>
              <div className="mt-0.5">{icon}</div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm leading-snug ${!n.isRead ? 'font-semibold text-gray-900' : 'text-gray-700'}`}>
                  {n.message}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  {new Date(n.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
              {!n.isRead && <span className="w-2 h-2 bg-indigo-500 rounded-full shrink-0 mt-1.5" />}
            </button>
          );
        })}
      </div>
    </motion.div>
  );
};

// ── Main Layout ───────────────────────────────────────────────────────────────
const DashboardLayout = ({ children, activeTab = 'summary' }) => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [userName, setUserName] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const bellRef = useRef(null);
  const navigate = useNavigate();

  const navItems = [
    { id: 'summary', name: 'Discovery', icon: <Map size={20} /> },
    { id: 'itinerary', name: 'Itinerary', icon: <FileText size={20} /> },
    { id: 'homestays', name: 'Homestays', icon: <BedDouble size={20} /> },
    { id: 'food', name: 'Food', icon: <Utensils size={20} /> },
    { id: 'shop', name: 'Shop', icon: <ShoppingBag size={20} /> },
  ];

  // Fetch user profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch('/api/user/profile', { credentials: 'include' });
        const data = await res.json();
        if (data.success && data.profile?.name) setUserName(data.profile.name);
      } catch { }
    };
    fetchProfile();
  }, []);

  // Fetch notifications (poll every 15s)
  const fetchNotifications = async () => {
    try {
      const res = await fetch('/api/user/notifications', { credentials: 'include' });
      const data = await res.json();
      if (data.success) {
        setNotifications(data.notifications);
        setUnreadCount(data.unreadCount);
      }
    } catch { }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 15000);
    return () => clearInterval(interval);
  }, []);

  // Show toast for new notifications
  useEffect(() => {
    const unread = notifications.filter(n => !n.isRead);
    if (unread.length > 0 && unreadCount > 0) {
      setToast({ message: unread[0].message });
      const t = setTimeout(() => setToast(null), 5000);
      return () => clearTimeout(t);
    }
  }, [unreadCount]);

  // Close notification panel on outside click
  useEffect(() => {
    const handler = (e) => {
      if (bellRef.current && !bellRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleMarkRead = async (id) => {
    try {
      await fetch(`/api/user/notifications/${id}/read`, { method: 'PUT', credentials: 'include' });
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch { }
  };

  const handleMarkAllRead = async () => {
    try {
      await fetch('/api/user/notifications/read-all', { method: 'PUT', credentials: 'include' });
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch { }
  };

  return (
    <div className="flex h-screen bg-stone-50 font-sans overflow-hidden">

      {/* 1. Collapsible Sidebar (Desktop) */}
      <motion.aside
        initial={false}
        animate={{ width: isSidebarCollapsed ? 80 : 260 }}
        className="hidden md:flex flex-col h-full bg-white border-r border-gray-100 shadow-sm relative z-20"
      >
        <div className="flex items-center gap-3 p-6 shrink-0 h-20">
          <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center shrink-0">
            <Map className="text-white" size={24} />
          </div>
          {!isSidebarCollapsed && (
            <span className="text-xl font-bold text-gray-800 tracking-tight whitespace-nowrap overflow-hidden">
              Explorer<span className="text-emerald-600">.</span>
            </span>
          )}
        </div>

        {/* Toggle Button */}
        <button
          onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          className="absolute -right-3 top-8 bg-white border border-gray-100 rounded-full p-1 shadow-md hover:bg-gray-50 text-gray-400 z-50 transition-colors"
        >
          <ChevronLeft size={16} className={`transform transition-transform ${isSidebarCollapsed ? 'rotate-180' : ''}`} />
        </button>

        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto w-full">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => navigate(item.id === 'summary' ? '/dashboard' : `/dashboard/${item.id}`)}
              className={`flex items-center w-full p-3 rounded-xl transition-all duration-300 group
                ${activeTab === item.id
                  ? 'bg-emerald-50 text-emerald-700 shadow-sm font-semibold'
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900 font-medium'
                }`}
              title={isSidebarCollapsed ? item.name : undefined}
            >
              <div className={`transition-transform duration-300 group-hover:scale-110 ${isSidebarCollapsed ? 'mx-auto' : ''}`}>
                {item.icon}
              </div>
              {!isSidebarCollapsed && (
                <span className="ml-3 whitespace-nowrap overflow-hidden">{item.name}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-100 w-full shrink-0">
          <button
            onClick={() => navigate('/')}
            className="flex items-center text-rose-500 hover:bg-rose-50 p-3 rounded-xl w-full transition-colors group"
            title={isSidebarCollapsed ? "Sign Out" : undefined}
          >
            <LogOut size={20} className={`group-hover:-translate-x-1 transition-transform ${isSidebarCollapsed ? 'mx-auto' : ''}`} />
            {!isSidebarCollapsed && <span className="ml-3 font-medium whitespace-nowrap overflow-hidden">Sign Out</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full min-w-0 bg-gray-50/50">

        {/* 2. Top Navigation Bar (Sticky) */}
        <header className="h-20 bg-white/80 backdrop-blur-xl border-b border-gray-100 shadow-sm flex items-center px-4 sm:px-8 justify-between shrink-0 z-10 sticky top-0">

          <div className="flex items-center gap-4 flex-1">
            <button
              className="md:hidden p-2 text-gray-500 hover:bg-gray-100 rounded-lg"
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <Menu size={24} />
            </button>

            {/* Global Search */}
            <div className="relative max-w-md w-full hidden sm:block group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-emerald-500 transition-colors" size={20} />
              <input
                type="text"
                placeholder="Search destinations, food, or handicrafts..."
                className="w-full bg-gray-100/80 hover:bg-gray-100 focus:bg-white border-transparent focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 rounded-2xl py-2.5 pl-12 pr-12 text-sm font-medium transition-all outline-none text-gray-700"
              />
              <button className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 hover:bg-gray-200 rounded-full text-gray-400 hover:text-emerald-600 transition-colors">
                <Mic size={16} />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-6 ml-4">
            {/* Notification Bell */}
            <div ref={bellRef} className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2.5 rounded-full hover:bg-gray-100 text-gray-500 transition-colors"
              >
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 min-w-[18px] h-[18px] bg-indigo-600 text-white rounded-full border-2 border-white text-[10px] font-bold flex items-center justify-center px-0.5">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {showNotifications && (
                  <NotificationPanel
                    notifications={notifications}
                    unreadCount={unreadCount}
                    onMarkAllRead={handleMarkAllRead}
                    onMarkRead={handleMarkRead}
                    onClose={() => setShowNotifications(false)}
                  />
                )}
              </AnimatePresence>
            </div>

            {/* Profile Avatar — Dynamic User Name */}
            <div className="flex items-center gap-3 pl-3 sm:pl-6 border-l border-gray-200 cursor-pointer group">
              <div className="hidden sm:block text-right">
                {userName ? (
                  <p className="text-sm font-bold text-gray-800 leading-tight">{userName}</p>
                ) : (
                  <div className="h-4 w-28 bg-gray-200 animate-pulse rounded-md"></div>
                )}
              </div>
              <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-700 group-hover:bg-emerald-200 transition-colors border-2 border-emerald-50">
                {userName ? (
                  <span className="font-bold text-sm">{userName.charAt(0).toUpperCase()}</span>
                ) : (
                  <User size={20} />
                )}
              </div>
            </div>
          </div>
        </header>

        {/* 3. Main Dashboard Content Scrollable Area */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto">
          {children}
        </main>
      </div>

      {/* 5. Real-Time Experience Layer (Toast) */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
            className="fixed bottom-24 right-6 lg:bottom-10 lg:right-6 bg-white shadow-2xl rounded-2xl p-4 border border-indigo-100 flex items-center gap-4 z-40 max-w-sm cursor-pointer hover:shadow-indigo-100/50 transition-shadow"
            onClick={() => setToast(null)}
          >
            <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 shrink-0">
              <Bell size={20} />
            </div>
            <p className="text-sm font-semibold text-gray-800 leading-snug tracking-tight">{toast.message}</p>
            <button className="text-gray-400 hover:text-gray-600 p-1">
              <X size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <TouristChatbot />

      {/* Mobile Menu Backdrop */}
      {isMobileMenuOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            className="md:hidden fixed inset-y-0 left-0 w-72 bg-white z-50 flex flex-col"
          >
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <span className="text-xl font-bold text-gray-800">Explorer.</span>
              <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 bg-gray-100 rounded-full">
                <X size={20} />
              </button>
            </div>
            <nav className="flex-1 p-4 space-y-2">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    navigate(item.id === 'summary' ? '/dashboard' : `/dashboard/${item.id}`);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`flex items-center w-full p-4 rounded-xl transition-all duration-300
                      ${activeTab === item.id
                      ? 'bg-emerald-50 text-emerald-700 font-bold'
                      : 'text-gray-600 font-medium'
                    }`}
                >
                  {item.icon}
                  <span className="ml-4">{item.name}</span>
                </button>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default DashboardLayout;
