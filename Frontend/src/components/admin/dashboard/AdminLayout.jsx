import { useContext, useState } from 'react';
import { Outlet, Navigate, Link, useLocation } from 'react-router-dom';
import { AdminAuthContext } from '../../../context/AdminAuthContext';
import { LogOut, Home, Coffee, ShoppingBag, Calendar, Menu, X, ShieldAlert } from 'lucide-react';

const AdminLayout = () => {
    const { admin, loading, logoutAdminContext } = useContext(AdminAuthContext);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const location = useLocation();

    if (loading) return <div className="min-h-screen bg-[#0A0F1C] flex items-center justify-center text-white">Loading...</div>;

    if (!admin) {
        return <Navigate to="/admin/login" state={{ from: location }} replace />;
    }

    const navigationConfig = {
        homestay: { name: 'Homestay Domain', icon: <Home size={20} />, color: 'blue', items: [{ label: 'Dashboard', path: '/admin/dashboard/homestay' }] },
        food: { name: 'Food Domain', icon: <Coffee size={20} />, color: 'orange', items: [{ label: 'Dashboard', path: '/admin/dashboard/food' }] },
        shop: { name: 'Shop Domain', icon: <ShoppingBag size={20} />, color: 'green', items: [{ label: 'Dashboard', path: '/admin/dashboard/shop' }] },
        event: { name: 'Event Domain', icon: <Calendar size={20} />, color: 'purple', items: [{ label: 'Dashboard', path: '/admin/dashboard/event' }] },
        superadmin: { name: 'Super Admin', icon: <ShieldAlert size={20} />, color: 'red', items: [{ label: 'Overview', path: '/admin/dashboard/super' }] }
    };

    const currentConfig = navigationConfig[admin.role];

    return (
        <div className="min-h-screen bg-[#0A0F1C] flex overflow-hidden font-sans text-gray-200">
            {/* Sidebar */}
            <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#111827] border-r border-gray-800 transform transition-transform duration-300 md:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} flex flex-col`}>
                <div className="h-20 flex items-center px-6 border-b border-gray-800 justify-between">
                    <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg bg-${currentConfig.color}-500/20 text-${currentConfig.color}-500`}>
                            {currentConfig.icon}
                        </div>
                        <span className="font-bold text-lg">{currentConfig.name}</span>
                    </div>
                    <button className="md:hidden text-gray-400" onClick={() => setSidebarOpen(false)}><X size={20}/></button>
                </div>
                
                <nav className="flex-1 p-4 space-y-2">
                    {currentConfig.items.map((item, idx) => (
                        <Link key={idx} to={item.path} className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${location.pathname === item.path ? `bg-${currentConfig.color}-600 text-white` : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}>
                            {item.label}
                        </Link>
                    ))}
                </nav>

                <div className="p-4 border-t border-gray-800">
                    <div className="mb-4 px-4">
                        <p className="text-sm font-medium text-white">{admin.name}</p>
                        <p className="text-xs text-gray-500 truncate">{admin.email}</p>
                    </div>
                    <button onClick={logoutAdminContext} className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white rounded-lg transition-colors">
                        <LogOut size={16} /> Logout
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <div className={`flex-1 flex flex-col min-h-screen transition-all md:ml-64 relative`}>
                {/* Header */}
                <header className="h-20 bg-[#111827]/80 backdrop-blur-md border-b border-gray-800 flex items-center px-6 sticky top-0 z-40">
                    <button className="md:hidden p-2 bg-gray-800 rounded-lg text-white mr-4" onClick={() => setSidebarOpen(true)}>
                        <Menu size={20} />
                    </button>
                    <h1 className="text-xl font-semibold">Dashboard</h1>
                </header>

                {/* Outlet for nested routes */}
                <main className="flex-1 p-6 overflow-auto">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default AdminLayout;
