const User = require('../models/User');

const requireStudent = async (req, res, next) => {
    try {
        if (!req.session.userId) {
            return res.status(401).json({ message: 'Please log in first' });
        }
        const user = await User.findById(req.session.userId).select('-password');
        if (!user) return res.status(401).json({ message: 'User account not found' });
        if (!user.isActive) return res.status(403).json({ message: 'This account is disabled' });
        if (user.role !== 'student') {
            return res.status(403).json({ message: 'Student access only' });
        }
        req.studentUser = user;
        next();
    } catch (error) {
        console.error('Student authentication error:', error);
        res.status(500).json({ message: 'Could not verify student account' });
    }
};

module.exports = { requireStudent };
