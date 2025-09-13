const express = require('express');
const ServiceController = require('../controllers/serviceController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const { validateService } = require('../middleware/validation');

const router = express.Router();

// Get all services
router.get('/', ServiceController.getAllServices);

// Get single service
router.get('/:id', ServiceController.getServiceById);

// Create service (Admin only)
router.post('/', authenticateToken, requireAdmin, validateService, ServiceController.createService);

// Update service (Admin only)
router.put('/:id', authenticateToken, requireAdmin, validateService, ServiceController.updateService);

// Delete service (Admin only)
router.delete('/:id', authenticateToken, requireAdmin, ServiceController.deleteService);

module.exports = router;