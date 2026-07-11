const express = require('express');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// POST /api/orders - create an order after a successful (or pending) payment
router.post('/', protect, async (req, res) => {
  try {
    const { items, shippingAddress, stripePaymentIntentId, paymentStatus } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'Cannot place an order with no items' });
    }

    // Re-price server-side from the database so the client can't tamper with totals
    const productIds = items.map((i) => i.product);
    const dbProducts = await Product.find({ _id: { $in: productIds } });
    const priceMap = new Map(dbProducts.map((p) => [p._id.toString(), p]));

    let itemsTotal = 0;
    const orderItems = items.map((item) => {
      const dbProduct = priceMap.get(item.product);
      if (!dbProduct) throw new Error(`Product ${item.product} not found`);
      const lineTotal = dbProduct.price * item.quantity;
      itemsTotal += lineTotal;
      return {
        product: dbProduct._id,
        name: dbProduct.name,
        image: dbProduct.image,
        price: dbProduct.price,
        quantity: item.quantity
      };
    });

    const shippingCost = itemsTotal >= 75 ? 0 : 9.99;
    const total = Number((itemsTotal + shippingCost).toFixed(2));

    const order = await Order.create({
      user: req.user.id,
      items: orderItems,
      shippingAddress,
      itemsTotal: Number(itemsTotal.toFixed(2)),
      shippingCost,
      total,
      stripePaymentIntentId,
      paymentStatus: paymentStatus || 'pending'
    });

    // Decrement stock
    await Promise.all(
      orderItems.map((item) =>
        Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.quantity } })
      )
    );

    res.status(201).json({ order });
  } catch (err) {
    res.status(500).json({ message: 'Could not create order', error: err.message });
  }
});

router.get('/my-orders', protect, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    res.status(500).json({ message: 'Could not fetch orders', error: err.message });
  }
});

// Admin: list every order in the system, most recent first
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).populate('user', 'name email');
    res.json({ orders });
  } catch (err) {
    res.status(500).json({ message: 'Could not fetch orders', error: err.message });
  }
});

// Admin: update fulfillment status (processing / shipped / delivered / cancelled)
router.put('/:id/status', protect, adminOnly, async (req, res) => {
  try {
    const { orderStatus } = req.body;
    const allowed = ['processing', 'shipped', 'delivered', 'cancelled'];
    if (!allowed.includes(orderStatus)) {
      return res.status(400).json({ message: `orderStatus must be one of: ${allowed.join(', ')}` });
    }
    const order = await Order.findByIdAndUpdate(req.params.id, { orderStatus }, { new: true });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json({ order });
  } catch (err) {
    res.status(500).json({ message: 'Could not update order status', error: err.message });
  }
});

router.get('/:id', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to view this order' });
    }
    res.json({ order });
  } catch (err) {
    res.status(500).json({ message: 'Could not fetch order', error: err.message });
  }
});

module.exports = router;
