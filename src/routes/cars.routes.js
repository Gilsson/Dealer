const express = require('express');
const router = express.Router();
const authenticateJWT = require('../middleware/auth')
const carsController = require('../controllers/cars.controller');

router.get('/', carsController.getCars);
router.delete('/:id', carsController.deleteCar);
router.get('/user_cars', authenticateJWT, carsController.getUserCars);
router.get('/:id', carsController.getCar);
router.get('/brand/', carsController.getBrands);
router.get('/brand/:id', carsController.getBrand);
router.post('/', carsController.createCar);
router.put('/image/', carsController.editImage);
router.put('/:id', carsController.updateCar);
router.post('/brand/', carsController.createBrand);
router.post('/image/', carsController.addImage);
router.delete('/brand/:id', carsController.deleteBrand);
router.put('/brand/:id', carsController.updateBrand);
// router.delete('/:id', rolesController.deleteRole);

module.exports = router;