const express = require('express');
const router = express.Router();
const ordersController = require('../controllers/orders');

router.post('/', ordersController.create);
router.get('/', ordersController.getAll);
router.patch('/:id/status', ordersController.updateStatus);

module.exports = router;