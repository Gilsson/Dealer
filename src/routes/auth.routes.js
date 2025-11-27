const express = require('express');
const router = express.Router();

const authController = require('../controllers/auth.controller');

router.post('/login', authController.loginEmail);
router.post('/register', authController.registerEmail);
router.post('/logout', authController.logout);
router.get('/user', authController.getUser);
// router.get('/auth/google', (req, res, next) => authController.loginGoogle(req, res, next));
router.post("/google", authController.loginGoogle);
router.post("/google/register", authController.registerGoogle);
router.get('/github/callback', async (req, res) => {
    authController.githubCallback(req, res);
  });
  

module.exports = router;