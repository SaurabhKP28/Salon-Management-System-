const db = require('../config/database');

class Review {
  static async findAll() {
    try {
      const [reviews] = await db.execute(
        `SELECT r.*, u.name as customer_name, s.name as service_name, st.name as staff_name
         FROM reviews r
         JOIN appointments a ON r.appointment_id = a.id
         JOIN users u ON r.customer_id = u.id
         JOIN services s ON a.service_id = s.id
         JOIN staff st ON a.staff_id = st.id
         ORDER BY r.created_at DESC`
      );
      return reviews;
    } catch (error) {
      throw error;
    }
  }

  static async findById(id) {
    try {
      const [reviews] = await db.execute(
        `SELECT r.*, u.name as customer_name, s.name as service_name, st.name as staff_name
         FROM reviews r
         JOIN appointments a ON r.appointment_id = a.id
         JOIN users u ON r.customer_id = u.id
         JOIN services s ON a.service_id = s.id
         JOIN staff st ON a.staff_id = st.id
         WHERE r.id = ?`,
        [id]
      );
      return reviews[0] || null;
    } catch (error) {
      throw error;
    }
  }

  static async findByAppointment(appointmentId, customerId) {
    try {
      const [reviews] = await db.execute(
        'SELECT id FROM reviews WHERE appointment_id = ? AND customer_id = ?',
        [appointmentId, customerId]
      );
      return reviews[0] || null;
    } catch (error) {
      throw error;
    }
  }

  static async create(reviewData) {
    try {
      const { appointment_id, customer_id, rating, comment } = reviewData;
      
      const [result] = await db.execute(
        'INSERT INTO reviews (appointment_id, customer_id, rating, comment) VALUES (?, ?, ?, ?)',
        [appointment_id, customer_id, rating, comment]
      );
      
      return result.insertId;
    } catch (error) {
      throw error;
    }
  }

  static async addReply(id, adminReply) {
    try {
      const [result] = await db.execute(
        'UPDATE reviews SET admin_reply = ? WHERE id = ?',
        [adminReply, id]
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      throw error;
    }
  }

  static async delete(id) {
    try {
      const [result] = await db.execute(
        'DELETE FROM reviews WHERE id = ?',
        [id]
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      throw error;
    }
  }

  static async isValidAppointment(appointmentId, customerId) {
    try {
      const [appointments] = await db.execute(
        'SELECT id FROM appointments WHERE id = ? AND customer_id = ? AND status = "confirmed" AND payment_status = "completed"',
        [appointmentId, customerId]
      );
      
      return appointments.length > 0;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = Review;