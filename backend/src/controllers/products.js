const Product = require('../models/Product');

exports.getAll = async (req, res) => {
  try {
    const { category, minPrice, maxPrice, search, sort, limit = 12, page = 1 } = req.query;
    const offset = (page - 1) * limit;

    const filters = { category, minPrice, maxPrice, search, sort, limit, offset };
    const products = await Product.findAll(filters);
    const total = await Product.getCount(filters);

    res.json({
      products,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.getOne = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    const related = await Product.findRelated(product.category, product.id);
    res.json({ product, related });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.getCategories = async (req, res) => {
  try {
    const categories = await Product.getCategories();
    res.json({ categories });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};