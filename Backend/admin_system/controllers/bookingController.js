import bookingModel from '../models/bookingModel.js';
import homestayModel from '../models/homestayModel.js';
import notificationModel from '../../user_system/models/notificationModel.js';
import transporter from '../../common/nodemailer.js';
import adminModel from '../models/adminModel.js';

// ── CREATE Booking (user) ────────────────────────────────────────────────────
export const createBooking = async (req, res) => {
    try {
        const { homestayId, checkIn, checkOut, roomsRequested } = req.body;

        const homestay = await homestayModel.findById(homestayId);
        if (!homestay) return res.json({ success: false, message: 'Homestay not found' });

        const rooms = Number(roomsRequested) || 1;
        const available = homestay.totalRooms - homestay.bookedRooms;
        if (rooms > available) {
            return res.json({ success: false, message: `Only ${available} room(s) available.` });
        }

        const checkInDate = new Date(checkIn);
        const checkOutDate = new Date(checkOut);
        const nights = Math.max(1, Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24)));
        const totalPrice = nights * homestay.pricePerNight * rooms;

        const booking = new bookingModel({
            userId: req.user.id,
            homestayId,
            adminId: homestay.adminId,
            userName: req.user.name,
            userEmail: req.user.email,
            checkIn: checkInDate,
            checkOut: checkOutDate,
            roomsRequested: rooms,
            totalPrice,
            status: 'pending',
        });

        await booking.save();

        // Send email to vendor
        try {
            const vendor = await adminModel.findById(homestay.adminId);
            if (vendor) {
                await transporter.sendMail({
                    from: `"Jharkhand Explorer" <${process.env.SENDER_EMAIL}>`,
                    to: vendor.email,
                    subject: `🏡 New Booking Request — ${homestay.title}`,
                    html: `
                        <h2>New Booking Request</h2>
                        <p><strong>Property:</strong> ${homestay.title}</p>
                        <p><strong>Guest:</strong> ${req.user.name} (${req.user.email})</p>
                        <p><strong>Check-in:</strong> ${checkInDate.toDateString()}</p>
                        <p><strong>Check-out:</strong> ${checkOutDate.toDateString()}</p>
                        <p><strong>Rooms:</strong> ${rooms}</p>
                        <p><strong>Total Price:</strong> ₹${totalPrice}</p>
                        <p>Please log in to your vendor dashboard to confirm or reject this booking.</p>
                    `,
                });
            }
        } catch (mailErr) {
            console.warn('Vendor email failed:', mailErr.message);
        }

        res.json({ success: true, message: 'Booking request sent! Awaiting vendor confirmation.', booking });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

// ── GET Bookings for Admin (vendor) ──────────────────────────────────────────
export const getAdminBookings = async (req, res) => {
    try {
        const bookings = await bookingModel
            .find({ adminId: req.admin.id })
            .populate('homestayId', 'title location')
            .sort({ createdAt: -1 });
        res.json({ success: true, bookings });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

// ── UPDATE Booking Status (vendor confirms/rejects) ─────────────────────────
export const updateBookingStatus = async (req, res) => {
    try {
        const { status } = req.body; // 'confirmed' | 'rejected'
        if (!['confirmed', 'rejected'].includes(status)) {
            return res.json({ success: false, message: 'Invalid status' });
        }

        const booking = await bookingModel.findOne({ _id: req.params.id, adminId: req.admin.id });
        if (!booking) return res.json({ success: false, message: 'Booking not found' });

        const previousStatus = booking.status;
        booking.status = status;
        await booking.save();

        const homestay = await homestayModel.findById(booking.homestayId);
        if (homestay) {
            if (status === 'confirmed' && previousStatus !== 'confirmed') {
                // Lock the rooms
                homestay.bookedRooms = Math.min(
                    homestay.totalRooms,
                    homestay.bookedRooms + booking.roomsRequested
                );
                await homestay.save();
            } else if (status === 'rejected' && previousStatus === 'confirmed') {
                // Free up rooms
                homestay.bookedRooms = Math.max(0, homestay.bookedRooms - booking.roomsRequested);
                await homestay.save();
            }
        }

        // Notify the user
        const message = status === 'confirmed'
            ? `✅ Your booking for "${homestay?.title || 'a homestay'}" has been confirmed!`
            : `❌ Your booking for "${homestay?.title || 'a homestay'}" was rejected by the vendor.`;

        await notificationModel.create({
            userId: booking.userId,
            type: status === 'confirmed' ? 'booking_confirmed' : 'booking_rejected',
            message,
            relatedId: booking._id,
        });

        // Email user
        try {
            await transporter.sendMail({
                from: `"Jharkhand Explorer" <${process.env.SENDER_EMAIL}>`,
                to: booking.userEmail,
                subject: status === 'confirmed' ? '✅ Booking Confirmed!' : '❌ Booking Update',
                html: `<h2>${message}</h2>
                    <p><strong>Check-in:</strong> ${new Date(booking.checkIn).toDateString()}</p>
                    <p><strong>Check-out:</strong> ${new Date(booking.checkOut).toDateString()}</p>
                    <p><strong>Rooms:</strong> ${booking.roomsRequested}</p>
                    <p><strong>Total Price:</strong> ₹${booking.totalPrice}</p>`,
            });
        } catch (mailErr) {
            console.warn('User email failed:', mailErr.message);
        }

        res.json({ success: true, message: `Booking ${status}`, booking });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

// ── GET User's Own Bookings ───────────────────────────────────────────────────
export const getUserBookings = async (req, res) => {
    try {
        const bookings = await bookingModel
            .find({ userId: req.user.id })
            .populate('homestayId', 'title location images pricePerNight')
            .sort({ createdAt: -1 });
        res.json({ success: true, bookings });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};
