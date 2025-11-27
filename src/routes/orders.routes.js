const express = require('express');
const router = express.Router();
const ordersController = require('../controllers/orders.controller');


// router.get('/list/', basketController.getBasketItems);
// router.get('/id', basketController.getBasketId);
// router.get('/', basketController.getBaskets);
router.post('/', ordersController.createOrder);
router.post('/add_car', ordersController.addCarToOrder);
router.get('/', ordersController.getUserOrders);
router.get('/payments', ordersController.getUserPayments);
router.post('/payments', ordersController.processPayment);
// router.post('/list/', basketController.addToBasket);
// router.put('/:id', basketController.updateBasket);
// router.put('/list/:id', basketController.updateBasketItems);
// router.delete('/:id', basketController.deleteBasket);
// router.delete('/list/:id', basketController.deleteBasketItem);

module.exports = router;