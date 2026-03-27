const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/apiResponse');
const { asyncHandler } = require('../middleware/errorHandler');

// Delivery charge threshold and amount
const FREE_DELIVERY_THRESHOLD = 500;
const DELIVERY_CHARGE = 40;

/**
 * Calculate delivery charge based on order total
 * @param {number} totalAmount - Order total amount
 * @returns {number} Delivery charge
 */
const calculateDeliveryCharge = (totalAmount) => {
  return totalAmount >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_CHARGE;
};

/**
 * @desc    Create new order from cart
 * @route   POST /api/orders
 * @access  Private
 */
const createOrder = asyncHandler(async (req, res) => {
  const { shippingAddress, discountCode } = req.body;

  // Get user's cart
  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');

  if (!cart || cart.items.length === 0) {
    res.status(400);
    throw new Error('Cart is empty');
  }

  // Validate stock availability
  for (const item of cart.items) {
    if (item.product.stock < item.quantity) {
      res.status(400);
      throw new Error(`Insufficient stock for ${item.product.name}`);
    }
  }

  // Calculate totals
  const totalAmount = cart.items.reduce((total, item) => {
    return total + item.quantity * item.product.price;
  }, 0);

  const deliveryCharge = calculateDeliveryCharge(totalAmount);

  // Calculate discount (can be extended with coupon logic)
  let discount = 0;
  if (discountCode) {
    // Example: 10% discount for code 'SAVE10'
    if (discountCode.toUpperCase() === 'SAVE10') {
      discount = Math.round(totalAmount * 0.1);
    }
  }

  // Create order items
  const orderItems = cart.items.map((item) => ({
    product: item.product._id,
    quantity: item.quantity,
    price: item.product.price,
  }));

  // Create order
  const order = await Order.create({
    user: req.user._id,
    items: orderItems,
    totalAmount,
    deliveryCharge,
    discount,
    shippingAddress,
    status: 'pending',
  });

  // Update product stock
  for (const item of cart.items) {
    await Product.findByIdAndUpdate(item.product._id, {
      $inc: { stock: -item.quantity },
    });
  }

  // Clear cart after order creation
  cart.items = [];
  await cart.save();

  // Populate and return order
  const populatedOrder = await Order.findById(order._id)
    .populate('items.product', 'name image')
    .populate('user', 'name email');

  res.status(201).json(
    successResponse('Order created successfully', populatedOrder)
  );
});

/**
 * @desc    Get user's orders
 * @route   GET /api/orders
 * @access  Private
 */
const getOrders = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, status } = req.query;

  const filter = { user: req.user._id };
  if (status) {
    filter.status = status;
  }

  const skip = (Number(page) - 1) * Number(limit);

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate('items.product', 'name image')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Order.countDocuments(filter),
  ]);

  res.json(paginatedResponse(orders, page, limit, total));
});

/**
 * @desc    Get single order by ID
 * @route   GET /api/orders/:id
 * @access  Private
 */
const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findOne({
    _id: req.params.id,
    user: req.user._id,
  })
    .populate('items.product', 'name image category')
    .populate('user', 'name email phone');

  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  res.json(successResponse('Order retrieved successfully', order));
});

/**
 * @desc    Update order status (Admin only)
 * @route   PUT /api/orders/:id/status
 * @access  Private/Admin
 */
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  const order = await Order.findById(req.params.id);

  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  // Validate status transition
  const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
  if (!validStatuses.includes(status)) {
    res.status(400);
    throw new Error('Invalid status');
  }

  // If cancelling, restore stock
  if (status === 'cancelled' && order.status !== 'cancelled') {
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity },
      });
    }
  }

  order.status = status;
  await order.save();

  const populatedOrder = await Order.findById(order._id)
    .populate('items.product', 'name image')
    .populate('user', 'name email');

  res.json(
    successResponse('Order status updated', populatedOrder)
  );
});

module.exports = {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
};
