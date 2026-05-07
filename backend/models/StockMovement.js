import mongoose from 'mongoose';

const stockMovementSchema = mongoose.Schema({
    type: {
        type: String,
        enum: ['IN', 'OUT', 'ADJUST'],
        required: true
    },
    product: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'Product'
    },
    quantity: {
        type: Number,
        required: true
    },
    reason: {
        type: String,
        required: true
    },
    orderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Order'
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    date: {
        type: Date,
        default: Date.now
    },
    note: {
        type: String
    },
    // Financial Snapshots
    unitCost: {
        type: Number,
        default: 0
    },
    unitPrice: {
        type: Number,
        default: 0
    },
    totalCost: {
        type: Number,
        default: 0
    },
    totalSale: {
        type: Number,
        default: 0
    },
    profit: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

const StockMovement = mongoose.model('StockMovement', stockMovementSchema);
export default StockMovement;
