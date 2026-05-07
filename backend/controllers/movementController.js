import StockMovement from '../models/StockMovement.js';
import Product from '../models/Product.js';

// @desc    Add manual stock movement
// @route   POST /api/movements
// @access  Private
const createMovement = async (req, res, next) => {
    try {
        const { type, product: productId, quantity, reason, note } = req.body;

        if (!['IN', 'OUT', 'ADJUST'].includes(type)) {
            res.status(400);
            throw new Error('Invalid movement type');
        }

        const product = await Product.findById(productId);
        if (!product) {
            res.status(404);
            throw new Error('Product not found');
        }

        const movementQty = Math.abs(quantity); // ensure positive quantity for logging

        let newStock = product.currentStock;

        if (type === 'IN') {
            newStock += movementQty;
        } else if (type === 'OUT') {
            if (product.currentStock < movementQty) {
                res.status(400);
                throw new Error('Not enough stock');
            }
            newStock -= movementQty;
        }
        let loggedQty = movementQty;
        if (type === 'ADJUST') {
            const difference = quantity - product.currentStock;
            newStock = quantity; // quantity here holds the absolute new stock value
            // We log the difference algebraically so a deletion can cleanly reverse it
            loggedQty = difference;
        }

        product.currentStock = newStock;
        await product.save();

        let totalCost = 0;
        let totalSale = 0;
        let profit = 0;

        if (type === 'IN') {
            totalCost = loggedQty * (product.purchasePrice || 0);
        } else if (type === 'OUT') {
            totalCost = loggedQty * (product.purchasePrice || 0);
            totalSale = loggedQty * (product.sellingPrice || 0);
            profit = totalSale - totalCost;
        }

        const movement = await StockMovement.create({
            type,
            product: productId,
            quantity: loggedQty,
            reason,
            note,
            createdBy: req.user._id,
            unitCost: product.purchasePrice || 0,
            unitPrice: product.sellingPrice || 0,
            totalCost,
            totalSale,
            profit
        });

        res.status(201).json(movement);
    } catch (error) {
        next(error);
    }
};

// @desc    Get stock movements
// @route   GET /api/movements
// @access  Private
const getMovements = async (req, res, next) => {
    try {
        const query = req.query.product ? { product: req.query.product } : {};

        const movements = await StockMovement.find(query)
            .populate('product', 'name sku imagePath')
            .populate('createdBy', 'username role')
            .sort({ date: -1 });

        res.json(movements);
    } catch (error) {
        next(error);
    }
};

// @desc    Get single movement by id
// @route   GET /api/movements/:id
// @access  Private
const getMovementById = async (req, res, next) => {
    try {
        const movement = await StockMovement.findById(req.params.id)
            .populate('product', 'name sku imagePath currentStock');

        if (movement) {
            res.json(movement);
        } else {
            res.status(404);
            throw new Error('Movement not found');
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Update movement
// @route   PUT /api/movements/:id
// @access  Private
const updateMovement = async (req, res, next) => {
    try {
        const { type, quantity, reason, note } = req.body;
        const movement = await StockMovement.findById(req.params.id);

        if (!movement) {
            res.status(404);
            throw new Error('Movement not found');
        }

        const product = await Product.findById(movement.product);
        if (!product) {
            res.status(404);
            throw new Error('Associated product not found');
        }

        // 1. Revert Old Movement
        if (movement.type === 'IN') {
            product.currentStock -= movement.quantity;
        } else if (movement.type === 'OUT') {
            product.currentStock += movement.quantity;
        } else if (movement.type === 'ADJUST') {
            product.currentStock -= movement.quantity; // Since loggedQty is algebraic
        }

        // 2. Apply New Movement
        let newLoggedQty = Math.abs(quantity);
        if (type === 'IN') {
            product.currentStock += newLoggedQty;
        } else if (type === 'OUT') {
            product.currentStock -= newLoggedQty;
        } else if (type === 'ADJUST') {
            const difference = quantity - product.currentStock;
            product.currentStock = quantity; // quantity is target exact stock
            newLoggedQty = difference;
        }

        await product.save();

        movement.type = type;
        movement.quantity = newLoggedQty;
        movement.reason = reason;
        movement.note = note || movement.note;

        const updatedMovement = await movement.save();
        res.json(updatedMovement);
    } catch (error) {
        next(error);
    }
};

// @desc    Delete movement
// @route   DELETE /api/movements/:id
// @access  Private
const deleteMovement = async (req, res, next) => {
    try {
        const movement = await StockMovement.findById(req.params.id);
        if (!movement) {
            res.status(404);
            throw new Error('Movement not found');
        }

        const product = await Product.findById(movement.product);
        if (product) {
            if (movement.type === 'IN') {
                product.currentStock -= movement.quantity;
            } else if (movement.type === 'OUT') {
                product.currentStock += movement.quantity;
            } else if (movement.type === 'ADJUST') {
                product.currentStock -= movement.quantity;
            }
            await product.save();
        }

        await movement.deleteOne();
        res.json({ message: 'Movement removed and stock adjusted successfully' });
    } catch (error) {
        next(error);
    }
};

export { createMovement, getMovements, getMovementById, updateMovement, deleteMovement };
