const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: { type: String, required: [true, 'Product name is required'], trim: true },
    price: { type: Number, required: [true, 'Product price is required'], min: 0 },
    description: { type: String, required: [false, 'Description is required'] },
    category: { type: String, required: [false, 'Category is required'] },
    image: { type: String, required: [false, 'Image URL is required'] }
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);