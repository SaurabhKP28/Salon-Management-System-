const db = require('../config/database');

class Staff {
  static async findAll() {
    try {
      const [staff] = await db.execute(
        'SELECT * FROM staff ORDER BY name'
      );
      return staff;
    } catch (error) {
      throw error;
    }
  }

  static async findById(id) {
    try {
      const [staff] = await db.execute(
        'SELECT * FROM staff WHERE id = ?',
        [id]
      );
      return staff[0] || null;
    } catch (error) {
      throw error;
    }
  }

  static async create(staffData) {
    try {
      const { name, specialization, experience, photo_url, available_days } = staffData;
      const availableDaysJSON = available_days ? JSON.stringify(available_days) : null;
      
      const [result] = await db.execute(
        'INSERT INTO staff (name, specialization, experience, photo_url, available_days) VALUES (?, ?, ?, ?, ?)',
        [name, specialization, experience, photo_url, availableDaysJSON]
      );
      
      return result.insertId;
    } catch (error) {
      throw error;
    }
  }

  static async update(id, staffData) {
    try {
      const { name, specialization, experience, photo_url, available_days } = staffData;
      const availableDaysJSON = available_days ? JSON.stringify(available_days) : null;
      
      const [result] = await db.execute(
        'UPDATE staff SET name = ?, specialization = ?, experience = ?, photo_url = ?, available_days = ? WHERE id = ?',
        [name, specialization, experience, photo_url, availableDaysJSON, id]
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      throw error;
    }
  }

  static async delete(id) {
    try {
      const [result] = await db.execute(
        'DELETE FROM staff WHERE id = ?',
        [id]
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = Staff;