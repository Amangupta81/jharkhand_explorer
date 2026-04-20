import jwt from 'jsonwebtoken';
import userModel from '../models/userModel.js';

export const requireUser = async (req, res, next) => {
    try {
        const { token } = req.cookies;
        if (!token) {
            return res.json({ success: false, message: 'Not authorized. Please login.' });
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'amansecretkey');
        const user = await userModel.findById(decoded.id);
        if (!user) {
            return res.json({ success: false, message: 'User not found.' });
        }
        req.user = {
            id: user._id,
            name: user.name,
            email: user.email,
        };
        next();
    } catch (error) {
        return res.json({ success: false, message: error.message });
    }
};
