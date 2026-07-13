const Order = require('../models/order');
const Cart = require('../models/cart');

const checkUser = (req) => {
    const sessionCookie = req.cookies.userSession;
    if (sessionCookie) {
        try {
            return JSON.parse(sessionCookie);
        } catch (e) {
            return null;
        }
    }
    return null;
};

exports.createOrder = async (req, res, next) => {
    try {
        const { customer, shippingAddress } = req.body;

        if (!customer || !customer.fullName || !customer.email || !customer.phone) {
            return res.status(400).json({ message: 'Customer information is required' });
        }
        if (!shippingAddress || !shippingAddress.street || !shippingAddress.city || !shippingAddress.state || !shippingAddress.zipCode || !shippingAddress.country) {
            return res.status(400).json({ message: 'Shipping address is required' });
        }

        const cart = await Cart.findOne({ visitorId: req.visitorId }).populate('items.product');
        if (!cart) {
            return res.status(400).json({ message: 'Cart is empty' });
        }

        // Clean up and filter out items referring to deleted products
        const originalLength = cart.items.length;
        cart.items = cart.items.filter(item => item.product !== null);
        if (originalLength !== cart.items.length) {
            await cart.save();
        }

        if (cart.items.length === 0) {
            return res.status(400).json({ message: 'Cart is empty' });
        }

        const orderItems = cart.items.map(item => {
            return {
                product: item.product._id,
                name: item.product.name,
                price: item.product.price,
                quantity: item.quantity
            };
        });

        const totalAmount = orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

        const currentUser = checkUser(req);
        const username = currentUser ? currentUser.username : null;

        const order = await Order.create({
            visitorId: req.visitorId,
            username,
            customer,
            shippingAddress,
            items: orderItems,
            totalAmount
        });

        cart.items = [];
        await cart.save();

        res.status(201).json({
            message: 'Thank you! Order has been placed successfully.',
            order
        });
    } catch (error) {
        next(error);
    }
};

exports.getMyOrders = async (req, res, next) => {
    try {
        const currentUser = checkUser(req);
        let query = {};
        if (currentUser) {
            query = { $or: [{ username: currentUser.username }, { visitorId: req.visitorId }] };
        } else {
            query = { visitorId: req.visitorId };
        }

        const orders = await Order.find(query).sort({ createdAt: -1 });
        res.status(200).json(orders);
    } catch (error) {
        next(error);
    }
};
