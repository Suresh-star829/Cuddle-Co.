const router   = require('express').Router();
const Product  = require('../models/Product');
const { protect, adminOnly } = require('../middleware/auth');

// ── GET /api/products — list with filtering, sorting, pagination ──
router.get('/', async (req, res, next) => {
  try {
    const {
      category, minPrice, maxPrice, rating, badge,
      search, sort = '-createdAt', page = 1, limit = 12,
      featured, active = true,
    } = req.query;

    const filter = { isActive: active === 'true' };

    if (category) filter.category = category;
    if (badge)    filter.badge    = badge;
    if (featured) filter.isFeatured = featured === 'true';
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    if (rating)  filter.avgRating = { $gte: Number(rating) };
    if (search)  filter.$text = { $search: search };

    const skip  = (Number(page) - 1) * Number(limit);
    const total = await Product.countDocuments(filter);
    const products = await Product.find(filter)
      .populate('category', 'name slug emoji')
      .sort(sort)
      .skip(skip)
      .limit(Number(limit))
      .lean();

    res.json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      data: { products },
    });
  } catch (err) { next(err); }
});

// ── GET /api/products/featured ──
router.get('/featured', async (req, res, next) => {
  try {
    const products = await Product.find({ isFeatured: true, isActive: true })
      .populate('category', 'name slug emoji')
      .sort('-createdAt').limit(8).lean();
    res.json({ success: true, data: { products } });
  } catch (err) { next(err); }
});

// ── GET /api/products/bestsellers ──
router.get('/bestsellers', async (req, res, next) => {
  try {
    const products = await Product.find({ isActive: true })
      .populate('category', 'name slug emoji')
      .sort('-totalSold').limit(8).lean();
    res.json({ success: true, data: { products } });
  } catch (err) { next(err); }
});

// ── GET /api/products/:id ──
router.get('/:id', async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('category', 'name slug emoji');
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });
    res.json({ success: true, data: { product } });
  } catch (err) { next(err); }
});

// ── GET /api/products/slug/:slug ──
router.get('/slug/:slug', async (req, res, next) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug })
      .populate('category', 'name slug emoji');
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });
    res.json({ success: true, data: { product } });
  } catch (err) { next(err); }
});

// ── POST /api/products — admin create ──
router.post('/', protect, adminOnly, async (req, res, next) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json({ success: true, data: { product } });
  } catch (err) { next(err); }
});

// ── PATCH /api/products/:id — admin update ──
router.patch('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true,
    });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });
    res.json({ success: true, data: { product } });
  } catch (err) { next(err); }
});

// ── DELETE /api/products/:id — admin delete (soft) ──
router.delete('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id, { isActive: false }, { new: true }
    );
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });
    res.json({ success: true, message: 'Product deactivated.' });
  } catch (err) { next(err); }
});

module.exports = router;
