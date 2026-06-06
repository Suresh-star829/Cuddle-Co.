// utils/stripe.js — Stripe payment integration
const Stripe = require('stripe');
const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

/**
 * Create a Stripe PaymentIntent
 * @param {number} amount - Amount in paise (INR cents × 100)
 * @param {string} currency - 'inr'
 * @param {object} metadata
 */
exports.createPaymentIntent = async (amount, currency = 'inr', metadata = {}) => {
  return stripe.paymentIntents.create({
    amount: Math.round(amount * 100), // Stripe expects smallest currency unit
    currency,
    payment_method_types: ['card'],
    metadata,
  });
};

/**
 * Confirm a PaymentIntent
 */
exports.confirmPaymentIntent = async (paymentIntentId) => {
  return stripe.paymentIntents.retrieve(paymentIntentId);
};

/**
 * Create a refund
 */
exports.createRefund = async (paymentIntentId, amount = null) => {
  const params = { payment_intent: paymentIntentId };
  if (amount) params.amount = Math.round(amount * 100);
  return stripe.refunds.create(params);
};

/**
 * Verify Stripe webhook signature
 */
exports.verifyWebhook = (rawBody, signature) => {
  return stripe.webhooks.constructEvent(
    rawBody,
    signature,
    process.env.STRIPE_WEBHOOK_SECRET
  );
};

// Add to server.js to handle Stripe webhooks:
/*
const { verifyWebhook } = require('./utils/stripe');
const Order = require('./models/Order');

app.post('/api/webhook/stripe', express.raw({ type: 'application/json' }), async (req, res) => {
  try {
    const event = verifyWebhook(req.body, req.headers['stripe-signature']);
    if (event.type === 'payment_intent.succeeded') {
      const pi = event.data.object;
      await Order.findOneAndUpdate(
        { paymentId: pi.id },
        { paymentStatus: 'paid', paidAt: new Date(), status: 'confirmed' }
      );
    }
    res.json({ received: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});
*/
