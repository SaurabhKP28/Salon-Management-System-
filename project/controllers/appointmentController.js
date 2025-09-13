const Appointment = require('../models/Appointment');
const Service = require('../models/Service');

class AppointmentController {
  // Get appointments (Admin: all, Customer: own only)
  static async getAppointments(req, res) {
    try {
      let appointments;
      
      if (req.user.role === 'customer') {
        appointments = await Appointment.findByCustomerId(req.user.id, req.query.status);
      } else {
        appointments = await Appointment.findAll(req.query.status);
      }
      
      res.json(appointments);
    } catch (error) {
      console.error('Get appointments error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  }

  // Create appointment
  static async createAppointment(req, res) {
    try {
      const { service_id, staff_id, appointment_date, appointment_time } = req.body;
      
      if (!service_id || !staff_id || !appointment_date || !appointment_time) {
        return res.status(400).json({ message: 'All fields are required' });
      }
      
      // Get service price
      const service = await Service.findById(service_id);
      if (!service) {
        return res.status(404).json({ message: 'Service not found' });
      }
      
      // Check if time slot is available
      const isAvailable = await Appointment.isTimeSlotAvailable(staff_id, appointment_date, appointment_time);
      if (!isAvailable) {
        return res.status(400).json({ message: 'Time slot is already booked' });
      }
      
      const appointmentId = await Appointment.create({
        customer_id: req.user.id,
        service_id,
        staff_id,
        appointment_date,
        appointment_time,
        total_amount: service.price
      });
      
      const newAppointment = await Appointment.findById(appointmentId);
      
      res.status(201).json(newAppointment);
    } catch (error) {
      console.error('Create appointment error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  }

  // Update appointment status (Admin only)
  static async updateAppointmentStatus(req, res) {
    try {
      const { status } = req.body;
      
      if (!['pending', 'confirmed', 'completed', 'cancelled'].includes(status)) {
        return res.status(400).json({ message: 'Invalid status' });
      }
      
      const updated = await Appointment.updateStatus(req.params.id, status);
      
      if (!updated) {
        return res.status(404).json({ message: 'Appointment not found' });
      }
      
      const updatedAppointment = await Appointment.findById(req.params.id);
      
      res.json(updatedAppointment);
    } catch (error) {
      console.error('Update appointment error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  }

  // Get available time slots
  static async getAvailableSlots(req, res) {
    try {
      const { staff_id, date } = req.query;
      
      if (!staff_id || !date) {
        return res.status(400).json({ message: 'Staff ID and date are required' });
      }
      
      const availableSlots = await Appointment.getAvailableTimeSlots(staff_id, date);
      
      res.json(availableSlots);
    } catch (error) {
      console.error('Get available slots error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  }
}

module.exports = AppointmentController;