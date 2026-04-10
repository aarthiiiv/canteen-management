const express = require('express');
const router = express.Router();
const { login, register, adminLogin, deleteAccount } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/login', login);
router.post('/register', register);
router.post('/admin', adminLogin);
router.delete('/delete-account', protect, deleteAccount);

module.exports = router;
