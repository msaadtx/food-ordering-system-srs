require('dotenv').config();
const readline = require('readline/promises');
const { stdin: input, stdout: output } = require('process');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const User = require('./models/User');

async function main() {
  const rl = readline.createInterface({ input, output });
  try {
    await connectDB();
    const name = (await rl.question('Administrator name: ')).trim();
    const studentId = (await rl.question('Admin ID (e.g. ADMIN-001): ')).trim();
    const email = (await rl.question('Admin email: ')).trim().toLowerCase();
    const password = await rl.question('Admin password (minimum 10 characters): ');
    if (!name || !studentId || !email || password.length < 10) throw new Error('All fields are required; password must be at least 10 characters.');
    if (await User.findOne({ $or: [{ email }, { studentId }] })) throw new Error('Email or Admin ID is already registered.');
    const admin = await User.create({ name, studentId, email, password: await bcrypt.hash(password, 12), role: 'admin', isActive: true });
    console.log(`\nAdministrator created: ${admin.email}`);
    console.log('Log in at http://localhost:3000/login.html.');
  } catch (e) { console.error('\nCould not create administrator:', e.message); process.exitCode = 1; }
  finally { rl.close(); await require('mongoose').disconnect(); }
}
main();
