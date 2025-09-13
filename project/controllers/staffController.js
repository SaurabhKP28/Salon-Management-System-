const Staff = require('../models/Staff');

class StaffController {
  // Get all staff
  static async getAllStaff(req, res) {
    try {
      const staff = await Staff.findAll();
      res.json(staff);
    } catch (error) {
      console.error('Get staff error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  }

  // Get single staff member
  static async getStaffById(req, res) {
    try {
      const staff = await Staff.findById(req.params.id);
      
      if (!staff) {
        return res.status(404).json({ message: 'Staff member not found' });
      }
      
      res.json(staff);
    } catch (error) {
      console.error('Get staff member error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  }

  // Create staff member (Admin only)
  static async createStaff(req, res) {
    try {
      const { name, specialization, experience, photo_url, available_days } = req.body;
      
      if (!name) {
        return res.status(400).json({ message: 'Name is required' });
      }
      
      const staffId = await Staff.create({
        name,
        specialization: specialization || null,
        experience: experience || 0,
        photo_url: photo_url || null,
        available_days: available_days || null
      });
      
      const newStaff = await Staff.findById(staffId);
      
      // Emit real-time update
      if (req.io) {
        req.io.emit('staffUpdated', newStaff);
      }
      
      res.status(201).json(newStaff);
    } catch (error) {
      console.error('Create staff error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  }

  // Update staff member (Admin only)
  static async updateStaff(req, res) {
    try {
      const { name, specialization, experience, photo_url, available_days } = req.body;
      
      if (!name) {
        return res.status(400).json({ message: 'Name is required' });
      }
      
      const updated = await Staff.update(req.params.id, {
        name,
        specialization: specialization || null,
        experience: experience || 0,
        photo_url: photo_url || null,
        available_days: available_days || null
      });
      
      if (!updated) {
        return res.status(404).json({ message: 'Staff member not found' });
      }
      
      const updatedStaff = await Staff.findById(req.params.id);
      
      // Emit real-time update
      if (req.io) {
        req.io.emit('staffUpdated', updatedStaff);
      }
      
      res.json(updatedStaff);
    } catch (error) {
      console.error('Update staff error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  }

  // Delete staff member (Admin only)
  static async deleteStaff(req, res) {
    try {
      const deleted = await Staff.delete(req.params.id);
      
      if (!deleted) {
        return res.status(404).json({ message: 'Staff member not found' });
      }
      
      // Emit real-time update
      if (req.io) {
        req.io.emit('staffDeleted', { id: req.params.id });
      }
      
      res.json({ message: 'Staff member deleted successfully' });
    } catch (error) {
      console.error('Delete staff error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  }
}

module.exports = StaffController;