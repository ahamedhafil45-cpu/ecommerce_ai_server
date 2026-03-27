const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { successResponse, errorResponse } = require('../utils/apiResponse');
const { asyncHandler } = require('../middleware/errorHandler');

/**
 * @desc    Get user's cart
 * @route   GET /api/cart
 * @access  Private
 */
const getCart = asyncHandler(async (req, res) => {
  let cart = await Cart.findOne({ user: req.user._id }).populate(
    'items.product',
    'name price image stock badge'
  );

  if (!cart) {
    // Create empty cart if doesn't exist
    cart = await Cart.create({
      user: req.user._id,
      items: [],
    });
  }

  res.json(successResponse('Cart retrieved successfully', cart));
});

/**
 * @desc    Add item to cart
 * @route   POST /api/cart
 * @access  Private
 */
const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body;

  // Check if product exists
  const product = await Product.findById(productId);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  // Check stock availability
  if (product.stock < quantity) {
    res.status(400);
    throw new Error('Insufficient stock');
  }

  // Find or create cart
  let cart = await Cart.findOne({ user: req.user._id });

  if (!cart) {
    cart = new Cart({
      user: req.user._id,
      items: [],
    });
  }

  // Check if item already in cart
  const itemIndex = cart.items.findIndex(
    (item) => item.product.toString() === productId
  );

  if (itemIndex > -1) {
    // Update quantity if item exists
    const newQuantity = cart.items[itemIndex].quantity + Number(quantity);
    if (product.stock < newQuantity) {
      res.status(400);
      throw new Error('Insufficient stock for updated quantity');
    }
    cart.items[itemIndex].quantity = newQuantity;
  } else {
    // Add new item
    cart.items.push({
      product: productId,
      quantity: Number(quantity),
    });
  }

  await cart.save();

  // Populate and return updated cart
  const populatedCart = await Cart.findById(cart._id).populate(
    'items.product',
    'name price image stock badge'
  );

  res.status(201).json(
    successResponse('Item added to cart', populatedCart)
  );
});

/**
 * @desc    Update cart item quantity
 * @route   PUT /api/cart/:productId
 * @access  Private
 */
const updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body;
  const { productId } = req.params;

  // Check if product exists
  const product = await Product.findById(productId);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  // Check stock availability
  if (product.stock < quantity) {
    res.status(400);
    throw new Error('Insufficient stock');
  }

  // Find cart
  const cart = await Cart.findOne({ user: req.user._id });

  if (!cart) {
    res.status(404);
    throw new Error('Cart not found');
  }

  // Find item in cart
  const itemIndex = cart.items.findIndex(
    (item) => item.product.toString() === productId
  );

  if (itemIndex === -1) {
    res.status(404);
    throw new Error('Item not found in cart');
  }

  if (quantity <= 0) {
    // Remove item if quantity is 0 or less
    cart.items.splice(itemIndex, 1);
  } else {
    // Update quantity
    cart.items[itemIndex].quantity = Number(quantity);
  }

  await cart.save();

  // Populate and return updated cart
  const populatedCart = await Cart.findById(cart._id).populate(
    'items.product',
    'name price image stock badge'
  );

  res.json(successResponse('Cart updated', populatedCart));
});

/**
 * @desc    Remove item from cart
 * @route   DELETE /api/cart/:productId
 * @access  Private
 */
const removeCartItem = asyncHandler(async (req, res) => {
  const { productId } = req.params;

  const cart = await Cart.findOne({ user: req.user._id });

  if (!cart) {
    res.status(404);
    throw new Error('Cart not found');
  }

  // Remove item from cart
  cart.items = cart.items.filter(
    (item) => item.product.toString() !== productId
  );

  await cart.save();

  // Populate and return updated cart
  const populatedCart = await Cart.findById(cart._id).populate(
    'items.product',
    'name price image stock badge'
  );

  res.json(successResponse('Item removed from cart', populatedCart));
});

/**
 * @desc    Clear entire cart
 * @route   DELETE /api/cart
 * @access  Private
 */
const clearCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });

  if (!cart) {
    res.status(404);
    throw new Error('Cart not found');
  }

  cart.items = [];
  await cart.save();

  res.json(successResponse('Cart cleared', cart));
});

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
};
