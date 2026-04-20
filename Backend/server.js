import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import connectDB from './common/mongodb.js';
import path from 'path';
import { fileURLToPath } from 'url';

// Fix __dirname for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Importing User Routes
import authRouter from './user_system/routes/authRoutes.js';
import userRouter from './user_system/routes/userRoutes.js';
import notificationRouter from './user_system/routes/notificationRoutes.js';

// Importing Admin Routes
import adminAuthRouter from './admin_system/routes/adminAuthRoutes.js';
import homestayRouter from './admin_system/routes/homestayRoutes.js';
import foodRouter from './admin_system/routes/foodRoutes.js';
import shopRouter from './admin_system/routes/shopRoutes.js';
import eventRouter from './admin_system/routes/eventRoutes.js';
import superAdminRouter from './admin_system/routes/superAdminRoutes.js';
import adminDiscoveryRouter from './admin_system/routes/adminDiscoveryRoutes.js';
import bookingRouter from './admin_system/routes/bookingRoutes.js';
import feedbackRouter from './admin_system/routes/feedbackRoutes.js';
import itineraryRouter from './admin_system/routes/itineraryRoutes.js';

// Importing Common/Public Routes
import commonDiscoveryRouter from './common/routes/commonDiscoveryRoutes.js';
import commonHomestayRouter from './common/routes/commonHomestayRoutes.js';
import commonFoodRouter from './common/routes/commonFoodRoutes.js';
import commonShopRouter from './common/routes/commonShopRoutes.js';
import commonSearchRouter from './common/routes/commonSearchRoutes.js';
import commonEventRouter from './common/routes/commonEventRoutes.js';

const app = express();
const port = process.env.PORT || 5000;
connectDB();

app.use(express.json());
app.use(cookieParser());
app.use(cors({ credentials: true, origin: 'http://localhost:5173' }));

// Serve uploads statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// User API Endpoints
app.use('/api/auth', authRouter);
app.use('/api/user', userRouter);
app.use('/api/user/notifications', notificationRouter);

// Admin API Endpoints
app.use('/api/admin/auth', adminAuthRouter);
app.use('/api/admin/homestay', homestayRouter);
app.use('/api/admin/food', foodRouter);
app.use('/api/admin/shop', shopRouter);
app.use('/api/admin/event', eventRouter);
app.use('/api/admin/super', superAdminRouter);
app.use('/api/admin/discovery', adminDiscoveryRouter);

// Booking & Feedback (shared user+admin, distinguished by sub-routes)
app.use('/api/booking', bookingRouter);
app.use('/api/feedback', feedbackRouter);

// AI Routes (rate-limited)
app.use('/api/ai/itinerary', itineraryRouter);

// Public API Endpoints
app.use('/api/discovery', commonDiscoveryRouter);
app.use('/api/homestay', commonHomestayRouter);
app.use('/api/food', commonFoodRouter);
app.use('/api/shop', commonShopRouter);
app.use('/api/search', commonSearchRouter);
app.use('/api/events', commonEventRouter);

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});
