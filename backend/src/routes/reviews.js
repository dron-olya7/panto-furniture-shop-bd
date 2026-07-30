const express = require('express');
const router = express.Router();
const reviewsController = require('../controllers/reviews');

router.get('/', reviewsController.getAll);
router.post('/', reviewsController.create);

module.exports = router;