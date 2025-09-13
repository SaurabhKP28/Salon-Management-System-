const Customer = require('../models/Customer');

class CustomerController {
  // Get all customers (Admin only)
  static async getAllCustomers(req, res) {
    try {
      const { search } = req.query;
      const customers = await Customer.findAll(search);
      res.json(customers);
    } catch (error) {
      console.error('Get customers error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  }

  // Get customer profile
  static async getProfile(req, res) {
    try {
      const profile = await Customer.findById(req.user.id);
      
      if (!profile) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      res.json(profile);
    } catch (error) {
      console.error('Get profile error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  }

  // Update customer profile
  static async updateProfile(req, res) {
    try {
      const { name, mobile_number, city, apartment_number, address } = req.body;
      
      if (!name) {
        return res.status(400).json({ message: 'Name is required' });
      }
      
      const updated = await Customer.updateProfile(req.user.id, {
        name,
        mobile_number: mobile_number || null,
        city: city || null,
        apartment_number: apartment_number || null,
        address: address || null
      });
      
      if (!updated) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      const updatedProfile = await Customer.findById(req.user.id);
      
      res.json(updatedProfile);
    } catch (error) {
      console.error('Update profile error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  }

  // Delete customer (Admin only)
  static async deleteCustomer(req, res) {
    try {
      const customer = await Customer.findById(req.params.id);
      
      if (!customer) {
        return res.status(404).json({ message: 'Customer not found' });
      }
      
      if (customer.role === 'admin') {
        return res.status(400).json({ message: 'Cannot delete admin user' });
      }
      
      const deleted = await Customer.delete(req.params.id);
      
      if (!deleted) {
        return res.status(404).json({ message: 'Customer not found' });
      }
      
      res.json({ message: 'Customer deleted successfully' });
    } catch (error) {
      console.error('Delete customer error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  }

  // Get dashboard statistics (Admin only)
  static async getStatistics(req, res) {
    try {
      const statistics = await Customer.getStatistics();
      res.json(statistics);
    } catch (error) {
      console.error('Get statistics error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  }
}

module.exports = CustomerController;