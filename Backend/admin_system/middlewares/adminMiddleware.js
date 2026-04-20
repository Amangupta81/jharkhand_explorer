import jwt from 'jsonwebtoken';
import adminModel from '../models/adminModel.js';

export const requireAdminDomain = (roles = []) => {
    return async (req, res, next) => {
        try {
            const { adminToken } = req.cookies;

            if (!adminToken) {
                return res.json({ success: false, message: 'Not Authorized. Login as Admin.' });
            }

            const tokenDecode = jwt.verify(adminToken, process.env.JWT_SECRET || 'secret123');
            
            const admin = await adminModel.findById(tokenDecode.id);
            if (!admin) {
                return res.json({ success: false, message: 'Admin not found' });
            }

            // Superadmins can do anything? Usually yes, but for now strict roles
            if (roles.length > 0 && !roles.includes(admin.role)) {
                return res.json({ success: false, message: 'Forbidden: You do not have permissions for this domain.' });
            }

            req.admin = {
                id: admin._id,
                role: admin.role,
                name: admin.name,
                email: admin.email
            };
            
            next();

        } catch (error) {
            return res.json({ success: false, message: error.message });
        }
    }
}
