const express = require('express');
const CustomerController = require('../controllers/customerController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const { validateProfile } = require('../middleware/validation');

const router = express.Router();

// Get all customers (Admin only)
router.get('/', authenticateToken, requireAdmin, CustomerController.getAllCustomers);

// Get customer profile
router.get('/profile', authenticateToken, CustomerController.getProfile);

// Update customer profile
router.put('/profile', authenticateToken, validateProfile, CustomerController.updateProfile);

// Delete customer (Admin only)
router.delete('/:id', authenticateToken, requireAdmin, CustomerController.deleteCustomer);

// Get dashboard statistics (Admin only)
router.get('/statistics', authenticateToken, requireAdmin, CustomerController.getStatistics);

module.exports = router;