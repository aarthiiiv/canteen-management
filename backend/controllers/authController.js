const User = require('../models/UserModel');
const jwt = require('jsonwebtoken');

const generateToken = (id, objectId, role) => {
  return jwt.sign({ id, objectId, role }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

const GRACE_DAYS = 30;

// @desc    Student/Staff Login
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  const { id } = req.body;
  if (!id) return res.status(400).json({ message: 'ID is required' });

  try {
    // First try normal id, then check originalId for grace-period accounts
    let user = await User.findOne({ id });
    if (!user) user = await User.findOne({ originalId: id, isDeleted: true });

    if (user) {
      // ── Grace period restore logic ────────────────────────────────────
      if (user.isDeleted && user.deletedAt) {
        const daysSince = (Date.now() - new Date(user.deletedAt)) / (1000 * 60 * 60 * 24);

        if (daysSince <= GRACE_DAYS) {
          // Within 30 days — restore the account automatically
          user.id          = user.originalId;
          user.name        = user.originalName;
          user.phone       = user.originalPhone       || '';
          user.department  = user.originalDepartment  || '';
          user.year        = user.originalYear        || '';
          user.section     = user.originalSection     || '';
          user.designation = user.originalDesignation || '';
          user.isVerified  = true;
          user.isDeleted   = false;
          user.deletedAt   = null;
          user.originalId  = null;
          user.originalName = null;
          user.originalPhone = null;
          user.originalDepartment = null;
          user.originalYear = null;
          user.originalSection = null;
          user.originalDesignation = null;
          await user.save();

          return res.json({
            _id: user._id, id: user.id, name: user.name, department: user.department,
            year: user.year, section: user.section, role: user.role, phone: user.phone,
            token: generateToken(user.id, user._id, user.role),
            accountRestored: true,
            message: 'Welcome back! Your account has been restored.',
          });
        } else {
          // Past 30 days — permanent delete (wipe personal info entirely)
          user.name        = 'Deleted User';
          user.phone       = '';
          user.year        = '';
          user.section     = '';
          user.designation = '';
          user.department  = user.originalDepartment || user.department;
          user.isVerified  = false;
          user.originalId  = null;
          user.originalName = null;
          user.originalPhone = null;
          user.originalDepartment = null;
          user.originalYear = null;
          user.originalSection = null;
          user.originalDesignation = null;
          await user.save();
          return res.status(403).json({ message: 'This account was permanently deleted after the 30-day grace period.' });
        }
      }

      if (user.isVerified) {
        res.json({
          _id: user._id, id: user.id, name: user.name, department: user.department,
          year: user.year, section: user.section, role: user.role, phone: user.phone,
          token: generateToken(user.id, user._id, user.role),
        });
      } else {
        res.json({ requiresRegistration: true, id: user.id, message: 'Please complete registration.' });
      }
    } else {
      res.json({ requiresRegistration: true, id, message: 'User not found. Please register.' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    First-Time Registration
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res) => {
  const { id, name, department, year, section, designation, role, phone } = req.body;
  const userRole = role === 'staff' ? 'staff' : role === 'admin' ? 'admin' : 'student';

  if (!id || !name || !phone)
    return res.status(400).json({ message: 'Core fields (ID, Name, Phone) are strictly required.' });
  if (userRole === 'student' && (!department || !year || !section))
    return res.status(400).json({ message: 'Student fields are required' });
  if (userRole === 'staff' && !designation)
    return res.status(400).json({ message: 'Staff designation is required' });

  try {
    let user = await User.findOne({ id });
    if (user) {
      user.name = name;
      if (department) user.department = department;
      user.year        = year        || '';
      user.section     = section     || '';
      user.designation = designation || '';
      user.phone       = phone;
      user.role        = userRole;
      user.isVerified  = true;
      await user.save();
    } else {
      user = await User.create({
        id, name, department: department || 'Admin',
        year: year || '', section: section || '',
        designation: designation || '', phone, role: userRole, isVerified: true,
      });
    }
    res.status(201).json({
      _id: user._id, id: user.id, name: user.name, department: user.department,
      year: user.year, section: user.section, designation: user.designation,
      role: user.role, phone: user.phone,
      token: generateToken(user.id, user._id, user.role),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Admin Login
// @route   POST /api/auth/admin
// @access  Public
const adminLogin = async (req, res) => {
  const { username, password } = req.body;
  if (username === 'admin' && password === 'admin123') {
    let admin = await User.findOne({ id: 'admin' });
    if (!admin) {
      admin = await User.create({ id: 'admin', name: 'Master Admin', role: 'admin', isVerified: true });
    } else if (admin.role !== 'admin') {
      admin.role = 'admin'; await admin.save();
    }
    res.json({
      _id: admin._id, id: admin.id, name: admin.name, role: admin.role, phone: admin.phone,
      token: generateToken(admin.id, admin._id, admin.role),
    });
  } else {
    res.status(401).json({ message: 'Invalid Admin Credentials' });
  }
};

// @desc    Soft-delete own account with 30-day grace period
// @route   DELETE /api/auth/delete-account
// @access  Private
const deleteAccount = async (req, res) => {
  try {
    const user = await User.findById(req.user.objectId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.role === 'admin') return res.status(403).json({ message: 'Admin account cannot be deleted this way' });

    // Save original info for possible restore
    user.originalId          = user.id;
    user.originalName        = user.name;
    user.originalPhone       = user.phone;
    user.originalDepartment  = user.department;
    user.originalYear        = user.year;
    user.originalSection     = user.section;
    user.originalDesignation = user.designation;

    // Mark as deleted — keep real name/dept so admin orders still show real info
    user.isDeleted  = true;
    user.deletedAt  = new Date();
    user.isVerified = false;
    // Change id so they can't log in normally — but keep name/dept for admin history
    user.id = `PENDING_DELETE_${user._id}`;

    await user.save();
    res.json({ message: 'Account scheduled for deletion. You have 30 days to restore it.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { login, register, adminLogin, deleteAccount };
