const crypto = require('crypto');
const Cart = require('../models/Cart');
const Order = require('../models/Order');

const orderNumber = () => `QAU-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

const placeOrders = async (req, res) => {
    let claimedCart = null;
    let lockToken = null;
    try {
        const { contact, department, pickupLocation, notes = '' } = req.body;
        if (![contact, department, pickupLocation].every(value => typeof value === 'string' && value.trim())) {
            return res.status(400).json({ message: 'Contact, department and pickup location are required' });
        }
        if (String(contact).trim().length > 30 || String(department).trim().length > 100 || String(pickupLocation).trim().length > 150 || String(notes).trim().length > 500) {
            return res.status(400).json({ message: 'One or more checkout fields are too long' });
        }

        // Atomically claim this student's cart. A stale lock can be recovered after 2 minutes.
        // The token survives recovery, allowing us to detect orders created before a server interruption.
        const now = new Date();
        const staleBefore = new Date(now.getTime() - 2 * 60 * 1000);
        const newToken = crypto.randomUUID();
        claimedCart = await Cart.findOneAndUpdate(
            {
                user: req.studentUser._id,
                $or: [
                    { checkoutLockedAt: null },
                    { checkoutLockedAt: { $exists: false } },
                    { checkoutLockedAt: { $lt: staleBefore } }
                ]
            },
            [{
                $set: {
                    checkoutLockedAt: now,
                    checkoutLockToken: { $ifNull: ['$checkoutLockToken', newToken] }
                }
            }],
            { new: true, updatePipeline: true }
        );
        if (!claimedCart) {
            return res.status(409).json({ message: 'Your checkout is already being processed. Please wait and check your orders.' });
        }
        lockToken = claimedCart.checkoutLockToken;

        // If a previous request created the orders but failed before clearing the cart,
        // return those existing orders instead of creating duplicates.
        const previousOrders = await Order.find({ student: req.studentUser._id, checkoutToken: lockToken })
            .populate('hut', 'name');
        if (previousOrders.length) {
            await Cart.findOneAndUpdate(
                { _id: claimedCart._id, checkoutLockToken: lockToken },
                { $set: { items: [] }, $unset: { checkoutLockedAt: 1, checkoutLockToken: 1 } }
            );
            return res.status(200).json({
                message: 'Your order was already placed successfully.',
                count: previousOrders.length,
                orders: previousOrders.map(order => ({
                    id: order._id,
                    orderNumber: order.orderNumber,
                    hut: order.hut?.name || 'Unknown hut',
                    subtotal: order.subtotal,
                    status: order.status
                }))
            });
        }

        const cart = await Cart.findById(claimedCart._id)
            .populate({ path: 'items.product', populate: { path: 'hut', select: 'name vendor' } });
        if (!cart || !cart.items.length) {
            await Cart.findOneAndUpdate(
                { _id: claimedCart._id, checkoutLockToken: lockToken },
                { $unset: { checkoutLockedAt: 1, checkoutLockToken: 1 } }
            );
            return res.status(400).json({ message: 'Your cart is empty' });
        }

        const invalid = cart.items.find(item => !item.product || !item.product.isAvailable || !item.product.hut || !item.product.hut.vendor);
        if (invalid) {
            await Cart.findOneAndUpdate(
                { _id: claimedCart._id, checkoutLockToken: lockToken },
                { $unset: { checkoutLockedAt: 1, checkoutLockToken: 1 } }
            );
            return res.status(409).json({ message: 'A cart item is unavailable or its hut has no assigned vendor. Refresh your cart and try again.' });
        }

        // One order is created per hut so each vendor receives only their own items.
        const groups = new Map();
        for (const line of cart.items) {
            const product = line.product;
            const hutId = product.hut._id.toString();
            if (!groups.has(hutId)) groups.set(hutId, { hut: product.hut, items: [] });
            groups.get(hutId).items.push({
                product: product._id,
                productId: product.productId,
                name: product.name,
                price: product.price,
                quantity: line.quantity,
                image: product.image
            });
        }

        const documents = [...groups.values()].map(group => ({
            orderNumber: orderNumber(),
            checkoutToken: lockToken,
            student: req.studentUser._id,
            hut: group.hut._id,
            vendor: group.hut.vendor,
            studentName: req.studentUser.name,
            studentId: req.studentUser.studentId,
            contact: String(contact).trim(),
            department: String(department).trim(),
            pickupLocation: String(pickupLocation).trim(),
            notes: String(notes).trim(),
            items: group.items,
            subtotal: group.items.reduce((sum, item) => sum + item.price * item.quantity, 0),
            status: 'Pending'
        }));

        const createdOrders = await Order.insertMany(documents, { ordered: true });
        await Cart.findOneAndUpdate(
            { _id: claimedCart._id, checkoutLockToken: lockToken },
            { $set: { items: [] }, $unset: { checkoutLockedAt: 1, checkoutLockToken: 1 } }
        );

        res.status(201).json({
            message: createdOrders.length > 1 ? 'Orders placed. Each hut received a separate order.' : 'Order placed successfully',
            count: createdOrders.length,
            orders: createdOrders.map(order => ({
                id: order._id,
                orderNumber: order.orderNumber,
                hut: groups.get(order.hut.toString()).hut.name,
                subtotal: order.subtotal,
                status: order.status
            }))
        });
    } catch (error) {
        console.error('Place order error:', error);
        // If no order was created, release the lock so the student can retry immediately.
        // If an order exists, keep the token; a retry after the stale-lock window will recover it.
        if (claimedCart && lockToken) {
            try {
                const existing = await Order.exists({ student: req.studentUser._id, checkoutToken: lockToken });
                if (!existing) {
                    await Cart.findOneAndUpdate(
                        { _id: claimedCart._id, checkoutLockToken: lockToken },
                        { $unset: { checkoutLockedAt: 1, checkoutLockToken: 1 } }
                    );
                }
            } catch (unlockError) {
                console.error('Could not release checkout lock:', unlockError);
            }
        }
        res.status(500).json({ message: 'Could not place your order. Please check your orders before retrying.' });
    }
};

const getStudentOrders = async (req, res) => {
    try {
        const orders = await Order.find({ student: req.studentUser._id })
            .populate('hut', 'name location')
            .sort({ createdAt: -1 });
        res.json({ count: orders.length, orders });
    } catch (error) {
        console.error('Get student orders error:', error);
        res.status(500).json({ message: 'Could not load your orders' });
    }
};

const cancelStudentOrder = async (req, res) => {
    try {
        const order = await Order.findOneAndUpdate(
            { _id: req.params.id, student: req.studentUser._id, status: 'Pending' },
            { $set: { status: 'Cancelled' } },
            { new: true }
        );
        if (!order) return res.status(404).json({ message: 'Pending order not found. Only pending orders can be cancelled.' });
        res.json({ message: 'Order cancelled', order });
    } catch (error) {
        console.error('Cancel order error:', error);
        res.status(500).json({ message: 'Could not cancel order' });
    }
};

const getVendorOrders = async (req, res) => {
    try {
        const orders = await Order.find({ hut: req.vendorUser.hut._id, vendor: req.vendorUser._id })
            .sort({ createdAt: -1 });
        res.json({ count: orders.length, orders });
    } catch (error) {
        console.error('Get vendor orders error:', error);
        res.status(500).json({ message: 'Could not load vendor orders' });
    }
};

const updateVendorOrderStatus = async (req, res) => {
    try {
        const allowedNext = {
            'Pending': ['Accepted', 'Rejected'],
            'Accepted': ['Preparing'],
            'Preparing': ['Ready for Pickup'],
            'Ready for Pickup': ['Completed']
        };
        const { status } = req.body;
        const order = await Order.findOne({
            _id: req.params.id,
            hut: req.vendorUser.hut._id,
            vendor: req.vendorUser._id
        });
        if (!order) return res.status(404).json({ message: 'Order not found for your hut' });
        if (!allowedNext[order.status]?.includes(status)) {
            return res.status(400).json({ message: `Cannot change order from ${order.status} to ${status}` });
        }
        order.status = status;
        await order.save();
        res.json({ message: `Order ${status.toLowerCase()}`, order });
    } catch (error) {
        console.error('Update vendor order status error:', error);
        res.status(500).json({ message: 'Could not update order status' });
    }
};

module.exports = { placeOrders, getStudentOrders, cancelStudentOrder, getVendorOrders, updateVendorOrderStatus };
