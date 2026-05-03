import express from 'express';
import {
    createOrder,
    getOrders,
    getOrderById,
    updateOrderStatus,
    deleteOrder
} from '../controllers/orderController.js';
import { protect, admin } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.route('/')
    .get(protect, getOrders)
    .post(protect, createOrder);

router.route('/:id/status')
    .put(protect, updateOrderStatus);

router.route('/:id')
    .get(protect, getOrderById)
    .delete(protect, admin, deleteOrder);

export default router;
