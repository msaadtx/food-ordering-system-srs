const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Hut = require('../models/Hut');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Counter = require('../models/Counter');

const categories = ['Daily Meals', 'Fast Food', 'Snacks', 'Drinks'];
const orderStatuses = ['Pending', 'Accepted', 'Preparing', 'Ready for Pickup', 'Completed', 'Rejected', 'Cancelled'];
const fail = (res, status, message) => res.status(status).json({ message });
const validText = (v, max) => typeof v === 'string' && v.trim().length > 0 && v.trim().length <= max;

const getOverview = async (req, res) => {
  try {
    const [students, vendors, activeVendors, huts, products, orders, pendingOrders, revenue] = await Promise.all([
      User.countDocuments({ role: 'student' }), User.countDocuments({ role: 'vendor' }),
      User.countDocuments({ role: 'vendor', isActive: true }), Hut.countDocuments(),
      Product.countDocuments(), Order.countDocuments(), Order.countDocuments({ status: 'Pending' }),
      Order.aggregate([{ $match: { status: { $nin: ['Rejected', 'Cancelled'] } } }, { $group: { _id: null, total: { $sum: '$subtotal' } } }])
    ]);
    res.json({ stats: { students, vendors, activeVendors, huts, products, orders, pendingOrders, orderValue: revenue[0]?.total || 0 } });
  } catch (e) { console.error(e); fail(res, 500, 'Could not load dashboard statistics'); }
};

const listHuts = async (req, res) => {
  try {
    const huts = await Hut.find().populate('vendor', 'name email studentId isActive').sort({ name: 1 });
    res.json({ huts });
  } catch (e) { console.error(e); fail(res, 500, 'Could not load huts'); }
};
const createHut = async (req, res) => {
  try {
    const { name, image, hours, location, categories: cats = [] } = req.body;
    if (!validText(name, 80) || !validText(image, 1000) || !validText(hours, 100) || !validText(location, 150)) return fail(res, 400, 'Name, image URL, hours and location are required');
    const hut = await Hut.create({ name: name.trim(), image: image.trim(), hours: hours.trim(), location: location.trim(), categories: Array.isArray(cats) ? cats : [] });
    res.status(201).json({ message: 'Hut created', hut });
  } catch (e) { if (e.code === 11000) return fail(res, 409, 'A hut with that name already exists'); console.error(e); fail(res, 500, 'Could not create hut'); }
};
const updateHut = async (req, res) => {
  try {
    const { name, image, hours, location, categories: cats = [] } = req.body;
    if (!validText(name, 80) || !validText(image, 1000) || !validText(hours, 100) || !validText(location, 150)) return fail(res, 400, 'Name, image URL, hours and location are required');
    const hut = await Hut.findByIdAndUpdate(req.params.id, { $set: { name: name.trim(), image: image.trim(), hours: hours.trim(), location: location.trim(), categories: Array.isArray(cats) ? cats : [] } }, { new: true, runValidators: true }).populate('vendor', 'name email isActive');
    if (!hut) return fail(res, 404, 'Hut not found');
    res.json({ message: 'Hut updated', hut });
  } catch (e) { if (e.code === 11000) return fail(res, 409, 'A hut with that name already exists'); console.error(e); fail(res, 500, 'Could not update hut'); }
};
const deleteHut = async (req, res) => {
  try {
    const hut = await Hut.findById(req.params.id);
    if (!hut) return fail(res, 404, 'Hut not found');
    const [productCount, orderCount] = await Promise.all([Product.countDocuments({ hut: hut._id }), Order.countDocuments({ hut: hut._id })]);
    if (hut.vendor || productCount || orderCount) return fail(res, 409, 'Cannot delete this hut while it has an assigned vendor, products or order history. Remove/reassign those records first.');
    await hut.deleteOne();
    res.json({ message: 'Hut deleted' });
  } catch (e) { console.error(e); fail(res, 500, 'Could not delete hut'); }
};

const listVendors = async (req, res) => {
  try {
    const vendors = await User.find({ role: 'vendor' }).select('-password').populate('hut', 'name').sort({ createdAt: -1 });
    const huts = await Hut.find().select('name vendor').sort({ name: 1 });
    res.json({ vendors, huts });
  } catch (e) { console.error(e); fail(res, 500, 'Could not load vendors'); }
};
const createVendor = async (req, res) => {
  try {
    const { name, studentId, email, password, hutId } = req.body;
    if (!validText(name, 100) || !validText(studentId, 50) || !validText(email, 150) || typeof password !== 'string' || password.length < 8 || !hutId) return fail(res, 400, 'Enter name, vendor ID, email, hut and a password of at least 8 characters');
    const hut = await Hut.findById(hutId);
    if (!hut) return fail(res, 404, 'Selected hut not found');
    if (hut.vendor) return fail(res, 409, 'This hut already has a vendor. Edit or transfer its current account instead.');
    const normalizedEmail = email.trim().toLowerCase();
    if (await User.findOne({ $or: [{ email: normalizedEmail }, { studentId: studentId.trim() }] })) return fail(res, 409, 'Email or Vendor ID is already registered');
    const vendor = await User.create({ name: name.trim(), studentId: studentId.trim(), email: normalizedEmail, password: await bcrypt.hash(password, 12), role: 'vendor', hut: hut._id, isActive: true });
    hut.vendor = vendor._id; await hut.save();
    res.status(201).json({ message: 'Vendor account created', vendor: { _id: vendor._id, name: vendor.name, email: vendor.email, studentId: vendor.studentId, isActive: vendor.isActive, hut: { _id: hut._id, name: hut.name } } });
  } catch (e) { if (e.code === 11000) return fail(res, 409, 'Email, Vendor ID or hut is already assigned'); console.error(e); fail(res, 500, 'Could not create vendor'); }
};
const updateVendor = async (req, res) => {
  try {
    const { name, studentId, email, password, hutId } = req.body;
    const vendor = await User.findOne({ _id: req.params.id, role: 'vendor' });
    if (!vendor) return fail(res, 404, 'Vendor not found');
    if (!validText(name, 100) || !validText(studentId, 50) || !validText(email, 150)) return fail(res, 400, 'Name, Vendor ID and email are required');
    const normalizedEmail = email.trim().toLowerCase();
    const duplicate = await User.findOne({ _id: { $ne: vendor._id }, $or: [{ email: normalizedEmail }, { studentId: studentId.trim() }] });
    if (duplicate) return fail(res, 409, 'Email or Vendor ID is already used by another account');
    if (password && (typeof password !== 'string' || password.length < 8)) return fail(res, 400, 'New password must be at least 8 characters');
    let newHut = vendor.hut ? await Hut.findById(vendor.hut) : null;
    if (hutId && String(vendor.hut) !== String(hutId)) {
      newHut = await Hut.findById(hutId);
      if (!newHut) return fail(res, 404, 'Selected hut not found');
      if (newHut.vendor && String(newHut.vendor) !== String(vendor._id)) return fail(res, 409, 'Selected hut already has a vendor');
      const oldHut = vendor.hut ? await Hut.findById(vendor.hut) : null;
      if (oldHut) { oldHut.vendor = undefined; await oldHut.save(); }
      newHut.vendor = vendor._id; await newHut.save();
      vendor.hut = newHut._id;
    }
    vendor.name = name.trim(); vendor.studentId = studentId.trim(); vendor.email = normalizedEmail;
    if (password) vendor.password = await bcrypt.hash(password, 12);
    await vendor.save();
    await vendor.populate('hut', 'name');
    res.json({ message: 'Vendor updated', vendor: { _id: vendor._id, name: vendor.name, email: vendor.email, studentId: vendor.studentId, isActive: vendor.isActive, hut: vendor.hut } });
  } catch (e) { if (e.code === 11000) return fail(res, 409, 'Email, Vendor ID or hut is already assigned'); console.error(e); fail(res, 500, 'Could not update vendor'); }
};
const setVendorActive = async (req, res) => {
  try {
    if (typeof req.body.isActive !== 'boolean') return fail(res, 400, 'isActive must be true or false');
    const vendor = await User.findOneAndUpdate({ _id: req.params.id, role: 'vendor' }, { $set: { isActive: req.body.isActive } }, { new: true }).select('-password');
    if (!vendor) return fail(res, 404, 'Vendor not found');
    res.json({ message: `Vendor ${vendor.isActive ? 'enabled' : 'disabled'}`, vendor });
  } catch (e) { console.error(e); fail(res, 500, 'Could not change vendor account status'); }
};
const deleteVendor = async (req, res) => {
  try {
    const vendor = await User.findOne({ _id: req.params.id, role: 'vendor' });
    if (!vendor) return fail(res, 404, 'Vendor not found');
    const hut = vendor.hut ? await Hut.findById(vendor.hut) : null;
    if (hut) { hut.vendor = undefined; await hut.save(); }
    // Keep historical orders; deleting a vendor account does not delete order records.
    await vendor.deleteOne();
    res.json({ message: 'Vendor account deleted. Historical orders were retained.' });
  } catch (e) { console.error(e); fail(res, 500, 'Could not delete vendor'); }
};

const nextProductId = async () => {
  const latest = await Product.findOne().sort({ productId: -1 }).select('productId').lean();
  await Counter.updateOne({ _id: 'productId' }, { $setOnInsert: { seq: latest ? latest.productId : 0 } }, { upsert: true });
  const counter = await Counter.findOneAndUpdate({ _id: 'productId' }, { $inc: { seq: 1 } }, { new: true });
  return counter.seq;
};
const validateProduct = (b) => {
  if (!validText(b.name, 80) || !validText(b.image, 1000) || !categories.includes(b.category) || !Number.isFinite(Number(b.price)) || Number(b.price) <= 0) return 'Enter a valid name, image URL, category and positive price';
  return null;
};
const listProducts = async (req, res) => {
  try { const products = await Product.find().populate('hut', 'name').sort({ createdAt: -1 }); res.json({ products, huts: await Hut.find().select('name').sort({ name: 1 }) }); }
  catch (e) { console.error(e); fail(res, 500, 'Could not load products'); }
};
const createProduct = async (req, res) => {
  try {
    const error = validateProduct(req.body); if (error) return fail(res, 400, error);
    const hut = await Hut.findById(req.body.hutId); if (!hut) return fail(res, 404, 'Hut not found');
    const product = await Product.create({ productId: await nextProductId(), name: req.body.name.trim(), description: (req.body.description || '').trim(), category: req.body.category, price: Number(req.body.price), image: req.body.image.trim(), hut: hut._id, isAvailable: req.body.isAvailable !== false });
    await product.populate('hut', 'name'); res.status(201).json({ message: 'Product created', product });
  } catch (e) { console.error(e); fail(res, 500, 'Could not create product'); }
};
const updateProduct = async (req, res) => {
  try {
    const error = validateProduct(req.body); if (error) return fail(res, 400, error);
    const hut = await Hut.findById(req.body.hutId); if (!hut) return fail(res, 404, 'Hut not found');
    const product = await Product.findByIdAndUpdate(req.params.id, { $set: { name: req.body.name.trim(), description: (req.body.description || '').trim(), category: req.body.category, price: Number(req.body.price), image: req.body.image.trim(), hut: hut._id } }, { new: true, runValidators: true }).populate('hut', 'name');
    if (!product) return fail(res, 404, 'Product not found'); res.json({ message: 'Product updated', product });
  } catch (e) { console.error(e); fail(res, 500, 'Could not update product'); }
};
const setProductAvailability = async (req, res) => {
  try { if (typeof req.body.isAvailable !== 'boolean') return fail(res, 400, 'isAvailable must be true or false'); const p = await Product.findByIdAndUpdate(req.params.id, { $set: { isAvailable: req.body.isAvailable } }, { new: true }); if (!p) return fail(res, 404, 'Product not found'); res.json({ message: 'Product availability updated', product: p }); }
  catch (e) { console.error(e); fail(res, 500, 'Could not update availability'); }
};
const deleteProduct = async (req, res) => {
  try { const p = await Product.findByIdAndDelete(req.params.id); if (!p) return fail(res, 404, 'Product not found'); res.json({ message: 'Product deleted' }); }
  catch (e) { console.error(e); fail(res, 500, 'Could not delete product'); }
};
const listOrders = async (req, res) => {
  try { const orders = await Order.find().populate('hut', 'name').sort({ createdAt: -1 }).limit(500); res.json({ orders }); }
  catch (e) { console.error(e); fail(res, 500, 'Could not load orders'); }
};
const updateOrder = async (req, res) => {
  try {
    const { status } = req.body; if (!orderStatuses.includes(status)) return fail(res, 400, 'Invalid order status');
    const order = await Order.findByIdAndUpdate(req.params.id, { $set: { status } }, { new: true, runValidators: true }).populate('hut', 'name');
    if (!order) return fail(res, 404, 'Order not found'); res.json({ message: 'Order status updated by administrator', order });
  } catch (e) { console.error(e); fail(res, 500, 'Could not update order'); }
};
module.exports = { getOverview, listHuts, createHut, updateHut, deleteHut, listVendors, createVendor, updateVendor, setVendorActive, deleteVendor, listProducts, createProduct, updateProduct, setProductAvailability, deleteProduct, listOrders, updateOrder };
