const express = require('express');
const AuthController = require('../controllers/authController');
const { authLimiter } = require('../middleware/rateLimiter');
const { validateSignup, validateLogin } = require('../middleware/validation');

const router = express.Router();

// Register
router.post('/signup', authLimiter, validateSignup, AuthController.signup);

// Login
router.post('/login', authLimiter, validateLogin, AuthController.login);

module.exports = router;