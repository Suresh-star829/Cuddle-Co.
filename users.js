// routes/users.js
const router = require('express').Router();
const User   = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');

// GET /api/users/profile
router.get('/profile', protect, (req, res) => {
  res.json({ success: true, data: { user: req.user } });
});

// PATCH /api/users/profile
router.patch('/profile', protect, async (req, res, next) => {
  try {
    const allowed = ['firstName', 'lastName', 'phone', 'avatar', 'newsletterSubscribed'];
    const updates = {};
    allowed.forEach(k => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });
    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
    res.json({ success: true, data: { user } });
  } catch (err) { next(err); }
});

// POST /api/users/addresses
router.post('/addresses', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (req.body.isDefault) user.addresses.forEach(a => a.isDefault = false);
    user.addresses.push(req.body);
    await user.save();
    res.status(201).json({ success: true, data: { addresses: user.addresses } });
  } catch (err) { next(err); }
});

// DELETE /api/users/addresses/:addressId
router.delete('/addresses/:addressId', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    user.addresses = user.addresses.filter(a => a._id.toString() !== req.params.addressId);
    await user.save();
    res.json({ success: true, data: { addresses: user.addresses } });
  } catch (err) { next(err); }
});

// ── Admin ───────────────────────────────────────────────────────
// GET /api/users (admin)
router.get('/', protect, adminOnly, async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const filter = search ? { $or: [{ email: new RegExp(search, 'i') }, { firstName: new RegExp(search, 'i') }] } : {};
    const total = await User.countDocuments(filter);
    const users = await User.find(filter).sort('-createdAt').skip((page-1)*limit).limit(Number(limit));
    res.json({ success: true, total, data: { users } });
  } catch (err) { next(err); }
});

// PATCH /api/users/:id/status (admin — block/unblock)
router.patch('/:id/status', protect, adminOnly, async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { isActive: req.body.isActive }, { new: true });
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    res.json({ success: true, data: { user } });
  } catch (err) { next(err); }
});

module.exports = router;
