import { Response, NextFunction } from 'express';
import Order from '../models/Order';
import Product from '../../products/models/Product';
import { BadRequestError, NotFoundError, ForbiddenError } from '../../../core/errors/appErrors';
import { AuthenticatedRequest } from '../../../core/middleware/authMiddleware';

export async function createOrder(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { items, shippingAddress, stripePaymentIntentId, paymentStatus } = req.body;

    if (!items || items.length === 0) {
      return next(new BadRequestError('Cannot place an order with no items'));
    }

    // Re-price server-side from the database so the client can't tamper with totals
    const productIds = items.map((i: any) => i.product);
    const dbProducts = await Product.find({ _id: { $in: productIds } });
    const priceMap = new Map(dbProducts.map((p) => [p._id.toString(), p]));

    let itemsTotal = 0;
    const orderItems = items.map((item: any) => {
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
      user: req.user?.id,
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
      orderItems.map((item: any) =>
        Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.quantity } })
      )
    );

    res.status(201).json({ order });
  } catch (err) {
    next(err);
  }
}

export async function getMyOrders(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const orders = await Order.find({ user: req.user?.id }).sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    next(err);
  }
}

export async function getAllOrdersAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).populate('user', 'name email');
    res.json({ orders });
  } catch (err) {
    next(err);
  }
}

export async function updateOrderStatusAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { orderStatus } = req.body;
    const allowed = ['processing', 'shipped', 'delivered', 'cancelled'];
    if (!allowed.includes(orderStatus)) {
      return next(new BadRequestError(`orderStatus must be one of: ${allowed.join(', ')}`));
    }
    const order = await Order.findByIdAndUpdate(req.params.id, { orderStatus }, { new: true });
    if (!order) return next(new NotFoundError('Order not found'));
    res.json({ order });
  } catch (err) {
    next(err);
  }
}

export async function getOrderById(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return next(new NotFoundError('Order not found'));
    if (order.user.toString() !== req.user?.id && req.user?.role !== 'admin') {
      return next(new ForbiddenError('Not authorized to view this order'));
    }
    res.json({ order });
  } catch (err) {
    next(err);
  }
}
