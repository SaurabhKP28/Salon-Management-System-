const express = require('express');
const StaffController = require('../controllers/staffController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const { validateStaff } = require('../middleware/validation');

const router = express.Router();

// Get all staff
router.get('/', StaffController.getAllStaff);

// Get single staff member
router.get('/:id', StaffController.getStaffById);

// Create staff member (Admin only)
router.post('/', authenticateToken, requireAdmin, validateStaff, StaffController.createStaff);

// Update staff member (Admin only)
router.put('/:id', authenticateToken, requireAdmin, validateStaff, StaffController.updateStaff);

// Delete staff member (Admin only)
router.delete('/:id', authenticateToken, requireAdmin, StaffController.deleteStaff);

module.exports = router;