const Order = require('../models/OrderModel');

// Utility to generate unique short IDs
function generateOrderId(department) {
  const rs = Math.random().toString(36).substring(2, 6).toUpperCase();
  const dateStr = Date.now().toString().slice(-4);
  return `ORD-${department}-${dateStr}-${rs}`;
}

// @desc    Place a new order
// @route   POST /api/orders
// @access  Private
const placeOrder = async (req, res) => {
  const { items, totalAmount } = req.body;

  if (items && items.length === 0) {
    return res.status(400).json({ message: 'No order items' });
  }

  try {
    const orderId = generateOrderId('SMC');
    
    const order = new Order({
      orderId,
      userId: req.user.objectId,
      items,
      totalAmount,
      orderStatus: 'Pending',
      paymentStatus: 'Unpaid'
    });

    const createdOrder = await order.save();
    res.status(201).json(createdOrder);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Submit payment proof or COD choice
// @route   POST /api/orders/:orderId/pay
// @access  Private
const submitPayment = async (req, res) => {
  const { transactionId, deliveryLocation } = req.body;
  // Screenshot upload handling would ideally go here via multer.

  try {
    const order = await Order.findOne({ orderId: req.params.orderId });

    if (order) {
      order.transactionId = transactionId;
      if (deliveryLocation) order.deliveryLocation = deliveryLocation;
      
      // Auto-Approve the incoming UPI order for immediate physical pickup
      order.paymentStatus = 'Paid';
      order.orderStatus = 'Preparing';

      const updatedOrder = await order.save();
      res.json(updatedOrder);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user orders (History)
// @route   GET /api/orders/myorders
// @access  Private
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user.objectId }).populate('userId', 'id name department year section designation role isDeleted deletedAt originalId').populate('items.menuItem', 'name price').sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all orders (Admin)
// @route   GET /api/orders
// @access  Private/Admin
const getOrders = async (req, res) => {
  try {
    const orders = await Order.find({}).populate('userId', 'id name department year section designation role isDeleted deletedAt originalId').populate('items.menuItem', 'name').sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update order status
// @route   PUT /api/orders/:orderId/status
// @access  Private/Admin
const updateOrderStatus = async (req, res) => {
  const { orderStatus } = req.body;
  try {
    const order = await Order.findOne({ orderId: req.params.orderId });
    if (order) {
      order.orderStatus = orderStatus;
      await order.save();
      res.json(order);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Verify Payment
// @route   PUT /api/orders/:orderId/verify-payment
// @access  Private/Admin
const verifyPayment = async (req, res) => {
  const { paymentStatus } = req.body; // 'Paid' or 'Failed'
  try {
    const order = await Order.findOne({ orderId: req.params.orderId });
    if (order) {
      order.paymentStatus = paymentStatus;
      await order.save();
      res.json(order);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    User confirms receipt of order
// @route   PUT /api/orders/:orderId/confirm-receipt
// @access  Private
const confirmReceipt = async (req, res) => {
  try {
    const order = await Order.findOne({ orderId: req.params.orderId, userId: req.user.objectId });
    if (order) {
      order.orderStatus = 'Delivered';
      if (order.transactionId === 'CASH_ON_DELIVERY') {
        order.paymentStatus = 'Paid';
      }
      await order.save();
      res.json(order);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Submit complaint for an order
// @route   PUT /api/orders/:orderId/complaint
// @access  Private
const submitComplaint = async (req, res) => {
  const { complaint } = req.body;
  try {
    const order = await Order.findOne({ orderId: req.params.orderId, userId: req.user.objectId });
    if (order) {
      order.complaint = complaint;
      order.complaintStatus = 'Open';
      await order.save();
      res.json(order);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { placeOrder, submitPayment, getMyOrders, getOrders, updateOrderStatus, verifyPayment, confirmReceipt, submitComplaint };
