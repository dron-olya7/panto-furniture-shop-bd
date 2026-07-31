const Product = require('../models/Product');

exports.getProducts = async (req, res, next) => {
  try {
    const { category, minPrice, maxPrice, search, sort, page = 1, limit = 12 } = req.query;

    const filters = {
      category,
      minPrice: minPrice ? parseFloat(minPrice) : undefined,
      maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
      search,
      sort,
      limit: parseInt(limit),
      offset: (parseInt(page) - 1) * parseInt(limit)
    };

    // Чистим фильтры от undefined
    Object.keys(filters).forEach(key => filters[key] === undefined && delete filters[key]);

    const products = await Product.findAll(filters);
    const total = await Product.getCount(filters);

    res.json({
      products,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    next(error); // Передаем ошибку в глобальный обработчик
  }
};

exports.getCategories = async (req, res, next) => {
  try {
    const categories = await Product.getCategories();
    res.json({ categories });
  } catch (error) {
    next(error);
  }
};

exports.getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    const related = await Product.findRelated(product.category, product.id);
    res.json({ product, related });
  } catch (error) {
    next(error);
  }
};