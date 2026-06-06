// seed/seed.js — Populate DB with sample data
// Run: node seed/seed.js
require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');
const User     = require('../models/User');
const Category = require('../models/Category');
const Product  = require('../models/Product');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/cuddle-co';

const categories = [
  { name: 'Soft Teddy Bears',       slug: 'soft-teddy-bears',       emoji: '🤍', sortOrder: 1 },
  { name: 'Giant Teddy Bears',      slug: 'giant-teddy-bears',      emoji: '🐘', sortOrder: 2 },
  { name: "Valentine's Teddy Bears",slug: 'valentines-teddy-bears', emoji: '❤️', sortOrder: 3 },
  { name: 'Birthday Teddy Bears',   slug: 'birthday-teddy-bears',   emoji: '🎂', sortOrder: 4 },
  { name: 'Personalized Teddy Bears',slug:'personalized-teddy-bears',emoji: '✏️', sortOrder: 5 },
];

async function seed() {
  await mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true });
  console.log('Connected to MongoDB');

  // Clear
  await Promise.all([User.deleteMany(), Category.deleteMany(), Product.deleteMany()]);
  console.log('Cleared existing data');

  // Categories
  const createdCats = await Category.insertMany(categories);
  const catMap = {};
  createdCats.forEach(c => { catMap[c.slug] = c._id; });
  console.log('✅ Categories seeded');

  // Admin user
  const admin = await User.create({
    firstName: 'Admin', lastName: 'User',
    email: 'admin@cuddleandco.in', password: 'Admin@1234',
    role: 'admin', isVerified: true,
  });

  // Sample customer
  await User.create({
    firstName: 'Priya', lastName: 'Sharma',
    email: 'priya@example.com', password: 'Test@1234',
    role: 'user', isVerified: true,
    phone: '+91 98765 43210',
  });
  console.log('✅ Users seeded');

  // Products
  const products = [
    {
      name: 'Classic Honey Bear', slug: 'classic-honey-bear',
      category: catMap['soft-teddy-bears'], emoji: '🧸',
      description: 'Our signature bear — ultra-soft, perfectly sized, and incredibly huggable. Made from premium plush fabric with safety-tested hypoallergenic stuffing. A true classic that never goes out of style.',
      shortDesc: 'Ultra-soft premium plush bear, the perfect companion.',
      price: 1299, salePrice: null, originalPrice: 1599, stock: 50,
      badge: 'bestseller', isFeatured: true, avgRating: 4.9, numReviews: 284,
      tags: ['classic', 'soft', 'gift', 'kids'], material: 'Premium polyester plush', ageRating: '0+',
    },
    {
      name: 'Giant Snuggle Bear', slug: 'giant-snuggle-bear',
      category: catMap['giant-teddy-bears'], emoji: '🐻',
      description: 'An absolutely enormous bear that fills an entire corner of the room! Standing 4 feet tall, this gentle giant is perfect for kids who love big hugs and adults who never grew up.',
      shortDesc: 'Enormous 4-foot bear for the biggest hugs.',
      price: 3999, salePrice: 3199, stock: 15,
      badge: 'sale', isFeatured: true, avgRating: 4.8, numReviews: 156,
      tags: ['giant', 'large', 'gift', 'room decor'], material: 'Super soft plush', ageRating: '3+',
    },
    {
      name: 'Valentine Rose Bear', slug: 'valentine-rose-bear',
      category: catMap['valentines-teddy-bears'], emoji: '🐻‍❄️',
      description: 'Soft white bear holding a velvet rose. The perfect romantic gift for someone special. Comes in a beautiful gift box with a personalizable love card.',
      shortDesc: 'White bear with velvet rose — the perfect romantic gift.',
      price: 1899, salePrice: null, stock: 30,
      badge: 'new', isFeatured: true, avgRating: 4.9, numReviews: 203,
      tags: ['valentine', 'romantic', 'gift', 'rose'], material: 'Soft plush + velvet rose', ageRating: '3+',
    },
    {
      name: 'Birthday Confetti Bear', slug: 'birthday-confetti-bear',
      category: catMap['birthday-teddy-bears'], emoji: '🎉',
      description: 'Celebrate in style! This cheerful bear comes in a premium gift box with confetti and a personalizable birthday card. Available in three sizes.',
      shortDesc: 'Cheerful birthday bear with premium gift box.',
      price: 1499, salePrice: 1199, stock: 40,
      badge: 'sale', isFeatured: false, avgRating: 4.7, numReviews: 127,
      tags: ['birthday', 'gift', 'celebration', 'kids'], material: 'Premium plush', ageRating: '0+',
    },
    {
      name: 'Tiny Pocket Bear', slug: 'tiny-pocket-bear',
      category: catMap['soft-teddy-bears'], emoji: '🤎',
      description: 'Small enough to carry in a pocket, big enough to warm any heart. At just 15cm tall, this little bear is the perfect travel companion or keychain accessory.',
      shortDesc: 'Adorable 15cm pocket-sized companion bear.',
      price: 599, salePrice: null, stock: 100,
      badge: null, isFeatured: false, avgRating: 4.6, numReviews: 89,
      tags: ['small', 'pocket', 'travel', 'keychain'], material: 'Soft cotton plush', ageRating: '3+',
    },
    {
      name: 'Personalized Name Bear', slug: 'personalized-name-bear',
      category: catMap['personalized-teddy-bears'], emoji: '✨',
      description: 'Have your special message embroidered right on the bear. A truly unique and cherished gift for birthdays, anniversaries, or just because. Choose from 5 colors and 3 sizes.',
      shortDesc: 'Custom embroidered bear — your name, forever.',
      price: 2299, salePrice: null, stock: 25,
      badge: 'popular', isFeatured: true, avgRating: 5.0, numReviews: 312,
      tags: ['personalized', 'custom', 'embroidered', 'gift'], material: 'Premium plush + embroidery thread',
      ageRating: '0+', isPersonalizable: true, personalizationNote: 'Enter name or message (max 20 chars)',
    },
    {
      name: 'Sleepy Moon Bear', slug: 'sleepy-moon-bear',
      category: catMap['soft-teddy-bears'], emoji: '🌙',
      description: 'Wearing a little star-print pajama, this bear is ready for bedtime. Includes a small lavender sachet inside for a calming scent. Perfect for children\'s bedrooms.',
      shortDesc: 'Bedtime bear with star pajamas and lavender scent.',
      price: 1099, salePrice: 899, stock: 60,
      badge: 'sale', isFeatured: false, avgRating: 4.8, numReviews: 178,
      tags: ['sleep', 'lavender', 'bedtime', 'kids', 'pajamas'], material: 'Soft plush + cotton pajamas', ageRating: '0+',
    },
    {
      name: 'Anniversary Heart Bear', slug: 'anniversary-heart-bear',
      category: catMap['valentines-teddy-bears'], emoji: '💕',
      description: 'Comes with a heart-shaped satin cushion and a handwritten love card holder embroidered on the chest. The ultimate anniversary gift for the person who has everything.',
      shortDesc: 'Bear with heart cushion — the ultimate anniversary gift.',
      price: 2499, salePrice: 1999, stock: 20,
      badge: 'sale', isFeatured: false, avgRating: 4.9, numReviews: 261,
      tags: ['anniversary', 'romantic', 'heart', 'gift', 'couple'], material: 'Premium plush + satin', ageRating: '3+',
    },
    {
      name: 'Polar Winter Bear', slug: 'polar-winter-bear',
      category: catMap['soft-teddy-bears'], emoji: '🤍',
      description: 'Crisp white plush, silky soft, with an adorable hand-knitted scarf. This winter wonderland bear brings warmth and charm to any shelf or nursery.',
      shortDesc: 'White polar bear with hand-knitted scarf.',
      price: 1799, salePrice: null, stock: 35,
      badge: null, isFeatured: false, avgRating: 4.8, numReviews: 143,
      tags: ['white', 'winter', 'polar', 'scarf', 'gift'], material: 'Premium white plush + wool scarf', ageRating: '0+',
    },
    {
      name: 'Mega Giant Bear', slug: 'mega-giant-bear',
      category: catMap['giant-teddy-bears'], emoji: '🐘',
      description: 'At 5 feet tall, this bear is basically a full-sized hug machine. Weighs 3kg and stands proudly as a room centerpiece. Ships in special reinforced packaging.',
      shortDesc: '5-foot giant bear — a room-filling hug machine.',
      price: 6999, salePrice: 5499, stock: 8,
      badge: 'sale', isFeatured: true, avgRating: 4.9, numReviews: 88,
      tags: ['giant', 'mega', 'large', 'room', 'statement'], material: 'Heavy-duty plush fill', ageRating: '3+',
    },
    {
      name: 'Rainbow Baby Bear', slug: 'rainbow-baby-bear',
      category: catMap['birthday-teddy-bears'], emoji: '🌈',
      description: 'Vibrant rainbow-colored plush, incredibly soft and safe for newborns. Machine washable. Perfect for birthdays, baby showers, and celebrations of life.',
      shortDesc: 'Rainbow-colored ultra-soft bear, safe from birth.',
      price: 1199, salePrice: null, stock: 45,
      badge: 'new', isFeatured: false, avgRating: 4.7, numReviews: 94,
      tags: ['rainbow', 'baby', 'colorful', 'washable', 'newborn'], material: 'OEKO-TEX certified plush', ageRating: '0+',
    },
    {
      name: 'Custom Photo Bear', slug: 'custom-photo-bear',
      category: catMap['personalized-teddy-bears'], emoji: '📸',
      description: 'Upload your favorite photo and we\'ll print it on a premium canvas heart sewn onto the bear\'s chest. An incredibly personal, meaningful gift for any occasion.',
      shortDesc: 'Bear with your photo printed on a canvas heart.',
      price: 3499, salePrice: null, stock: 0,
      badge: 'new', isFeatured: true, avgRating: 5.0, numReviews: 187,
      tags: ['photo', 'custom', 'personalized', 'memorial', 'gift'], material: 'Premium plush + canvas print',
      ageRating: '3+', isPersonalizable: true, personalizationNote: 'Upload your photo during checkout',
    },
  ];

  await Product.insertMany(products);
  console.log('✅ Products seeded');

  console.log('\n🐻 Seed complete!');
  console.log('Admin login: admin@cuddleandco.in / Admin@1234');
  console.log('User login:  priya@example.com / Test@1234');
  mongoose.disconnect();
}

seed().catch(err => { console.error(err); mongoose.disconnect(); process.exit(1); });
