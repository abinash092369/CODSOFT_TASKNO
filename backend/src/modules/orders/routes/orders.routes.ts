import express from 'express';
import {
  createOrder,
  getMyOrders,
  getAllOrdersAdmin,
  updateOrderStatusAdmin,
  getOrderById
} from '../controllers/orders.controller';
import { protect, adminOnly } from '../../../core/middleware/authMiddleware';

const router = express.Router();

router.post('/', protect as any, createOrder as any);
router.get('/my-orders', protect as any, getMyOrders as any);
router.get('/', protect as any, adminOnly as any, getAllOrdersAdmin as any);
router.put('/:id/status', protect as any, adminOnly as any, updateOrderStatusAdmin as any);
router.get('/:id', protect as any, getOrderById as any);

export default router;
