const express = require('express');
const router = express.Router();
const { placeOrder, submitPayment, getMyOrders, getOrders, updateOrderStatus, verifyPayment, confirmReceipt, submitComplaint } = require('../controllers/orderController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.route('/')
  .post(protect, placeOrder)
  .get(protect, adminOnly, getOrders);

router.route('/myorders').get(protect, getMyOrders);

router.route('/:orderId/pay').post(protect, submitPayment);

router.route('/:orderId/status').put(protect, adminOnly, updateOrderStatus);

router.route('/:orderId/verify-payment').put(protect, adminOnly, verifyPayment);

router.route('/:orderId/confirm-receipt').put(protect, confirmReceipt);

router.route('/:orderId/complaint').put(protect, submitComplaint);

module.exports = router;
