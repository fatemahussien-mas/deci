const express = require('express');
const router = express.Router();
const { getAllProducts, createProduct, updateProduct, deleteProduct, getProductWithId } = require('../controller/productController');

router.route('/').get(getAllProducts).post(createProduct);
router.route('/:id').get(getProductWithId).put(updateProduct).delete(deleteProduct);

module.exports = router;