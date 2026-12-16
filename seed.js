require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Hut = require('./models/Hut');
const Product = require('./models/Product');
const { huts, products } = require('./config/seedData');

const seedDatabase = async () => {
    try {
        await connectDB();

        const hutIds = new Map();

        for (const hutData of huts) {
            const hut = await Hut.findOneAndUpdate(
                { name: hutData.name },
                {
                    $setOnInsert: {
                        name: hutData.name,
                        image: hutData.img,
                        hours: hutData.hours,
                        location: hutData.loc,
                        categories: hutData.cats
                    }
                },
                { new: true, upsert: true, runValidators: true }
            );
            hutIds.set(hut.name, hut._id);
        }

        for (const productData of products) {
            await Product.findOneAndUpdate(
                { productId: productData.productId },
                {
                    $setOnInsert: {
                        productId: productData.productId,
                        name: productData.name,
                        category: productData.category,
                        price: productData.price,
                        hut: hutIds.get(productData.hutName),
                        image: productData.image,
                        isAvailable: true
                    }
                },
                { new: true, upsert: true, runValidators: true }
            );
        }

        console.log(`Seed complete: ${huts.length} huts and ${products.length} default products checked. Existing records were preserved.`);
        await mongoose.connection.close();
        process.exit(0);
    } catch (error) {
        console.error('Database seeding failed:', error);
        await mongoose.connection.close();
        process.exit(1);
    }
};

seedDatabase();
