const Service = require('../models/Service');

class ServiceController {
  // Get all services
  static async getAllServices(req, res) {
    try {
      const services = await Service.findAll();
      res.json(services);
    } catch (error) {
      console.error('Get services error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  }

  // Get single service
  static async getServiceById(req, res) {
    try {
      const service = await Service.findById(req.params.id);
      
      if (!service) {
        return res.status(404).json({ message: 'Service not found' });
      }
      
      res.json(service);
    } catch (error) {
      console.error('Get service error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  }

  // Create service (Admin only)
  static async createService(req, res) {
    try {
      const { name, description, price, duration } = req.body;
      
      if (!name || !price || !duration) {
        return res.status(400).json({ message: 'Name, price, and duration are required' });
      }
      
      const serviceId = await Service.create({
        name,
        description: description || null,
        price,
        duration
      });
      
      const newService = await Service.findById(serviceId);
      
      // Emit real-time update
      if (req.io) {
        req.io.emit('servicesUpdated', newService);
      }
      
      res.status(201).json(newService);
    } catch (error) {
      console.error('Create service error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  }

  // Update service (Admin only)
  static async updateService(req, res) {
    try {
      const { name, description, price, duration } = req.body;
      
      if (!name || !price || !duration) {
        return res.status(400).json({ message: 'Name, price, and duration are required' });
      }
      
      const updated = await Service.update(req.params.id, {
        name,
        description: description || null,
        price,
        duration
      });
      
      if (!updated) {
        return res.status(404).json({ message: 'Service not found' });
      }
      
      const updatedService = await Service.findById(req.params.id);
      
      // Emit real-time update
      if (req.io) {
        req.io.emit('servicesUpdated', updatedService);
      }
      
      res.json(updatedService);
    } catch (error) {
      console.error('Update service error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  }

  // Delete service (Admin only)
  static async deleteService(req, res) {
    try {
      const deleted = await Service.delete(req.params.id);
      
      if (!deleted) {
        return res.status(404).json({ message: 'Service not found' });
      }
      
      // Emit real-time update
      if (req.io) {
        req.io.emit('serviceDeleted', { id: req.params.id });
      }
      
      res.json({ message: 'Service deleted successfully' });
    } catch (error) {
      console.error('Delete service error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  }
}

module.exports = ServiceController;