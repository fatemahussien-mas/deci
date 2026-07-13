const mongoose = require('mongoose');

const connectDB = async (url) => {
    try {
        console.log("Connecting to MongoDB ...")
        await mongoose.connect(url);
        console.log('Connected to MongoDB successfully...');
    } catch (error) {
        console.error('MongoDB connection failed:', error.message);
        process.exit(1);
    }
};

module.exports = connectDB;