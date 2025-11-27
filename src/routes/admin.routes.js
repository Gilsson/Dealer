const express = require('express');
const router = express.Router();
const ordersController = require('../controllers/admin.controller');



router.post('/payments', ordersController.submitPayment);
router.get('/payments', ordersController.getPendingPayments);

module.exports = router;