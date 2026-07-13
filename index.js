require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const { v4: uuidv4 } = require('uuid');
const connectDB = require('./db/connect');
const productRouter = require('./routes/productroutes.js');
const cartRouter = require('./routes/cartroutes');
const orderRouter = require('./routes/orderroutes');
const authRouter = require('./routes/authroutes');
const adminRouter = require('./routes/adminroutes');

const app = express();

app.use(cors(
    {
        origin: ['http://127.0.0.1:5500'],
        credentials: false
    }
));
app.use(cookieParser());
app.use(express.json());
app.use(express.static(__dirname));

app.use((req, res, next) => {
    let visitorId = req.cookies.visitorId;
    if (!visitorId) {
        visitorId = uuidv4();
        res.cookie('visitorId', visitorId, {
            maxAge: 365 * 24 * 60 * 60 * 1000,
            httpOnly: true,
            sameSite: 'lax'
        });
    }
    req.visitorId = visitorId;
    next();
});

app.use((req, res, next) => {
    console.log(req.method, req.url);
    next();
});

app.use('/api/products', productRouter);
app.use('/api/cart', cartRouter);
app.use('/api/orders', orderRouter);
app.use('/api/auth', authRouter);
app.use('/api/admin', adminRouter);

app.use((err, req, res, next) => {
    console.error(err.stack);
    const statusCode = err.name === 'ValidationError' ? 400 : 500;
    res.status(statusCode).json({
        message: err.message || 'Internal Server Error'
    });
});

const PORT = process.env.PORT || 3000;

const start = async () => {
    try {
        await connectDB(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ecommerce');
        app.listen(PORT, () => console.log(`Server is running on port ${PORT}...`));
    } catch (error) {
        console.log(error);
    }
};

start();