const express = require('express');
const {
  createOrder,
  getMyOrders,
  getAllOrdersAdmin,
  updateOrderStatusAdmin,
  getOrderById
} = require('../controllers/orders.controller');
const { protect, adminOnly } = require('../../../core/middleware/authMiddleware');

const router = express.Router();

router.post('/', protect, createOrder);
router.get('/my-orders', protect, getMyOrders);
router.get('/', protect, adminOnly, getAllOrdersAdmin);
router.put('/:id/status', protect, adminOnly, updateOrderStatusAdmin);
router.get('/:id', protect, getOrderById);

module.exports = router;
