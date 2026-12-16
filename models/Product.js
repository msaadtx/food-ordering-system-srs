const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    productId: { type: Number, required: true, unique: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    description: { type: String, trim: true, maxlength: 300, default: '' },
    category: {
        type: String,
        required: true,
        enum: ['Daily Meals', 'Fast Food', 'Snacks', 'Drinks']
    },
    price: { type: Number, required: true, min: 1 },
    hut: { type: mongoose.Schema.Types.ObjectId, ref: 'Hut', required: true },
    image: { type: String, required: true, trim: true },
    isAvailable: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
