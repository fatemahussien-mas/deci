const Product = require('../models/product');

exports.getAllProducts = async (req, res, next) => {
    try {
        const products = await Product.find({});

        if (products.length == 0) {
            res.status(404).json({ message: 'No products found' }
            )
        }

        res.status(200).json(products);
    } catch (error) {
        next(error);
    }
};

exports.getProductWithId = async (req, res, next) => {
    try {
        const id = req.params.id;

        const product = await Product.findById(id);

        if (!product) {
            
            res.status(404).json({ message: 'Product not found' })
            return;
        }

        res.status(200).json(product)
    } catch (error) {
        next(error)
    }
}

exports.createProduct = async (req, res, next) => {
    try {
        const product = await Product.create(req.body);
        res.status(201).json(product);
    } catch (error) {
        next(error);
    }
};

exports.updateProduct = async (req, res, next) => {
    try {
        const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!product) return res.status(404).json({ message: 'Product not found' });
        res.status(200).json(product);
    } catch (error) {
        next(error);
    }
};

exports.deleteProduct = async (req, res, next) => {
    try {
        const product = await Product.findByIdAndDelete(req.params.id);
        if (!product) return res.status(404).json({ message: 'Product not found' });
        res.status(200).json({ message: 'Product deleted successfully' });
    } catch (error) {
        next(error);
    }
};