const db = require('../config/database');

class User {
  static async findByEmail(email) {
    try {
      const [users] = await db.execute(
        'SELECT id, name, email, mobile_number, password, role FROM users WHERE email = ?',
        [email]
      );
      return users[0] || null;
    } catch (error) {
      throw error;
    }
  }

  static async findById(id) {
    try {
      const [users] = await db.execute(
        'SELECT id, name, email, mobile_number, role FROM users WHERE id = ?',
        [id]
      );
      return users[0] || null;
    } catch (error) {
      throw error;
    }
  }

  static async create(userData) {
    try {
      const { name, email, mobile_number, password, city, apartment_number, address, role = 'customer' } = userData;
      
      const [result] = await db.execute(
        'INSERT INTO users (name, email, mobile_number, password, city, apartment_number, address, role) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [name, email, mobile_number, password, city, apartment_number, address, role]
      );
      
      return result.insertId;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = User;