import express from 'express';
import {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct
} from '../controllers/productController.js';
import { protect, admin } from '../middlewares/authMiddleware.js';
import upload from '../middlewares/uploadMiddleware.js';

const router = express.Router();

router.route('/')
    .get(protect, getProducts)
    .post(protect, upload.single('image'), createProduct);

router.route('/:id')
    .get(protect, getProductById)
    .put(protect, upload.single('image'), updateProduct)
    .delete(protect, admin, deleteProduct);

export default router;
