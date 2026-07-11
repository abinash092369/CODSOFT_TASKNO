import { Response, NextFunction } from 'express';
import Stripe from 'stripe';
import config from '../../../core/config/config';
import { BadRequestError } from '../../../core/errors/appErrors';
import { AuthenticatedRequest } from '../../../core/middleware/authMiddleware';

const stripe = new Stripe(config.stripe.secretKey);

export async function createPaymentIntent(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { amount, currency = 'usd' } = req.body;

    if (!amount || amount <= 0) {
      return next(new BadRequestError('A valid amount is required'));
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount),
      currency,
      automatic_payment_methods: { enabled: true },
      metadata: { userId: req.user?.id || '' }
    });

    res.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id
    });
  } catch (err) {
    next(err);
  }
}
