const express = require('express');
const router = new express.Router();

const userController = require('../controllers/user.controller');
router.get('/', userController.getUsers);
router.post('/', userController.createUser);
router.put('/:id', userController.updateUser);
router.delete('/:id', userController.deleteUser);

module.exports = router;