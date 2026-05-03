import express from 'express';
import { createMovement, getMovements, getMovementById, updateMovement, deleteMovement } from '../controllers/movementController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.route('/')
    .get(protect, getMovements)
    .post(protect, createMovement);

router.route('/:id')
    .get(protect, getMovementById)
    .put(protect, updateMovement)
    .delete(protect, deleteMovement);

export default router;
