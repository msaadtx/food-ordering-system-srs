const mongoose = require('mongoose');

const hutSchema = new mongoose.Schema({
    name: { type: String, required: true, unique: true, trim: true },
    image: { type: String, required: true, trim: true },
    hours: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    categories: [{ type: String, trim: true }],
    // Each hut can have only one vendor account.
    vendor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        unique: true,
        sparse: true
    }
}, { timestamps: true });

module.exports = mongoose.model('Hut', hutSchema);
