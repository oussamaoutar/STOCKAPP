import Product from '../models/Product.js';
import Order from '../models/Order.js';
import StockMovement from '../models/StockMovement.js';

// @desc    Get dashboard KPIs
// @route   GET /api/dashboard/stats
// @access  Private
const getDashboardStats = async (req, res, next) => {
    try {
        const totalProducts = await Product.countDocuments({ isActive: true });
        
        // Use aggregation to find total stock quantity easily
        const stockAgg = await Product.aggregate([
            { $match: { isActive: true } },
            { $group: { _id: null, totalStock: { $sum: "$currentStock" } } }
        ]);
        const totalStockQty = stockAgg.length > 0 ? stockAgg[0].totalStock : 0;

        // Note: low stock is when currentStock <= minStockAlert
        // We can do this via $expr
        const lowStockProductsCount = await Product.countDocuments({
            isActive: true,
            $expr: { $lte: ["$currentStock", "$minStockAlert"] }
        });

        const totalOrdersCount = await Order.countDocuments({});
        
        const recentOrders = await Order.find({})
            .sort({ createdAt: -1 })
            .limit(5)
            .populate('items.product', 'name sku imagePath');

        const recentMovements = await StockMovement.find({})
            .sort({ date: -1 })
            .limit(5)
            .populate('product', 'name')
            .populate('createdBy', 'username');

        // Optional: Get revenue based on confirmed & delivered orders
        const revenueAgg = await Order.aggregate([
            { $match: { status: { $in: ['confirmed', 'delivered'] } } },
            { $group: { _id: null, totalRevenue: { $sum: "$total" } } }
        ]);
        const totalRevenue = revenueAgg.length > 0 ? revenueAgg[0].totalRevenue : 0;

        res.json({
            totalProducts,
            totalStockQty,
            lowStockProductsCount,
            totalOrdersCount,
            recentOrders,
            recentMovements,
            totalRevenue
        });
    } catch (error) {
        next(error);
    }
};

export { getDashboardStats };
