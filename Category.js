const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  name:        { type: String, required: true, trim: true },
  slug:        { type: String, required: true, unique: true, lowercase: true },
  description: { type: String },
  image:       { type: String },
  emoji:       { type: String },
  parent:      { type: mongoose.Schema.Types.ObjectId, ref: 'Category', default: null },
  isActive:    { type: Boolean, default: true },
  sortOrder:   { type: Number, default: 0 },
  seoTitle:    { type: String },
  seoDesc:     { type: String },
}, { timestamps: true });

categorySchema.index({ slug: 1 });

module.exports = mongoose.model('Category', categorySchema);
