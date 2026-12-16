const Cart = require('../models/Cart');
const Product = require('../models/Product');

const presentCart = async (userId) => {
    let cart = await Cart.findOne({ user: userId });
    if (!cart) cart = await Cart.create({ user: userId, items: [] });
    await cart.populate({ path: 'items.product', populate: { path: 'hut', select: 'name' } });

    const validItems = cart.items.filter(item => item.product);
    if (validItems.length !== cart.items.length) {
        cart.items = validItems;
        await cart.save();
    }

    const items = cart.items.map(item => ({
        productId: item.product.productId,
        name: item.product.name,
        price: item.product.price,
        hut: item.product.hut?.name || 'Unknown hut',
        image: item.product.image,
        quantity: item.quantity,
        isAvailable: item.product.isAvailable
    }));
    return { items, count: items.reduce((sum, item) => sum + item.quantity, 0) };
};

const getCart = async (req, res) => {
    try {
        res.json(await presentCart(req.studentUser._id));
    } catch (error) {
        console.error('Get cart error:', error);
        res.status(500).json({ message: 'Could not load your cart' });
    }
};

const addCartItem = async (req, res) => {
    try {
        const productId = Number(req.body.productId);
        const quantity = req.body.quantity === undefined ? 1 : Number(req.body.quantity);
        if (!Number.isInteger(productId) || productId <= 0 || !Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
            return res.status(400).json({ message: 'A valid product and quantity (1–50) are required' });
        }
        const product = await Product.findOne({ productId, isAvailable: true });
        if (!product) return res.status(404).json({ message: 'This product is unavailable or no longer exists' });

        let cart = await Cart.findOne({ user: req.studentUser._id });
        if (!cart) cart = new Cart({ user: req.studentUser._id, items: [] });
        const line = cart.items.find(item => item.product.toString() === product._id.toString());
        if (line) {
            if (line.quantity + quantity > 50) return res.status(400).json({ message: 'Maximum quantity per product is 50' });
            line.quantity += quantity;
        } else {
            cart.items.push({ product: product._id, quantity });
        }
        await cart.save();
        res.status(200).json({ message: `${product.name} added to cart`, ...(await presentCart(req.studentUser._id)) });
    } catch (error) {
        console.error('Add cart item error:', error);
        res.status(500).json({ message: 'Could not add item to cart' });
    }
};

const updateCartItem = async (req, res) => {
    try {
        const productId = Number(req.params.productId);
        const quantity = Number(req.body.quantity);
        if (!Number.isInteger(productId) || !Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
            return res.status(400).json({ message: 'Quantity must be between 1 and 50' });
        }
        const product = await Product.findOne({ productId });
        if (!product) return res.status(404).json({ message: 'Product not found' });
        const cart = await Cart.findOne({ user: req.studentUser._id });
        const line = cart?.items.find(item => item.product.toString() === product._id.toString());
        if (!line) return res.status(404).json({ message: 'Item is not in your cart' });
        if (!product.isAvailable) return res.status(400).json({ message: 'This product is currently unavailable' });
        line.quantity = quantity;
        await cart.save();
        res.json({ message: 'Cart updated', ...(await presentCart(req.studentUser._id)) });
    } catch (error) {
        console.error('Update cart error:', error);
        res.status(500).json({ message: 'Could not update cart' });
    }
};

const removeCartItem = async (req, res) => {
    try {
        const productId = Number(req.params.productId);
        const product = await Product.findOne({ productId });
        const cart = await Cart.findOne({ user: req.studentUser._id });
        if (cart && product) {
            cart.items = cart.items.filter(item => item.product.toString() !== product._id.toString());
            await cart.save();
        }
        res.json({ message: 'Item removed', ...(await presentCart(req.studentUser._id)) });
    } catch (error) {
        console.error('Remove cart item error:', error);
        res.status(500).json({ message: 'Could not remove item' });
    }
};

const clearCart = async (req, res) => {
    try {
        await Cart.findOneAndUpdate({ user: req.studentUser._id }, { $set: { items: [] } }, { upsert: true });
        res.json({ message: 'Cart cleared', items: [], count: 0 });
    } catch (error) {
        console.error('Clear cart error:', error);
        res.status(500).json({ message: 'Could not clear cart' });
    }
};

module.exports = { getCart, addCartItem, updateCartItem, removeCartItem, clearCart };
