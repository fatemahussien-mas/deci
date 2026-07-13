const Cart = require('../models/cart');

const getOrCreateCart = async (visitorId) => {
    let cart = await Cart.findOne({ visitorId });
    if (!cart) {
        cart = await Cart.create({ visitorId, items: [] });
    }
    return cart;
};

exports.getCart = async (req, res, next) => {
    try {
        console.log(req.visitorId)
        const cart = await getOrCreateCart(req.visitorId);
        await cart.populate('items.product');
        
        // Clean up cart items that refer to deleted products
        const originalLength = cart.items.length;
        cart.items = cart.items.filter(item => item.product !== null);
        if (cart.items.length !== originalLength) {
            await cart.save();
        }

        res.status(200).json(cart);
    } catch (error) {
        next(error);
    }
};

exports.addToCart = async (req, res, next) => {
    try {
        const { productId, quantity } = req.body;
        const qty = Number(quantity) || 1;
        const cart = await getOrCreateCart(req.visitorId);
        const itemIndex = cart.items.findIndex(item => item.product.toString() === productId);

        if (itemIndex > -1) {
            cart.items[itemIndex].quantity += qty;
        } else {
            cart.items.push({ product: productId, quantity: qty });
        }

        await cart.save();
        await cart.populate('items.product');
        res.status(200).json(cart);
    } catch (error) {
        next(error);
    }
};

exports.updateCartItem = async (req, res, next) => {
    try {
        const { productId } = req.params;
        const { quantity } = req.body;
        const qty = Number(quantity);
        if (isNaN(qty) || qty < 1) {
            return res.status(400).json({ message: 'Quantity must be at least 1' });
        }

        const cart = await getOrCreateCart(req.visitorId);
        const itemIndex = cart.items.findIndex(item => item.product.toString() === productId);

        if (itemIndex > -1) {
            cart.items[itemIndex].quantity = qty;
            await cart.save();
        } else {
            return res.status(404).json({ message: 'Product not found in cart' });
        }

        await cart.populate('items.product');
        res.status(200).json(cart);
    } catch (error) {
        next(error);
    }
};

exports.removeCartItem = async (req, res, next) => {
    try {
        const { productId } = req.params;
        const cart = await getOrCreateCart(req.visitorId);
        cart.items = cart.items.filter(item => item.product.toString() !== productId);
        await cart.save();
        await cart.populate('items.product');
        res.status(200).json(cart);
    } catch (error) {
        next(error);
    }
};