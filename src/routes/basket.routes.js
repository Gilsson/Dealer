const express = require('express');
const router = express.Router();
const authenticateJWT = require('../middleware/auth'); 
const basketController = require('../controllers/basket.controller');


router.get('/list/', basketController.getBasketItems);
router.get('/id', basketController.getBasketId);
router.get('/', basketController.getBaskets);
router.post('/', basketController.createBasket);
router.post('/list/', basketController.addToBasket);
router.put('/:id', basketController.updateBasket);
router.put('/list/:id', basketController.updateBasketItems);
router.delete('/:id', basketController.deleteBasket);
router.delete('/list/:id', basketController.deleteBasketItem);

module.exports = router;