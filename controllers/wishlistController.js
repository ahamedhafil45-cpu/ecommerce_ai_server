const Wishlist = require('../models/Wishlist');
const Product = require('../models/Product');
const { successResponse, errorResponse } = require('../utils/apiResponse');
const { asyncHandler } = require('../middleware/errorHandler');

/**
 * @desc    Get user's wishlist
 * @route   GET /api/wishlist
 * @access  Private
 */
const getWishlist = asyncHandler(async (req, res) => {
  let wishlist = await Wishlist.findOne({ user: req.user._id }).populate(
    'products',
    'name price image stock badge rating category'
  );

  if (!wishlist) {
    // Create empty wishlist if doesn't exist
    wishlist = await Wishlist.create({
      user: req.user._id,
      products: [],
    });
  }

  res.json(successResponse('Wishlist retrieved successfully', wishlist));
});

/**
 * @desc    Toggle product in wishlist (add if not exists, remove if exists)
 * @route   POST /api/wishlist
 * @access  Private
 */
const toggleWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.body;

  // Check if product exists
  const product = await Product.findById(productId);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  // Find or create wishlist
  let wishlist = await Wishlist.findOne({ user: req.user._id });

  if (!wishlist) {
    wishlist = new Wishlist({
      user: req.user._id,
      products: [],
    });
  }

  // Check if product already in wishlist
  const productIndex = wishlist.products.findIndex(
    (id) => id.toString() === productId
  );

  let action;
  if (productIndex > -1) {
    // Remove product if already in wishlist
    wishlist.products.splice(productIndex, 1);
    action = 'removed';
  } else {
    // Add product to wishlist
    wishlist.products.push(productId);
    action = 'added';
  }

  await wishlist.save();

  // Populate and return updated wishlist
  const populatedWishlist = await Wishlist.findById(wishlist._id).populate(
    'products',
    'name price image stock badge rating category'
  );

  res.json(
    successResponse(`Product ${action} from wishlist`, {
      wishlist: populatedWishlist,
      action,
    })
  );
});

/**
 * @desc    Remove product from wishlist
 * @route   DELETE /api/wishlist/:productId
 * @access  Private
 */
const removeFromWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.params;

  const wishlist = await Wishlist.findOne({ user: req.user._id });

  if (!wishlist) {
    res.status(404);
    throw new Error('Wishlist not found');
  }

  // Remove product from wishlist
  wishlist.products = wishlist.products.filter(
    (id) => id.toString() !== productId
  );

  await wishlist.save();

  // Populate and return updated wishlist
  const populatedWishlist = await Wishlist.findById(wishlist._id).populate(
    'products',
    'name price image stock badge rating category'
  );

  res.json(
    successResponse('Product removed from wishlist', populatedWishlist)
  );
});

module.exports = {
  getWishlist,
  toggleWishlist,
  removeFromWishlist,
};
