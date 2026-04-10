const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, default: '' },
  department: { type: String, default: '' },
  year: { type: String, default: '' },
  section: { type: String },
  designation: { type: String },
  phone: { type: String, default: '' },
  role: { type: String, enum: ['student', 'staff', 'admin'], default: 'student' },
  isVerified: { type: Boolean, default: false },
  updateRequest: { type: String, default: 'None' },

  // Soft-delete / grace period fields
  deletedAt: { type: Date, default: null },          // set when user deletes account
  isDeleted: { type: Boolean, default: false },       // true after soft-delete
  originalId: { type: String, default: null },        // stores real ID during grace period
  originalName: { type: String, default: null },      // stores real name during grace period
  originalPhone: { type: String, default: null },
  originalDepartment: { type: String, default: null },
  originalYear: { type: String, default: null },
  originalSection: { type: String, default: null },
  originalDesignation: { type: String, default: null },
}, {
  timestamps: true,
});

module.exports = mongoose.model('User', userSchema);
