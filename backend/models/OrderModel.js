const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  orderId: { type: String, required: true, unique: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{
    menuItem: { type: mongoose.Schema.Types.ObjectId, ref: 'Menu', required: true },
    quantity: { type: Number, required: true },
    priceAtTime: { type: Number, required: true }
  }],
  totalAmount: { type: Number, required: true },
  orderStatus: { type: String, enum: ['Pending', 'Preparing', 'Ready', 'Delivered', 'Cancelled'], default: 'Pending' },
  paymentStatus: { type: String, enum: ['Unpaid', 'Pending Verification', 'Paid', 'Failed'], default: 'Unpaid' },
  transactionId: { type: String },
  screenshotURL: { type: String },
  deliveryLocation: { type: String, default: 'Canteen Pickup' },
  complaint: { type: String },
  complaintStatus: { type: String, enum: ['Open', 'Resolved'], default: 'Open' }
}, {
  timestamps: true
});

module.exports = mongoose.model('Order', orderSchema);
