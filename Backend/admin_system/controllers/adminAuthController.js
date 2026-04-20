import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import adminModel from '../models/adminModel.js';
import transporter from '../../common/nodemailer.js';

export const registerAdmin = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        if (!name || !email || !password || !role) {
            return res.json({ success: false, message: 'Missing Details' });
        }

        const existingAdmin = await adminModel.findOne({ email });
        if (existingAdmin) {
            return res.json({ success: false, message: 'Admin already exists with this email' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const admin = new adminModel({
            name,
            email,
            password: hashedPassword,
            role,
            isApproved: false // explicitly set for clarity
        });

        await admin.save();
        res.json({ success: true, message: 'Admin registered successfully. Waiting for Super Admin approval.' });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

export const loginAdmin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.json({ success: false, message: 'Email and password are required' });
        }

        const admin = await adminModel.findOne({ email });

        if (!admin) {
            return res.json({ success: false, message: 'Invalid email' });
        }

        const isMatch = await bcrypt.compare(password, admin.password);
        if (!isMatch) {
            return res.json({ success: false, message: 'Invalid password' });
        }

        // Verify if approved (unless it's the superadmin)
        if (!admin.isApproved && admin.role !== 'superadmin') {
            return res.json({ success: false, message: 'Account is pending approval from Super Admin' });
        }

        const token = jwt.sign(
            { id: admin._id, role: admin.role },
            process.env.JWT_SECRET || 'secret123',
            { expiresIn: '7d' }
        );

        res.cookie('adminToken', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        res.json({ 
            success: true, 
            message: 'Login successful',
            admin: {
                id: admin._id,
                name: admin.name,
                email: admin.email,
                role: admin.role
            }
        });

    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

export const logoutAdmin = async (req, res) => {
    try {
        res.clearCookie('adminToken', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
        });
        return res.json({ success: true, message: 'Logged Out Successfully' });
    } catch (error) {
        return res.json({ success: false, message: error.message });
    }
};

export const checkAdminAuth = async (req, res) => {
    try {
        // middleware attaches admin details to req
        res.json({ success: true, admin: req.admin });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

export const sendResetOtp = async (req, res) => {
    const { email } = req.body;
    if(!email) return res.json({ success: false, message: 'Email is required' });

    try {
        const admin = await adminModel.findOne({ email });
        if(!admin) return res.json({ success: false, message: 'Admin account not found' });

        const otp = String(Math.floor(100000 + Math.random() * 900000));
        admin.resetOtp = otp;
        admin.resetOtpExpiryAt = Date.now() + 10 * 60 * 1000;
        await admin.save();

        const mailOptions = {
            from: `"Admin Portal" <${process.env.SENDER_EMAIL}>`,
            to: admin.email,
            subject: '🔐 Admin Portal - Password Reset OTP',
            text: `Hi ${admin.name},\n\nYour OTP for password reset is:\n\n🔑 ${otp}\n\nThis OTP is valid for 10 minutes.\n\nKeep it secure.`
        };

        await transporter.sendMail(mailOptions);
        return res.json({ success: true, message: 'OTP sent to your email' });
    } catch (error) {
        return res.json({ success: false, message: 'Failed to send OTP. Server error.' });
    }
};

export const resetPassword = async (req, res) => {
    const { email, otp, newPassword } = req.body;
    if(!email || !otp || !newPassword) return res.json({ success: false, message: 'All fields are required' });

    try {
        const admin = await adminModel.findOne({ email });
        if(!admin) return res.json({ success: false, message: 'Admin not found' });

        if(admin.resetOtp === '' || admin.resetOtp !== otp) {
            return res.json({ success: false, message: 'Invalid OTP' });
        }
        if(admin.resetOtpExpiryAt < Date.now()) {
            return res.json({ success: false, message: 'OTP Expired' });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        admin.password = hashedPassword;
        admin.resetOtp = '';
        admin.resetOtpExpiryAt = 0;
        await admin.save();

        return res.json({ success: true, message: 'Password reset successful' });
    } catch(error) {
        return res.json({ success: false, message: 'Failed to reset password. Server error.' });
    }
};
