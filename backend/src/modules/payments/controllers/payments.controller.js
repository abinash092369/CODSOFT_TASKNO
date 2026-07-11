const Stripe = require('stripe');
const config = require('../../../core/config/config');
const { BadRequestError } = require('../../../core/errors/appErrors');

const stripe = Stripe(config.stripe.secretKey);

async function createPaymentIntent(req, res, next) {
  try {
    const { amount, currency = 'usd' } = req.body;

    if (!amount || amount <= 0) {
      return next(new BadRequestError('A valid amount is required'));
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount),
      currency,
      automatic_payment_methods: { enabled: true },
      metadata: { userId: req.user.id }
    });

    res.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createPaymentIntent
};
