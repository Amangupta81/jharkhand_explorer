import jwt from 'jsonwebtoken';

const userAuth = async (req, res, next) => {
    const { token } = req.cookies;

    if (!token) {
        return res.status(401).json({ message: 'Unauthorized' });
    }
    
    try {
        const tokenDecode = jwt.verify(token, process.env.JWT_SECRET);
        
        if (tokenDecode.id) {
            req.body = req.body || {}; 
            req.body.userId = tokenDecode.id;
        } else {
            return res.status(401).json({ message: 'Unauthorized' });
        }
        
        next();
    } catch (error) {
        return res.status(401).json({ message: 'Invalid Token' });
    }
}

export default userAuth;