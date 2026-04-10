require('dotenv').config();
const mongoose = require('mongoose');
const Menu = require('./models/MenuModel');

mongoose.connect(process.env.MONGODB_URI);

const menuItems = [
  { name: 'Masala Dosa', price: 60, availability: true, category: 'South Indian', isSpecial: false },
  { name: 'Paneer Butter Masala Combo', price: 120, availability: true, category: 'Meals', isSpecial: true },
  { name: 'Veg Fried Rice', price: 80, availability: true, category: 'Chinese', isSpecial: false },
  { name: 'Cold Coffee', price: 40, availability: true, category: 'Beverages', isSpecial: false },
  { name: 'Samosa (2 pcs)', price: 30, availability: true, category: 'Snacks', isSpecial: false },
  { name: 'Chicken Biryani', price: 150, availability: true, category: 'Meals', isSpecial: true },
  { name: 'Fresh Lime Soda', price: 30, availability: true, category: 'Beverages', isSpecial: false }
];

const seedDB = async () => {
  try {
    await Menu.deleteMany({});
    console.log('Old Menu Items deleted');
    await Menu.insertMany(menuItems);
    console.log('Dummy Data seeded successfully');
    process.exit();
  } catch (error) {
    console.error('Error seeding data: ', error);
    process.exit(1);
  }
};

seedDB();
