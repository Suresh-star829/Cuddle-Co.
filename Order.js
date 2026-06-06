const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  product:   { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name:      { type: String, required: true },
  emoji:     { type: String },
  image:     { type: String },
  price:     { type: Number, required: true },
  qty:       { type: Number, required: true, min: 1 },
  size:      { type: String },
  color:     { type: String },
  personalizationText: { type: String },
});

const orderSchema = new mongoose.Schema({
  orderNumber: { type: String, unique: true },
  user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items:       [orderItemSchema],

  shippingAddress: {
    fullName: { type: String, required: true },
    phone:    { type: String, required: true },
    line1:    { type: String, required: true },
    line2:    { type: String },
    city:     { type: String, required: true },
    state:    { type: String, required: true },
    pincode:  { type: String, required: true },
  },

  paymentMethod: {
    type: String,
    enum: ['card', 'upi', 'netbanking', 'cod', 'stripe'],
    required: true,
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending',
  },
  paymentId:   { type: String }, // Stripe / Razorpay ID
  paidAt:      { type: Date },

  subtotal:    { type: Number, required: true },
  shippingCost:{ type: Number, default: 0 },
  tax:         { type: Number, default: 0 },
  discount:    { type: Number, default: 0 },
  total:       { type: Number, required: true },

  promoCode:   { type: String },
  giftMessage: { type: String },
  isGiftWrapped: { type: Boolean, default: false },

  status: {
    type: String,
    enum: ['pending', 'confirmed', 'processing', 'packed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled', 'returned'],
    default: 'pending',
  },

  trackingNumber: { type: String },
  trackingUrl:    { type: String },
  carrier:        { type: String },

  estimatedDelivery: { type: Date },
  deliveredAt:       { type: Date },
  cancelledAt:       { type: Date },
  cancelReason:      { type: String },

  notes:   { type: String },
}, { timestamps: true });

// Auto-generate order number
orderSchema.pre('save', async function (next) {
  if (!this.orderNumber) {
    const count = await mongoose.model('Order').countDocuments();
    this.orderNumber = `CC-${new Date().getFullYear()}-${String(count + 1001).padStart(4, '0')}`;
  }
  next();
});

orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ status: 1 });
orderSchema.index({ orderNumber: 1 });

module.exports = mongoose.model('Order', orderSchema);
