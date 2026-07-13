const Order = require('../models/order');
const Product = require('../models/product');

const checkAdmin = (req) => {
    const sessionCookie = req.cookies.userSession;
    if (sessionCookie) {
        try {
            const user = JSON.parse(sessionCookie);
            return user.role === 'admin';
        } catch (e) {
            return false;
        }
    }
    return false;
};

exports.getStats = async (req, res, next) => {
    try {
        if (!checkAdmin(req)) {
            return res.status(403).json({ message: 'Unauthorized. Admin access only.' });
        }

        const orders = await Order.find();
        
        let totalRevenue = 0;
        let totalOrders = orders.length;
        let pendingOrders = 0;
        let confirmedOrders = 0;
        let shippedOrders = 0;
        let deliveredOrders = 0;

        orders.forEach(order => {
            if (order.status === 'Delivered') {
                deliveredOrders++;
            } else if (order.status === 'Shipped') {
                shippedOrders++;
            } else if (order.status === 'Confirmed') {
                confirmedOrders++;
            } else {
                pendingOrders++;
            }
            totalRevenue += order.totalAmount || 0;
        });

        res.status(200).json({
            totalRevenue,
            totalOrders,
            pendingOrders,
            confirmedOrders,
            shippedOrders,
            deliveredOrders
        });
    } catch (error) {
        next(error);
    }
};

exports.getAllOrders = async (req, res, next) => {
    try {
        if (!checkAdmin(req)) {
            return res.status(403).json({ message: 'Unauthorized. Admin access only.' });
        }

        const orders = await Order.find().sort({ createdAt: -1 });
        res.status(200).json(orders);
    } catch (error) {
        next(error);
    }
};

exports.updateOrderStatus = async (req, res, next) => {
    try {
        if (!checkAdmin(req)) {
            return res.status(403).json({ message: 'Unauthorized. Admin access only.' });
        }

        const { id } = req.params;
        const { status } = req.body;

        if (!['Pending', 'Confirmed', 'Shipped', 'Delivered'].includes(status)) {
            return res.status(400).json({ message: 'Invalid order status' });
        }

        const order = await Order.findByIdAndUpdate(id, { status }, { new: true });
        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        res.status(200).json(order);
    } catch (error) {
        next(error);
    }
};

exports.addProduct = async (req, res, next) => {
    try {
        if (!checkAdmin(req)) {
            return res.status(403).json({ message: 'Unauthorized. Admin access only.' });
        }

        const { name, price, description, image, category } = req.body;

        if (!name || price === undefined) {
            return res.status(400).json({ message: 'Product name and price are required.' });
        }

        const product = await Product.create({
            name,
            price: Number(price),
            description: description || '',
            image: image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500',
            category: category || 'General'
        });

        res.status(201).json({
            message: 'Product added successfully',
            product
        });
    } catch (error) {
        next(error);
    }
};

exports.updateProduct = async (req, res, next) => {
    try {
        if (!checkAdmin(req)) {
            return res.status(403).json({ message: 'Unauthorized. Admin access only.' });
        }

        const { id } = req.params;
        const { name, price, description, image, category } = req.body;

        const product = await Product.findByIdAndUpdate(
            id,
            { name, price: Number(price), description, image, category },
            { new: true, runValidators: true }
        );

        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        res.status(200).json({
            message: 'Product updated successfully',
            product
        });
    } catch (error) {
        next(error);
    }
};

exports.deleteProduct = async (req, res, next) => {
    try {
        if (!checkAdmin(req)) {
            return res.status(403).json({ message: 'Unauthorized. Admin access only.' });
        }

        const { id } = req.params;
        const product = await Product.findByIdAndDelete(id);
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        res.status(200).json({
            message: 'Product deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};
