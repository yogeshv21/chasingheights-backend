import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const authMiddleware = async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies && req.cookies.token) {
        token = req.cookies.token;
    }
    
    if (!token) {
        return res.status(401).json({ success: false, message: 'Not authorized to access this route' });
    }
    
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Fetch the entire user from the database (excluding the password)
        // This makes req.user.role, req.user.name, etc. available in all protected routes!
        req.user = await User.findById(decoded.id).select('-password');
        
        next();
    } catch (err) {
        res.status(401).json({ success: false, message: 'Invalid or expired token' });
    }
}

export default authMiddleware;

// Middleware to protect routes that only Admins should access
export const adminMiddleware = (req, res, next) => {
    // req.user is guaranteed to exist because this runs AFTER authMiddleware
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({ 
            success: false, 
            message: 'Access denied. You must be an admin to perform this action.' 
        });
    }
};