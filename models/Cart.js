const mongoose = require('mongoose');

const cartSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    items: [{
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
        quantity: { type: Number, required: true, min: 1, max: 50 }
    }],
    // Prevent two checkout requests from processing the same cart simultaneously.
    checkoutLockedAt: { type: Date, default: null },
    checkoutLockToken: { type: String, default: null }
}, { timestamps: true });

module.exports = mongoose.model('Cart', cartSchema);
