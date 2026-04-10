const mongoose = require('mongoose');

const menuSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  availability: { type: Boolean, default: true },
  isSpecial: { type: Boolean, default: false },
  category: {
    type: String,
    required: true
  },
    ratings: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
        userName: { type: String, default: 'Anonymous' },
        rating: { type: Number, required: true },
        comment: { type: String, required: false },
        createdAt: { type: Date, default: Date.now },
        editsThisMonth: { type: Number, default: 0 },
        lastEditDate: { type: Date }
      }
    ],
    averageRating: { type: Number, default: 0 },
    numReviews: { type: Number, default: 0 }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Menu', menuSchema);
