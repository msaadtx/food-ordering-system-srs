const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    studentId: { type: String, required: true, unique: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    isActive: { type: Boolean, default: true },
    role: {
        type: String,
        enum: ['student', 'vendor', 'admin'],
        default: 'student'
    },
    // A vendor is assigned to exactly one hut. Students have no hut value.
    hut: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Hut',
        unique: true,
        sparse: true,
        required: function () { return this.role === 'vendor'; }
    }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
