const express = require('express');
const router = express.Router();
const { createOrder, getMyOrders } = require('../controller/orderController');

router.route('/')
    .post(createOrder);

router.route('/my-orders')
    .get(getMyOrders);

module.exports = router;
