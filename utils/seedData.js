require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const path = require('path');
const connectDB = require('../db/connect');
const User = require('../models/User');
const Product = require('../models/Product');

// Sample users data
const users = [
  {
    name: 'Admin User',
    email: 'admin@smartbasket.com',
    phone: '+91 9876543210',
    password: 'Admin@123',
    role: 'admin',
  },
  {
    name: 'Regular User',
    email: 'user@smartbasket.com',
    phone: '+91 9876543211',
    password: 'User@1234',
    role: 'user',
  },
];

// Sample luxury products data
const products = [
  {
    name: 'Premium Kashmiri Saffron',
    category: 'Spices',
    price: 899,
    originalPrice: 1299,
    image: '🌺',
    badge: 'Premium',
    rating: 4.9,
    tab: 'all',
    description: 'Authentic Kashmiri saffron (Kesar) handpicked from the finest farms. Known for its rich aroma, deep color, and superior quality. Perfect for biryanis, desserts, and milk.',
    stock: 50,
  },
  {
    name: 'Organic Wild Honey',
    category: 'Pantry',
    price: 649,
    originalPrice: 899,
    image: '🍯',
    badge: 'Organic',
    rating: 4.8,
    tab: 'all',
    description: 'Pure organic wild honey sourced from Himalayan forests. Unprocessed and raw, retaining all natural enzymes and antioxidants. A healthy alternative to refined sugar.',
    stock: 75,
  },
  {
    name: 'Italian Truffle Oil',
    category: 'Oils',
    price: 1599,
    originalPrice: 2199,
    image: '🍄',
    badge: 'Imported',
    rating: 4.7,
    tab: 'all',
    description: 'Genuine Italian white truffle-infused extra virgin olive oil. Adds luxurious flavor to pasta, risotto, and salads. Imported directly from Umbria, Italy.',
    stock: 30,
  },
  {
    name: 'Aged Balsamic Vinegar',
    category: 'Condiments',
    price: 1299,
    originalPrice: 1699,
    image: '🍷',
    badge: 'Aged 12yr',
    rating: 4.8,
    tab: 'all',
    description: 'Traditionally aged balsamic vinegar from Modena, Italy. Aged for 12 years in wooden barrels for a rich, complex flavor. Perfect for drizzling over salads and strawberries.',
    stock: 40,
  },
  {
    name: 'Belgian Dark Chocolate',
    category: 'Snacks',
    price: 499,
    originalPrice: 699,
    image: '🍫',
    badge: '85% Cocoa',
    rating: 4.9,
    tab: 'snacks',
    description: 'Premium Belgian dark chocolate with 85% cocoa content. Rich, intense flavor with notes of roasted cocoa. Made with single-origin cocoa beans.',
    stock: 100,
  },
  {
    name: 'Japanese Matcha Green Tea',
    category: 'Beverages',
    price: 1199,
    originalPrice: 1599,
    image: '🍵',
    badge: 'Ceremonial',
    rating: 4.8,
    tab: 'beverages',
    description: 'Ceremonial grade Japanese matcha from Uji, Kyoto. Shade-grown and stone-ground for vibrant color and smooth taste. Packed with antioxidants.',
    stock: 45,
  },
  {
    name: 'Spanish Manchego Cheese',
    category: 'Dairy',
    price: 899,
    originalPrice: 1199,
    image: '🧀',
    badge: 'Aged',
    rating: 4.7,
    tab: 'dairy',
    description: 'Authentic Spanish Manchego cheese aged for 12 months. Made from sheep\'s milk with a firm texture and nutty flavor. DOP certified from La Mancha.',
    stock: 35,
  },
  {
    name: 'French Artisan Butter',
    category: 'Dairy',
    price: 549,
    originalPrice: 749,
    image: '🧈',
    badge: 'AOP',
    rating: 4.9,
    tab: 'dairy',
    description: 'Traditional French churned butter from Normandy. AOP protected designation of origin. Creamy, rich flavor perfect for baking and spreading.',
    stock: 60,
  },
];

// Seed function
const seedData = async () => {
  try {
    // Connect to database
    await connectDB();

    console.log('Connected to MongoDB. Starting seeding...');

    // Clear existing data
    await User.deleteMany({});
    await Product.deleteMany({});

    console.log('Cleared existing data');

    // Insert users
    const createdUsers = await User.insertMany(users);
    console.log(`Created ${createdUsers.length} users`);
    createdUsers.forEach((user) => {
      console.log(`  - ${user.email} (${user.role})`);
    });

    // Insert products
    const createdProducts = await Product.insertMany(products);
    console.log(`Created ${createdProducts.length} products`);
    createdProducts.forEach((product) => {
      console.log(`  - ${product.name} (${product.image})`);
    });

    console.log('\n✅ Database seeded successfully!');
    console.log('\nLogin credentials:');
    console.log('  Admin: admin@smartbasket.com / Admin@123');
    console.log('  User:  user@smartbasket.com / User@1234');

    // Close connection
    await mongoose.connection.close();
    console.log('\nDatabase connection closed.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error.message);
    process.exit(1);
  }
};

// Run seed function
seedData();
