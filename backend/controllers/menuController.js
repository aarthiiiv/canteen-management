const Menu = require('../models/MenuModel');

// @desc    Get all menu items
// @route   GET /api/menu
// @access  Public
const getMenuItems = async (req, res) => {
  try {
    const items = await Menu.find({});
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add a menu item
// @route   POST /api/menu
// @access  Private/Admin
const addMenuItem = async (req, res) => {
  const { name, price, availability, category, isSpecial } = req.body;
  try {
    const item = await Menu.create({ name, price, availability, category, isSpecial });
    res.status(201).json(item);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a menu item
// @route   PUT /api/menu/:id
// @access  Private/Admin
const updateMenuItem = async (req, res) => {
  try {
    const item = await Menu.findById(req.params.id);
    if (item) {
      item.name = req.body.name || item.name;
      item.price = req.body.price || item.price;
      item.availability = req.body.availability !== undefined ? req.body.availability : item.availability;
      item.category = req.body.category || item.category;
      item.isSpecial = req.body.isSpecial !== undefined ? req.body.isSpecial : item.isSpecial;

      const updatedItem = await item.save();
      res.json(updatedItem);
    } else {
      res.status(404).json({ message: 'Item not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a menu item
// @route   DELETE /api/menu/:id
// @access  Private/Admin
const deleteMenuItem = async (req, res) => {
  try {
    const item = await Menu.findById(req.params.id);
    if (item) {
      await Menu.deleteOne({ _id: req.params.id });
      res.json({ message: 'Item removed' });
    } else {
      res.status(404).json({ message: 'Item not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create or update menu review
// @route   POST /api/menu/:id/reviews
// @access  Private
const createItemReview = async (req, res) => {
  const { rating, comment } = req.body;
  try {
    const item = await Menu.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });

    const reviewIndex = item.ratings.findIndex(r => r.user.toString() === req.user.objectId.toString());
    const now = new Date();

    if (reviewIndex !== -1) {
      const existingReview = item.ratings[reviewIndex];
      const lastEditMonth = existingReview.lastEditDate ? existingReview.lastEditDate.getMonth() : -1;
      
      if (lastEditMonth !== -1 && lastEditMonth !== now.getMonth()) {
        existingReview.editsThisMonth = 0;
      }
      if (existingReview.editsThisMonth >= 4) {
        return res.status(400).json({ message: 'Monthly review edit limit (4) reached.' });
      }

      existingReview.rating = Number(rating);
      existingReview.comment = comment;
      existingReview.editsThisMonth += 1;
      existingReview.lastEditDate = now;
      existingReview.userName = req.user.name || existingReview.userName;
    } else {
      item.ratings.push({ 
        user: req.user.objectId, 
        userName: req.user.name || 'Student',
        rating: Number(rating), 
        comment,
        createdAt: now,
        editsThisMonth: 0
      });
    }

    item.numReviews = item.ratings.length;
    item.averageRating = item.ratings.reduce((acc, i) => i.rating + acc, 0) / item.ratings.length;

    await item.save();
    res.status(201).json({ message: 'Review successfully saved' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getMenuItems, addMenuItem, updateMenuItem, deleteMenuItem, createItemReview };
