// routes/categories.js
const catRouter  = require('express').Router();
const Category   = require('../models/Category');
const { protect, adminOnly } = require('../middleware/auth');

catRouter.get('/', async (req, res, next) => {
  try {
    const cats = await Category.find({ isActive: true }).sort('sortOrder');
    res.json({ success: true, data: { categories: cats } });
  } catch (err) { next(err); }
});
catRouter.get('/:slug', async (req, res, next) => {
  try {
    const cat = await Category.findOne({ slug: req.params.slug });
    if (!cat) return res.status(404).json({ success: false, message: 'Category not found.' });
    res.json({ success: true, data: { category: cat } });
  } catch (err) { next(err); }
});
catRouter.post('/', protect, adminOnly, async (req, res, next) => {
  try {
    const cat = await Category.create(req.body);
    res.status(201).json({ success: true, data: { category: cat } });
  } catch (err) { next(err); }
});
catRouter.patch('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const cat = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!cat) return res.status(404).json({ success: false, message: 'Not found.' });
    res.json({ success: true, data: { category: cat } });
  } catch (err) { next(err); }
});
catRouter.delete('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    await Category.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ success: true, message: 'Category deactivated.' });
  } catch (err) { next(err); }
});
module.exports = catRouter;
