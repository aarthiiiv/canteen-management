const express = require('express');
const router = express.Router();
const {
  getMenuItems,
  addMenuItem,
  updateMenuItem,
  deleteMenuItem,
  createItemReview
} = require('../controllers/menuController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.route('/')
  .get(getMenuItems)
  .post(protect, adminOnly, addMenuItem);

router.route('/:id')
  .put(protect, adminOnly, updateMenuItem)
  .delete(protect, adminOnly, deleteMenuItem);

router.route('/:id/reviews').post(protect, createItemReview);

module.exports = router;
