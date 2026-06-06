const mongoose = require('mongoose');

// ── Review ─────────────────────────────────────────────────────
const reviewSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User',    required: true },
  order:   { type: mongoose.Schema.Types.ObjectId, ref: 'Order' }, // verified purchase
  rating:  { type: Number, required: true, min: 1, max: 5 },
  title:   { type: String, trim: true, maxlength: 100 },
  body:    { type: String, required: true, trim: true, maxlength: 1000 },
  images:  [{ type: String }],
  isVerifiedPurchase: { type: Boolean, default: false },
  isApproved:         { type: Boolean, default: true },
  helpfulCount:       { type: Number, default: 0 },
  helpfulVotes:       [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  adminReply:  { type: String },
  repliedAt:   { type: Date },
}, { timestamps: true });

reviewSchema.index({ product: 1, user: 1 }, { unique: true }); // one review per product per user
reviewSchema.index({ product: 1, isApproved: 1, createdAt: -1 });

// After save/delete, recalculate product avgRating
reviewSchema.statics.calcAvgRating = async function (productId) {
  const stats = await this.aggregate([
    { $match: { product: productId, isApproved: true } },
    { $group: { _id: '$product', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  if (stats.length > 0) {
    await mongoose.model('Product').findByIdAndUpdate(productId, {
      avgRating: Math.round(stats[0].avg * 10) / 10,
      numReviews: stats[0].count,
    });
  } else {
    await mongoose.model('Product').findByIdAndUpdate(productId, { avgRating: 0, numReviews: 0 });
  }
};

reviewSchema.post('save', function () {
  this.constructor.calcAvgRating(this.product);
});
reviewSchema.post('remove', function () {
  this.constructor.calcAvgRating(this.product);
});

const Review = mongoose.model('Review', reviewSchema);

// ── Wishlist ───────────────────────────────────────────────────
const wishlistSchema = new mongoose.Schema({
  user:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  products: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
}, { timestamps: true });

const Wishlist = mongoose.model('Wishlist', wishlistSchema);

module.exports = { Review, Wishlist };
