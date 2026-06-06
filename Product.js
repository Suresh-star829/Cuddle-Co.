const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name:        { type: String, required: true, trim: true },
  slug:        { type: String, required: true, unique: true, lowercase: true },
  description: { type: String, required: true },
  shortDesc:   { type: String, maxlength: 200 },
  category:    { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  images:      [{ url: String, alt: String, isPrimary: Boolean }],
  emoji:       { type: String, default: '🧸' },
  price:       { type: Number, required: true, min: 0 },
  salePrice:   { type: Number, min: 0 },
  costPrice:   { type: Number },
  sku:         { type: String, unique: true },
  stock:       { type: Number, default: 0, min: 0 },
  lowStockThreshold: { type: Number, default: 10 },
  sizes: [{
    label: String, // e.g. 'Small (30cm)'
    priceModifier: { type: Number, default: 0 },
    stock: { type: Number, default: 0 },
  }],
  colors: [{
    label: String,
    hex: String,
    stock: { type: Number, default: 0 },
  }],
  weight:      { type: Number }, // grams, for shipping
  dimensions:  { length: Number, width: Number, height: Number },
  tags:        [String],
  badge:       { type: String, enum: ['new', 'sale', 'bestseller', 'popular', null], default: null },
  isFeatured:  { type: Boolean, default: false },
  isActive:    { type: Boolean, default: true },
  isPersonalizable: { type: Boolean, default: false },
  personalizationNote: { type: String },
  material:    { type: String },
  ageRating:   { type: String, default: '0+' },
  certifications: [String],
  seoTitle:    { type: String },
  seoDesc:     { type: String },
  // Computed / denormalized
  avgRating:   { type: Number, default: 0, min: 0, max: 5 },
  numReviews:  { type: Number, default: 0 },
  totalSold:   { type: Number, default: 0 },
}, { timestamps: true });

// Index for search
productSchema.index({ name: 'text', description: 'text', tags: 'text' });
productSchema.index({ category: 1, isActive: 1 });
productSchema.index({ price: 1 });
productSchema.index({ avgRating: -1 });

// Virtual: discount percent
productSchema.virtual('discountPercent').get(function () {
  if (!this.salePrice || this.salePrice >= this.price) return 0;
  return Math.round((1 - this.salePrice / this.price) * 100);
});

// Virtual: is low stock
productSchema.virtual('isLowStock').get(function () {
  return this.stock > 0 && this.stock <= this.lowStockThreshold;
});

productSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Product', productSchema);
