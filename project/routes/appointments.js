const express = require('express');
const AppointmentController = require('../controllers/appointmentController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const { validateAppointment } = require('../middleware/validation');

const router = express.Router();

// Get appointments (Admin: all, Customer: own only)
router.get('/', authenticateToken, AppointmentController.getAppointments);

// Create appointment
router.post('/', authenticateToken, validateAppointment, AppointmentController.createAppointment);

// Update appointment status (Admin only)
router.put('/:id/status', authenticateToken, requireAdmin, AppointmentController.updateAppointmentStatus);

// Get available time slots
router.get('/available-slots', AppointmentController.getAvailableSlots);

module.exports = router;