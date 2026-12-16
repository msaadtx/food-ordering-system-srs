const Product = require('../models/Product');
const Counter = require('../models/Counter');

const allowedCategories = ['Daily Meals', 'Fast Food', 'Snacks', 'Drinks'];

const getVendorDashboard = async (req, res) => {
    res.json({
        user: {
            id: req.vendorUser._id,
            name: req.vendorUser.name,
            email: req.vendorUser.email,
            role: req.vendorUser.role
        },
        hut: {
            id: req.vendorUser.hut._id,
            name: req.vendorUser.hut.name,
            location: req.vendorUser.hut.location
        }
    });
};

const getVendorProducts = async (req, res) => {
    try {
        const products = await Product.find({ hut: req.vendorUser.hut._id })
            .sort({ createdAt: -1 });
        res.json({ count: products.length, products });
    } catch (error) {
        console.error('Vendor products error:', error);
        res.status(500).json({ message: 'Could not load your products' });
    }
};

const validateProduct = (body) => {
    const { name, category, price, image } = body;
    if (!name || !category || price === undefined || !image) {
        return 'Name, category, price and image are required';
    }
    if (!allowedCategories.includes(category)) {
        return 'Invalid product category';
    }
    if (!Number.isFinite(Number(price)) || Number(price) <= 0) {
        return 'Price must be a number greater than zero';
    }
    if (String(name).trim().length > 80) return 'Product name is too long';
    if (String(image).trim().length > 1000) return 'Image URL is too long';
    return null;
};

const nextProductId = async () => {
    const latest = await Product.findOne().sort({ productId: -1 }).select('productId').lean();
    await Counter.updateOne(
        { _id: 'productId' },
        { $setOnInsert: { seq: latest ? latest.productId : 0 } },
        { upsert: true }
    );
    const counter = await Counter.findOneAndUpdate(
        { _id: 'productId' },
        { $inc: { seq: 1 } },
        { new: true }
    );
    return counter.seq;
};

const createProduct = async (req, res) => {
    try {
        const validationError = validateProduct(req.body);
        if (validationError) return res.status(400).json({ message: validationError });

        const product = await Product.create({
            productId: await nextProductId(),
            name: req.body.name.trim(),
            description: (req.body.description || '').trim(),
            category: req.body.category,
            price: Number(req.body.price),
            image: req.body.image.trim(),
            hut: req.vendorUser.hut._id,
            isAvailable: req.body.isAvailable !== false
        });

        res.status(201).json({ message: 'Product added successfully', product });
    } catch (error) {
        console.error('Create product error:', error);
        res.status(500).json({ message: 'Could not add product' });
    }
};

const updateProduct = async (req, res) => {
    try {
        const validationError = validateProduct(req.body);
        if (validationError) return res.status(400).json({ message: validationError });

        const product = await Product.findOneAndUpdate(
            { _id: req.params.id, hut: req.vendorUser.hut._id },
            {
                $set: {
                    name: req.body.name.trim(),
                    description: (req.body.description || '').trim(),
                    category: req.body.category,
                    price: Number(req.body.price),
                    image: req.body.image.trim()
                }
            },
            { new: true, runValidators: true }
        );

        if (!product) return res.status(404).json({ message: 'Product not found in your hut' });
        res.json({ message: 'Product updated successfully', product });
    } catch (error) {
        console.error('Update product error:', error);
        res.status(500).json({ message: 'Could not update product' });
    }
};

const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findOneAndDelete({
            _id: req.params.id,
            hut: req.vendorUser.hut._id
        });
        if (!product) return res.status(404).json({ message: 'Product not found in your hut' });
        res.json({ message: 'Product deleted successfully' });
    } catch (error) {
        console.error('Delete product error:', error);
        res.status(500).json({ message: 'Could not delete product' });
    }
};

const updateAvailability = async (req, res) => {
    try {
        if (typeof req.body.isAvailable !== 'boolean') {
            return res.status(400).json({ message: 'isAvailable must be true or false' });
        }
        const product = await Product.findOneAndUpdate(
            { _id: req.params.id, hut: req.vendorUser.hut._id },
            { $set: { isAvailable: req.body.isAvailable } },
            { new: true }
        );
        if (!product) return res.status(404).json({ message: 'Product not found in your hut' });
        res.json({ message: 'Availability updated', product });
    } catch (error) {
        console.error('Availability update error:', error);
        res.status(500).json({ message: 'Could not update availability' });
    }
};

module.exports = {
    getVendorDashboard,
    getVendorProducts,
    createProduct,
    updateProduct,
    deleteProduct,
    updateAvailability
};
