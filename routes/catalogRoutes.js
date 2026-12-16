const express = require('express');
const router = express.Router();
const { getProducts, getHuts } = require('../controllers/catalogController');

router.get('/products', getProducts);
router.get('/huts', getHuts);

module.exports = router;
