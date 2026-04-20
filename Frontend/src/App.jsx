import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './ThemeContext';
import { GlobalLoaderProvider } from './components/GlobalLoader';
import Landing from './components/Landing';
import Login from './components/Login';
import Signup from './components/Signup';
import ForgotPassword from './components/ForgotPassword';
import DashboardLayout from './components/dashboard/DashboardLayout';
import DashboardHome from './components/dashboard/DashboardHome';
import HomestayListPage from './components/dashboard/HomestayListPage';
import HomestayDetailPage from './components/dashboard/HomestayDetailPage';
import FoodListPage from './components/dashboard/FoodListPage';
import ShopListPage from './components/dashboard/ShopListPage';
import EventListPage from './components/dashboard/EventListPage';
import DiscoveryDetailPage from './components/dashboard/DiscoveryDetailPage';
import ItineraryPlannerPage from './components/dashboard/ItineraryPlannerPage';
import ProtectedRoute from './components/ProtectedRoute';

// Admin imports
import AdminSignup from './components/admin/AdminSignup';
import AdminLogin from './components/admin/AdminLogin';
import AdminForgotPassword from './components/admin/AdminForgotPassword';
import AdminLayout from './components/admin/dashboard/AdminLayout';
import DashboardRouter from './components/admin/dashboard/DashboardRouter';
import HomestayDashboard from './components/admin/modules/HomestayDashboard';
import FoodDashboard from './components/admin/modules/FoodDashboard';
import ShopDashboard from './components/admin/modules/ShopDashboard';
import EventDashboard from './components/admin/modules/EventDashboard';
import SuperAdminDashboard from './components/admin/modules/SuperAdminDashboard';

// ─── Coming Soon placeholder ──────────────────────────────────────────────────
const ComingSoon = ({ title, emoji }) => (
  <div className="flex flex-col items-center justify-center min-h-[60vh] text-gray-400 space-y-4">
    <span className="text-6xl">{emoji}</span>
    <h2 className="text-2xl font-bold text-gray-700">{title}</h2>
    <p className="text-sm">This section is coming soon!</p>
  </div>
);

// ============================================
// MAIN APP COMPONENT WITH ROUTING
// ============================================
function App() {
  return (
    <ThemeProvider>
      <Router>
        <GlobalLoaderProvider>
        <div className="min-h-screen z-0 dark:bg-gray-900 transition-colors duration-300">
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* User Dashboard Routes */}
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <DashboardLayout activeTab="summary">
                <DashboardHome />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/dashboard/discovery/:id" element={
            <ProtectedRoute>
              <DashboardLayout activeTab="summary">
                <DiscoveryDetailPage />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/dashboard/homestays" element={
            <ProtectedRoute>
              <DashboardLayout activeTab="homestays">
                <HomestayListPage />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/dashboard/homestays/:id" element={
            <ProtectedRoute>
              <DashboardLayout activeTab="homestays">
                <HomestayDetailPage />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/dashboard/food" element={
            <ProtectedRoute>
              <DashboardLayout activeTab="food">
                <FoodListPage />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/dashboard/shop" element={
            <ProtectedRoute>
              <DashboardLayout activeTab="shop">
                <ShopListPage />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/dashboard/events" element={
            <ProtectedRoute>
              <DashboardLayout activeTab="events">
                <EventListPage />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/dashboard/itinerary" element={
            <ProtectedRoute>
              <DashboardLayout activeTab="itinerary">
                <ItineraryPlannerPage />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          {/* Admin Routes */}
          <Route path="/admin/signup" element={<AdminSignup />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/forgot-password" element={<AdminForgotPassword />} />

          <Route path="/admin/dashboard" element={<AdminLayout />}>
            <Route index element={<DashboardRouter />} />
            <Route path="homestay" element={<HomestayDashboard />} />
            <Route path="food" element={<FoodDashboard />} />
            <Route path="shop" element={<ShopDashboard />} />
            <Route path="event" element={<EventDashboard />} />
            <Route path="super" element={<SuperAdminDashboard />} />
          </Route>
        </Routes>
      </div>
        </GlobalLoaderProvider>
    </Router>
    </ThemeProvider>
  );
}

export default App;
