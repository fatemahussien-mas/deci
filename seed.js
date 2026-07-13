require('dotenv').config();
const connectDB = require('./db/connect');
const Product = require('./models/product');

const products = [
    { name: "Wireless Headphones", price: 99, description: "Noise-cancelling over-ear headphones.", category: "Electronics", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500" },
    { name: "Running Shoes", price: 75, description: "Lightweight and breathable sneakers.", category: "Apparel", image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500" },
    { name: "Smart Watch", price: 199, description: "Track your fitness and notifications daily.", category: "Electronics", image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500" },
    { name: "Leather Wallet", price: 45, description: "Genuine minimalist slim leather wallet.", category: "Accessories", image: "https://images.unsplash.com/photo-1627123424574-724758594e93?w=500" },
    { name: "Stainless Water Bottle", price: 25, description: "Insulated eco-friendly water flask.", category: "Fitness", image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500" },
    { name: "Mechanical Keyboard", price: 129, description: "Tactile mechanical keyboard with RGB backlighting.", category: "Electronics", image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500" },
    { name: "Ergonomic Mouse", price: 89, description: "Wireless ergonomic mouse with adjustable DPI.", category: "Electronics", image: "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=500" },
    { name: "Travel Backpack", price: 59, description: "Water-resistant travel backpack with laptop compartment.", category: "Accessories", image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500" },
    { name: "Portable Charger", price: 40, description: "High-capacity power bank for mobile devices.", category: "Electronics", image: "https://images.unsplash.com/photo-1585776245991-cf89dd7fc73a?w=500" }
];

const seed = async () => {
    try {
        await connectDB(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ecommerce');
        await Product.deleteMany();
        await Product.insertMany(products);
        console.log("Database seeded successfully!");
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

seed();