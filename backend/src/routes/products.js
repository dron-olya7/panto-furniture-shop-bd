const express = require('express');
const router = express.Router();
const productsController = require('../controllers/products');

router.get('/', productsController.getAll);
router.get('/categories', productsController.getCategories);
router.get('/:id', productsController.getOne);

module.exports = router;