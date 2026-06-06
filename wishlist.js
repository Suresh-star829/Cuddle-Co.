// routes/wishlist.js
const wRouter = require('express').Router();
const { Wishlist } = require('../models/ReviewWishlist');
const { protect } = require('../middleware/auth');

wRouter.get('/', protect, async (req, res, next) => {
  try {
    const list = await Wishlist.findOne({ user: req.user._id }).populate('products', 'name emoji price salePrice avgRating numReviews stock badge');
    res.json({ success: true, data: { wishlist: list?.products || [] } });
  } catch (err) { next(err); }
});

wRouter.post('/toggle/:productId', protect, async (req, res, next) => {
  try {
    let list = await Wishlist.findOne({ user: req.user._id });
    if (!list) list = await Wishlist.create({ user: req.user._id, products: [] });
    const idx = list.products.indexOf(req.params.productId);
    let action;
    if (idx >= 0) { list.products.splice(idx, 1); action = 'removed'; }
    else          { list.products.push(req.params.productId); action = 'added'; }
    await list.save();
    res.json({ success: true, action, data: { wishlist: list.products } });
  } catch (err) { next(err); }
});

module.exports = wRouter;
