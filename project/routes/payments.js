const express = require('express');
const PaymentController = require('../controllers/paymentController');
const { authenticateToken } = require('../middleware/auth');
const { paymentLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

// Create Razorpay order
router.post('/create-order', authenticateToken, paymentLimiter, PaymentController.createOrder);

// Verify payment
router.post('/verify', authenticateToken, paymentLimiter, PaymentController.verifyPayment);

module.exports = router;