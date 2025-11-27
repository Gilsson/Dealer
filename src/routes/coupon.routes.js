const express = require('express');
const router = express.Router();
const couponController = require('../controllers/coupon.controller');



router.post('/:car_id', couponController.addCouponToCar);

router.get('/:car_id', couponController.getCarCoupons);

module.exports = router;