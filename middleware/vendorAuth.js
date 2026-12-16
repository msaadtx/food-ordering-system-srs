const User = require('../models/User');

// Loads the account from MongoDB instead of trusting role data from the browser.
const requireVendor = async (req, res, next) => {
    try {
        if (!req.session.userId) {
            return res.status(401).json({ message: 'Please log in first' });
        }

        const user = await User.findById(req.session.userId).populate('hut');

        if (!user) {
            return res.status(401).json({ message: 'User account not found' });
        }

        if (!user.isActive) return res.status(403).json({ message: 'This vendor account is disabled' });

        if (user.role !== 'vendor' || !user.hut) {
            return res.status(403).json({ message: 'Vendor access only' });
        }

        req.vendorUser = user;
        next();
    } catch (error) {
        console.error('Vendor authentication error:', error);
        res.status(500).json({ message: 'Could not verify vendor account' });
    }
};

module.exports = { requireVendor };
