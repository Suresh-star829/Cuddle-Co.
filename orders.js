// routes/orders.js
const router = require('express').Router();
const Order  = require('../models/Order');
const Product = require('../models/Product');
const { protect, adminOnly } = require('../middleware/auth');

// POST /api/orders
router.post('/', protect, async (req, res, next) => {
  try {
    const { items, shippingAddress, paymentMethod, promoCode, giftMessage, isGiftWrapped } = req.body;

    // Validate stock and calculate totals
    let subtotal = 0;
    const orderItems = [];
    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product || !product.isActive)
        return res.status(400).json({ success: false, message: `Product ${item.product} not available.` });
      if (product.stock < item.qty)
        return res.status(400).json({ success: false, message: `${product.name} has only ${product.stock} in stock.` });

      const price = product.salePrice || product.price;
      subtotal += price * item.qty;
      orderItems.push({ product: product._id, name: product.name, emoji: product.emoji, price, qty: item.qty, size: item.size, color: item.color, personalizationText: item.personalizationText });

      // Deduct stock
      product.stock -= item.qty;
      product.totalSold += item.qty;
      await product.save({ validateBeforeSave: false });
    }

    const shippingCost = subtotal >= 999 ? 0 : 49;
    const tax          = Math.round(subtotal * 0.18);
    const total        = subtotal + shippingCost + tax;

    const order = await Order.create({
      user: req.user._id, items: orderItems, shippingAddress,
      paymentMethod, subtotal, shippingCost, tax, total,
      promoCode, giftMessage, isGiftWrapped,
      estimatedDelivery: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    });

    res.status(201).json({ success: true, data: { order } });
  } catch (err) { next(err); }
});

// GET /api/orders/my — user's own orders
router.get('/my', protect, async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .sort('-createdAt')
      .populate('items.product', 'name emoji images');
    res.json({ success: true, data: { orders } });
  } catch (err) { next(err); }
});

// GET /api/orders/:id — user's own single order
router.get('/:id', protect, async (req, res, next) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id })
      .populate('items.product', 'name emoji images');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
    res.json({ success: true, data: { order } });
  } catch (err) { next(err); }
});

// PATCH /api/orders/:id/cancel — user cancels
router.patch('/:id/cancel', protect, async (req, res, next) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
    if (!['pending','confirmed'].includes(order.status))
      return res.status(400).json({ success: false, message: 'Order cannot be cancelled at this stage.' });
    order.status = 'cancelled';
    order.cancelledAt = new Date();
    order.cancelReason = req.body.reason || 'Customer requested';
    await order.save();
    res.json({ success: true, data: { order } });
  } catch (err) { next(err); }
});

// ── Admin Routes ────────────────────────────────────────────────
// GET /api/orders (admin)
router.get('/', protect, adminOnly, async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = status ? { status } : {};
    const total  = await Order.countDocuments(filter);
    const orders = await Order.find(filter)
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .populate('user', 'firstName lastName email');
    res.json({ success: true, total, data: { orders } });
  } catch (err) { next(err); }
});

// PATCH /api/orders/:id/status (admin)
router.patch('/:id/status', protect, adminOnly, async (req, res, next) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status, trackingNumber: req.body.trackingNumber, trackingUrl: req.body.trackingUrl },
      { new: true }
    );
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
    res.json({ success: true, data: { order } });
  } catch (err) { next(err); }
});

// GET /api/orders/admin/stats
router.get('/admin/stats', protect, adminOnly, async (req, res, next) => {
  try {
    const [revenueStats] = await Order.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$total' }, count: { $sum: 1 } } },
    ]);
    const byStatus = await Order.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
    const monthlyRevenue = await Order.aggregate([
      { $match: { paymentStatus: 'paid', createdAt: { $gte: new Date(new Date().getFullYear(), 0, 1) } } },
      { $group: { _id: { $month: '$createdAt' }, revenue: { $sum: '$total' }, orders: { $sum: 1 } } },
      { $sort: { '_id': 1 } },
    ]);
    res.json({ success: true, data: { revenueStats, byStatus, monthlyRevenue } });
  } catch (err) { next(err); }
});

module.exports = router;
