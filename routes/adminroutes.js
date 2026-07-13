const express = require('express');
const router = express.Router();
const { getStats, getAllOrders, updateOrderStatus, addProduct, updateProduct, deleteProduct } = require('../controller/adminController');

router.get('/stats', getStats);
router.get('/orders', getAllOrders);
router.put('/orders/:id/status', updateOrderStatus);
router.post('/products', addProduct);
router.put('/products/:id', updateProduct);
router.delete('/products/:id', deleteProduct);

module.exports = router;
