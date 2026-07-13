const express = require('express');
const router = express.Router();
const { getCart, addToCart, updateCartItem, removeCartItem } = require('../controller/cartController');

router.route('/').get(getCart).post(addToCart);
router.route('/:productId').put(updateCartItem).delete(removeCartItem);

module.exports = router;