
const User = require('../models/User');
const bcrypt = require('bcryptjs');

// REGISTER USER
const registerUser = async (req, res) => {
    try {
        const { name, studentId, email, password } = req.body;

        if (!name || !studentId || !email || !password) {
            return res.status(400).json({
                message: 'Please fill all required fields'
            });
        }

        const normalizedEmail = email.toLowerCase().trim();

        const existingUser = await User.findOne({
            $or: [
                { email: normalizedEmail },
                { studentId: studentId.trim() }
            ]
        });

        if (existingUser) {
            return res.status(409).json({
                message: 'Email or Student ID already registered'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const user = await User.create({
            name: name.trim(),
            studentId: studentId.trim(),
            email: normalizedEmail,
            password: hashedPassword
        });

        res.status(201).json({
            message: 'Registration successful',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                studentId: user.studentId
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Server error during registration'
        });
    }
};


// LOGIN USER
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: 'Email and password are required'
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (!user) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        if (!user.isActive) {
            return res.status(403).json({ message: 'This account has been disabled. Contact the administrator.' });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        req.session.userId = user._id;
        req.session.role = user.role;

        res.json({
            message: 'Login successful',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Server error during login'
        });
    }
};


// GET CURRENT USER
const getCurrentUser = async (req, res) => {
    try {
        if (!req.session.userId) {
            return res.status(401).json({
                message: 'Not logged in'
            });
        }

        const user = await User.findById(req.session.userId)
            .select('-password');

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        res.json({
            message: 'User is logged in',
            user
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Server error'
        });
    }
};


// LOGOUT USER
const logoutUser = (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            console.error(error);
            return res.status(500).json({
                message: 'Could not log out'
            });
        }

        res.clearCookie('connect.sid');

        res.json({
            message: 'Logout successful'
        });
    });
};


module.exports = {
    registerUser,
    loginUser,
    getCurrentUser,
    logoutUser
};
