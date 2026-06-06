// routes/reviews.js
const router = require('express').Router();
const { Review } = require('../models/ReviewWishlist');
const { protect, adminOnly } = require('../middleware/auth');

// GET /api/reviews/:productId
router.get('/:productId', async (req, res, next) => {
  try {
    const reviews = await Review.find({ product: req.params.productId, isApproved: true })
      .populate('user', 'firstName lastName avatar')
      .sort('-createdAt');
    res.json({ success: true, data: { reviews } });
  } catch (err) { next(err); }
});

// POST /api/reviews/:productId
router.post('/:productId', protect, async (req, res, next) => {
  try {
    const exists = await Review.findOne({ product: req.params.productId, user: req.user._id });
    if (exists) return res.status(400).json({ success: false, message: 'You already reviewed this product.' });

    const review = await Review.create({
      product: req.params.productId,
      user: req.user._id,
      ...req.body,
    });
    res.status(201).json({ success: true, data: { review } });
  } catch (err) { next(err); }
});

// DELETE /api/reviews/:id (admin or own)
router.delete('/:id', protect, async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ success: false, message: 'Not found.' });
    if (review.user.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    await review.remove();
    res.json({ success: true, message: 'Review deleted.' });
  } catch (err) { next(err); }
});

module.exports = router;
