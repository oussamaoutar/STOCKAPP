import Order from '../models/Order.js';
import Product from '../models/Product.js';
import StockMovement from '../models/StockMovement.js';

// Helper function to handle stock updates
const processStockForOrder = async (order, previousStatus, newStatus, userId) => {
    // If order is confirming/delivering for the first time
    if ((newStatus === 'confirmed' || newStatus === 'delivered') && (previousStatus === 'pending' || previousStatus === 'cancelled')) {
        for (const item of order.items) {
            const product = await Product.findById(item.product);
            if (!product) continue;

            if (product.currentStock < item.quantity) {
                throw new Error(`Pas assez de stock pour le produit ${product.name}`);
            }

            product.currentStock -= item.quantity;
            await product.save();

            // Record Movement
            await StockMovement.create({
                type: 'OUT',
                product: product._id,
                quantity: item.quantity,
                reason: `Commande ${order.orderNumber}`,
                orderId: order._id,
                createdBy: userId
            });
        }
    }

    // If order is being cancelled and was previously confirmed/delivered
    if (newStatus === 'cancelled' && (previousStatus === 'confirmed' || previousStatus === 'delivered')) {
        for (const item of order.items) {
            const product = await Product.findById(item.product);
            if (!product) continue;

            product.currentStock += item.quantity;
            await product.save();

            // Record Movement
            await StockMovement.create({
                type: 'IN',
                product: product._id,
                quantity: item.quantity,
                reason: `Annulation commande ${order.orderNumber}`,
                orderId: order._id,
                createdBy: userId
            });
        }
    }
};

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
const createOrder = async (req, res, next) => {
    try {
        const { customerName, customerPhone, items, note, status } = req.body;

        if (!items || items.length === 0) {
            res.status(400);
            throw new Error('No order items');
        }

        let subtotal = 0;
        const processedItems = items.map(item => {
            subtotal += item.sellingPriceSnapshot * item.quantity;
            return item;
        });

        const order = new Order({
            orderNumber: `ORD-${Date.now()}`,
            customerName,
            customerPhone,
            items: processedItems,
            subtotal,
            total: subtotal, // Assuming no tax/shipping for now
            note,
            status: status || 'pending'
        });

        const createdOrder = await order.save();

        if (createdOrder.status === 'confirmed' || createdOrder.status === 'delivered') {
            try {
                await processStockForOrder(createdOrder, 'pending', createdOrder.status, req.user._id);
            } catch (err) {
                // If stock check fails, revert to pending
                createdOrder.status = 'pending';
                await createdOrder.save();
                res.status(400);
                throw err;
            }
        }

        res.status(201).json(createdOrder);
    } catch (error) {
        next(error);
    }
};

// @desc    Get all orders
// @route   GET /api/orders
// @access  Private
const getOrders = async (req, res, next) => {
    try {
        const orders = await Order.find({}).populate('items.product', 'name sku imagePath').sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        next(error);
    }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res, next) => {
    try {
        const order = await Order.findById(req.params.id).populate('items.product', 'name sku imagePath');

        if (order) {
            res.json(order);
        } else {
            res.status(404);
            throw new Error('Order not found');
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private
const updateOrderStatus = async (req, res, next) => {
    try {
        const { status } = req.body;
        const order = await Order.findById(req.params.id);

        if (order) {
            const previousStatus = order.status;
            
            if (previousStatus !== status) {
                 await processStockForOrder(order, previousStatus, status, req.user._id);
                 order.status = status;
                 const updatedOrder = await order.save();
                 res.json(updatedOrder);
            } else {
                 res.json(order);
            }
        } else {
            res.status(404);
            throw new Error('Order not found');
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Delete order
// @route   DELETE /api/orders/:id
// @access  Private (Admin)
const deleteOrder = async (req, res, next) => {
    try {
        const order = await Order.findById(req.params.id);

        if (order) {
            // Restore stock if it was confirmed/delivered
            if (order.status === 'confirmed' || order.status === 'delivered') {
                await processStockForOrder(order, order.status, 'cancelled', req.user._id);
            }
            await order.deleteOne();
            res.json({ message: 'Order removed' });
        } else {
            res.status(404);
            throw new Error('Order not found');
        }
    } catch (error) {
        next(error);
    }
};

export { createOrder, getOrders, getOrderById, updateOrderStatus, deleteOrder };
