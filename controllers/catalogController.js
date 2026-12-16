const Product = require('../models/Product');
const Hut = require('../models/Hut');

// GET /api/products
const getProducts = async (req, res) => {
    try {
        const filter = { isAvailable: true };

        if (req.query.category && req.query.category !== 'All') {
            filter.category = req.query.category;
        }

        if (req.query.hut) {
            const hut = await Hut.findOne({ name: req.query.hut });
            if (!hut) return res.json({ products: [] });
            filter.hut = hut._id;
        }

        if (req.query.search) {
            filter.name = { $regex: req.query.search, $options: 'i' };
        }

        const products = await Product.find(filter)
            .populate('hut', 'name')
            .sort({ productId: 1 });

        res.json({
            count: products.length,
            products: products.map(product => ({
                id: product.productId,
                name: product.name,
                cat: product.category,
                price: product.price,
                hut: product.hut.name,
                img: product.image
            }))
        });
    } catch (error) {
        console.error('Get products error:', error);
        res.status(500).json({ message: 'Could not retrieve products' });
    }
};

// GET /api/huts
const getHuts = async (req, res) => {
    try {
        const huts = await Hut.find().sort({ name: 1 });
        res.json({
            count: huts.length,
            huts: huts.map(hut => ({
                id: hut._id,
                name: hut.name,
                img: hut.image,
                hours: hut.hours,
                loc: hut.location,
                cats: hut.categories
            }))
        });
    } catch (error) {
        console.error('Get huts error:', error);
        res.status(500).json({ message: 'Could not retrieve huts' });
    }
};

module.exports = { getProducts, getHuts };
