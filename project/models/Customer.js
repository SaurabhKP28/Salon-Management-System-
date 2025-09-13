const db = require('../config/database');

class Customer {
  static async findAll(search = null) {
    try {
      let query = `
        SELECT u.id, u.name, u.email, u.city, u.apartment_number, u.address, u.created_at,
               COUNT(a.id) as total_appointments,
               COALESCE(SUM(CASE WHEN a.payment_status = 'completed' THEN a.total_amount ELSE 0 END), 0) as total_spent
        FROM users u
        LEFT JOIN appointments a ON u.id = a.customer_id
        WHERE u.role = 'customer'
      `;
      let params = [];
      
      if (search) {
        query += ' AND (u.name LIKE ? OR u.email LIKE ?)';
        params.push(`%${search}%`, `%${search}%`);
      }
      
      query += ' GROUP BY u.id ORDER BY u.created_at DESC';
      
      const [customers] = await db.execute(query, params);
      return customers;
    } catch (error) {
      throw error;
    }
  }

  static async findById(id) {
    try {
      const [users] = await db.execute(
        'SELECT id, name, email, mobile_number, city, apartment_number, address, role FROM users WHERE id = ?',
        [id]
      );
      return users[0] || null;
    } catch (error) {
      throw error;
    }
  }

  static async updateProfile(id, profileData) {
    try {
      const { name, mobile_number, city, apartment_number, address } = profileData;
      
      const [result] = await db.execute(
        'UPDATE users SET name = ?, mobile_number = ?, city = ?, apartment_number = ?, address = ? WHERE id = ?',
        [name, mobile_number, city, apartment_number, address, id]
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      throw error;
    }
  }

  static async delete(id) {
    try {
      const [result] = await db.execute(
        'DELETE FROM users WHERE id = ?',
        [id]
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      throw error;
    }
  }

  static async getStatistics() {
    try {
      // Get monthly payment total
      const [monthlyPayments] = await db.execute(`
        SELECT COALESCE(SUM(total_amount), 0) as monthly_total
        FROM appointments
        WHERE payment_status = 'completed'
          AND MONTH(created_at) = MONTH(CURRENT_DATE())
          AND YEAR(created_at) = YEAR(CURRENT_DATE())
      `);
      
      // Get total appointments
      const [totalAppointments] = await db.execute(`
        SELECT COUNT(*) as total_count
        FROM appointments
      `);
      
      // Get total customers
      const [totalCustomers] = await db.execute(`
        SELECT COUNT(*) as total_count
        FROM users
        WHERE role = 'customer'
      `);
      
      return {
        monthlyPaymentTotal: monthlyPayments[0].monthly_total,
        totalAppointments: totalAppointments[0].total_count,
        totalCustomers: totalCustomers[0].total_count
      };
    } catch (error) {
      throw error;
    }
  }
}

module.exports = Customer;