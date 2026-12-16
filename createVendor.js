require('dotenv').config();
const readline = require('readline/promises');
const { stdin: input, stdout: output } = require('process');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const Hut = require('./models/Hut');
const User = require('./models/User');

async function main() {
    const rl = readline.createInterface({ input, output });
    try {
        await connectDB();
        const huts = await Hut.find().sort({ name: 1 });
        if (!huts.length) throw new Error('No huts found. Run node seed.js first.');

        console.log('\nAvailable huts:');
        huts.forEach((hut, index) => console.log(`${index + 1}. ${hut.name}${hut.vendor ? ' (already assigned)' : ''}`));

        const choice = Number(await rl.question('\nChoose hut number: '));
        if (!Number.isInteger(choice) || choice < 1 || choice > huts.length) {
            throw new Error('Invalid hut selection');
        }
        const hut = huts[choice - 1];
        if (hut.vendor) throw new Error('This hut already has a vendor account assigned.');

        const name = (await rl.question('Vendor name: ')).trim();
        const studentId = (await rl.question('Vendor ID (e.g. VENDOR-001): ')).trim();
        const email = (await rl.question('Vendor email: ')).trim().toLowerCase();
        const password = await rl.question('Vendor password (minimum 8 characters): ');

        if (!name || !studentId || !email || password.length < 8) {
            throw new Error('All fields are required and password must be at least 8 characters.');
        }
        const existing = await User.findOne({ $or: [{ email }, { studentId }] });
        if (existing) throw new Error('That email or Vendor ID is already registered. Use new unique details.');

        const hashedPassword = await bcrypt.hash(password, 12);
        const vendor = await User.create({
            name,
            studentId,
            email,
            password: hashedPassword,
            role: 'vendor',
            hut: hut._id
        });

        try {
            hut.vendor = vendor._id;
            await hut.save();
        } catch (error) {
            await User.findByIdAndDelete(vendor._id);
            throw error;
        }

        console.log(`\nVendor account created for ${hut.name}.`);
        console.log(`Email: ${email}`);
        console.log('The vendor can now log in at http://localhost:3000/login.html');
    } catch (error) {
        console.error('\nCould not create vendor:', error.message);
        process.exitCode = 1;
    } finally {
        rl.close();
        const mongoose = require('mongoose');
        await mongoose.disconnect();
    }
}

main();
