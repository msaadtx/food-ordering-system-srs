const express = require('express');
const router = express.Router();
const { requireVendor } = require('../middleware/vendorAuth');
const { getVendorOrders, updateVendorOrderStatus } = require('../controllers/orderController');
const {
    getVendorDashboard,
    getVendorProducts,
    createProduct,
    updateProduct,
    deleteProduct,
    updateAvailability
} = require('../controllers/vendorController');

router.use(requireVendor);
router.get('/me', getVendorDashboard);
router.get('/orders', getVendorOrders);
router.patch('/orders/:id/status', updateVendorOrderStatus);
router.get('/products', getVendorProducts);
router.post('/products', createProduct);
router.put('/products/:id', updateProduct);
router.patch('/products/:id/availability', updateAvailability);
router.delete('/products/:id', deleteProduct);

module.exports = router;
