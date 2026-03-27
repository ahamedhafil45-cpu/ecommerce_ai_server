const Product = require('../models/Product');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/apiResponse');
const { asyncHandler } = require('../middleware/errorHandler');

/**
 * @desc    Get all products with search, filter, and pagination
 * @route   GET /api/products
 * @access  Public
 */
const getAllProducts = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    search = '',
    category = '',
    tab = '',
    minPrice = 0,
    maxPrice = Infinity,
    sortBy = 'createdAt',
    order = 'desc',
  } = req.query;

  // Build filter object
  const filter = {};

  // Search by name or description
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];
  }

  // Filter by category
  if (category) {
    filter.category = { $regex: category, $options: 'i' };
  }

  // Filter by tab
  if (tab && tab !== 'all') {
    filter.tab = tab;
  }

  // Filter by price range
  if (minPrice || maxPrice !== Infinity) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice !== Infinity) filter.price.$lte = Number(maxPrice);
  }

  // Build sort object
  const sort = {};
  sort[sortBy] = order === 'asc' ? 1 : -1;

  // Calculate pagination
  const skip = (Number(page) - 1) * Number(limit);

  // Execute query
  const [products, total] = await Promise.all([
    Product.find(filter).sort(sort).skip(skip).limit(Number(limit)),
    Product.countDocuments(filter),
  ]);

  res.json(paginatedResponse(products, page, limit, total));
});

/**
 * @desc    Get single product by ID
 * @route   GET /api/products/:id
 * @access  Public
 */
const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (product) {
    res.json(successResponse('Product retrieved successfully', product));
  } else {
    res.status(404);
    throw new Error('Product not found');
  }
});

/**
 * @desc    Create a new product
 * @route   POST /api/products
 * @access  Private/Admin
 */
const createProduct = asyncHandler(async (req, res) => {
  const {
    name,
    category,
    price,
    originalPrice,
    image,
    badge,
    rating,
    tab,
    description,
    stock,
  } = req.body;

  const product = await Product.create({
    name,
    category,
    price,
    originalPrice,
    image,
    badge,
    rating,
    tab,
    description,
    stock,
  });

  res.status(201).json(
    successResponse('Product created successfully', product)
  );
});

/**
 * @desc    Update a product
 * @route   PUT /api/products/:id
 * @access  Private/Admin
 */
const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (product) {
    product.name = req.body.name || product.name;
    product.category = req.body.category || product.category;
    product.price = req.body.price !== undefined ? req.body.price : product.price;
    product.originalPrice = req.body.originalPrice !== undefined ? req.body.originalPrice : product.originalPrice;
    product.image = req.body.image || product.image;
    product.badge = req.body.badge !== undefined ? req.body.badge : product.badge;
    product.rating = req.body.rating !== undefined ? req.body.rating : product.rating;
    product.tab = req.body.tab || product.tab;
    product.description = req.body.description || product.description;
    product.stock = req.body.stock !== undefined ? req.body.stock : product.stock;

    const updatedProduct = await product.save();

    res.json(
      successResponse('Product updated successfully', updatedProduct)
    );
  } else {
    res.status(404);
    throw new Error('Product not found');
  }
});

/**
 * @desc    Delete a product
 * @route   DELETE /api/products/:id
 * @access  Private/Admin
 */
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (product) {
    await Product.deleteOne({ _id: product._id });
    res.json(successResponse('Product deleted successfully'));
  } else {
    res.status(404);
    throw new Error('Product not found');
  }
});

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
