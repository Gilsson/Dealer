const express = require('express');
const router = express.Router();
const reviewsController = require('../controllers/reviews.controller');


// router.get('/list/', basketController.getBasketItems);
// router.get('/id', basketController.getBasketId);
// router.get('/', basketController.getBaskets);
router.post('/', reviewsController.createReview);
router.get('/', reviewsController.getReviews);
router.put('/:id', reviewsController.updateReview);
router.delete('/:id', reviewsController.deleteReview);
// router.post('/list/', basketController.addToBasket);
// router.put('/:id', basketController.updateBasket);
// router.put('/list/:id', basketController.updateBasketItems);
// router.delete('/:id', basketController.deleteBasket);
// router.delete('/list/:id', basketController.deleteBasketItem);

module.exports = router;