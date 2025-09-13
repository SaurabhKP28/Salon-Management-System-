const db = require('../config/database');

class Service {
  static async findAll() {
    try {
      const [services] = await db.execute(
        'SELECT * FROM services ORDER BY name'
      );
      return services;
    } catch (error) {
      throw error;
    }
  }

  static async findById(id) {
    try {
      const [services] = await db.execute(
        'SELECT * FROM services WHERE id = ?',
        [id]
      );
      return services[0] || null;
    } catch (error) {
      throw error;
    }
  }

  static async create(serviceData) {
    try {
      const { name, description, price, duration } = serviceData;
      
      const [result] = await db.execute(
        'INSERT INTO services (name, description, price, duration) VALUES (?, ?, ?, ?)',
        [name, description, price, duration]
      );
      
      return result.insertId;
    } catch (error) {
      throw error;
    }
  }

  static async update(id, serviceData) {
    try {
      const { name, description, price, duration } = serviceData;
      
      const [result] = await db.execute(
        'UPDATE services SET name = ?, description = ?, price = ?, duration = ? WHERE id = ?',
        [name, description, price, duration, id]
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      throw error;
    }
  }

  static async delete(id) {
    try {
      const [result] = await db.execute(
        'DELETE FROM services WHERE id = ?',
        [id]
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = Service;