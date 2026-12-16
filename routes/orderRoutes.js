const express = require('express');
const router = express.Router();
const { requireStudent } = require('../middleware/studentAuth');
const { placeOrders, getStudentOrders, cancelStudentOrder } = require('../controllers/orderController');

router.use(requireStudent);
router.get('/', getStudentOrders);
router.post('/', placeOrders);
router.patch('/:id/cancel', cancelStudentOrder);

module.exports = router;
