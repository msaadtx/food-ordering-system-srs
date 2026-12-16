
    const express = require('express');
    const path = require('path');
    const session = require('express-session');
    const { MongoStore } = require('connect-mongo');
    require('dotenv').config();

    const connectDB = require('./config/db');
    const authRoutes = require('./routes/authRoutes');
const catalogRoutes = require('./routes/catalogRoutes');
const vendorRoutes = require('./routes/vendorRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orderRoutes');
const adminRoutes = require('./routes/adminRoutes');

    const app = express();

    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));
    

    app.use(session({
        secret: process.env.SESSION_SECRET,
        resave: false,
        saveUninitialized: false,
        store: MongoStore.create({
            mongoUrl: process.env.MONGO_URI
        }),
        cookie: {
            httpOnly: true,
            maxAge: 1000 * 60 * 60 * 24 // 1 day
        }
    }));

    // Authentication routes
    app.use('/api/auth', authRoutes);
app.use('/api', catalogRoutes);
app.use('/api/vendor', vendorRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);

    app.use(express.static(path.join(__dirname, 'public')));

    app.get('/api/test', (req, res) => {
        res.json({
            message: 'QAU Food Hub backend is running!'
        });
    });

    const PORT = process.env.PORT || 3000;

    const startServer = async () => {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });
    };

    startServer();
