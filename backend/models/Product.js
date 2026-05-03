import mongoose from 'mongoose';

const productSchema = mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    description_fr: {
        type: String,
    },
    description_ar: {
        type: String,
    },
    sku: {
        type: String,
        required: true,
        unique: true,
        index: true
    },
    category: {
        type: String,
    },
    brand: {
        type: String,
    },
    purchasePrice: {
        type: Number,
        default: 0
    },
    sellingPrice: {
        type: Number,
        required: true,
        default: 0
    },
    currentStock: {
        type: Number,
        required: true,
        default: 0
    },
    minStockAlert: {
        type: Number,
        required: true,
        default: 5
    },
    imagePath: {
        type: String,
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

const Product = mongoose.model('Product', productSchema);
export default Product;
