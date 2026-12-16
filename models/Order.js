const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', default: null },
    productId: { type: Number, required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    image: { type: String, default: '' }
}, { _id: false });

const orderSchema = new mongoose.Schema({
    orderNumber: { type: String, required: true, unique: true },
    // Shared by the separate hut orders created from one student checkout.
    checkoutToken: { type: String, default: undefined },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    hut: { type: mongoose.Schema.Types.ObjectId, ref: 'Hut', required: true, index: true },
    vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    studentName: { type: String, required: true },
    studentId: { type: String, required: true },
    contact: { type: String, required: true },
    department: { type: String, required: true },
    pickupLocation: { type: String, required: true },
    notes: { type: String, maxlength: 500, default: '' },
    items: { type: [orderItemSchema], validate: v => v.length > 0 },
    subtotal: { type: Number, required: true, min: 0 },
    status: {
        type: String,
        enum: ['Pending', 'Accepted', 'Preparing', 'Ready for Pickup', 'Completed', 'Rejected', 'Cancelled'],
        default: 'Pending',
        index: true
    }
}, { timestamps: true });

// A checkout can create one order per hut, but never two for the same student/hut/batch.
orderSchema.index(
    { student: 1, checkoutToken: 1, hut: 1 },
    { unique: true, partialFilterExpression: { checkoutToken: { $type: 'string' } } }
);

module.exports = mongoose.model('Order', orderSchema);
