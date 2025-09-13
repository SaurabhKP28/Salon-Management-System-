const db = require('../config/database');

class Appointment {
  static async findAll(status = null) {
    try {
      let query = `
        SELECT a.*, u.name as customer_name, u.email as customer_email,
               s.name as service_name, s.price as service_price,
               st.name as staff_name
        FROM appointments a
        JOIN users u ON a.customer_id = u.id
        JOIN services s ON a.service_id = s.id
        JOIN staff st ON a.staff_id = st.id
      `;
      let params = [];
      
      if (status) {
        query += ' WHERE a.status = ?';
        params.push(status);
      }
      
      query += ' ORDER BY a.appointment_date DESC, a.appointment_time DESC';
      
      const [appointments] = await db.execute(query, params);
      return appointments;
    } catch (error) {
      throw error;
    }
  }

  static async findByCustomerId(customerId, status = null) {
    try {
      let query = `
        SELECT a.*, u.name as customer_name, u.email as customer_email,
               s.name as service_name, s.price as service_price,
               st.name as staff_name
        FROM appointments a
        JOIN users u ON a.customer_id = u.id
        JOIN services s ON a.service_id = s.id
        JOIN staff st ON a.staff_id = st.id
        WHERE a.customer_id = ?
      `;
      let params = [customerId];
      
      if (status) {
        query += ' AND a.status = ?';
        params.push(status);
      }
      
      query += ' ORDER BY a.appointment_date DESC, a.appointment_time DESC';
      
      const [appointments] = await db.execute(query, params);
      return appointments;
    } catch (error) {
      throw error;
    }
  }

  static async findById(id) {
    try {
      const [appointments] = await db.execute(
        `SELECT a.*, u.name as customer_name, u.email as customer_email,
                s.name as service_name, s.price as service_price,
                st.name as staff_name
         FROM appointments a
         JOIN users u ON a.customer_id = u.id
         JOIN services s ON a.service_id = s.id
         JOIN staff st ON a.staff_id = st.id
         WHERE a.id = ?`,
        [id]
      );
      return appointments[0] || null;
    } catch (error) {
      throw error;
    }
  }

  static async findByIdAndCustomer(id, customerId) {
    try {
      const [appointments] = await db.execute(
        `SELECT a.*, s.name as service_name, st.name as staff_name
         FROM appointments a
         JOIN services s ON a.service_id = s.id
         JOIN staff st ON a.staff_id = st.id
         WHERE a.id = ? AND a.customer_id = ?`,
        [id, customerId]
      );
      return appointments[0] || null;
    } catch (error) {
      throw error;
    }
  }

  static async create(appointmentData) {
    try {
      const { customer_id, service_id, staff_id, appointment_date, appointment_time, total_amount } = appointmentData;
      
      const [result] = await db.execute(
        'INSERT INTO appointments (customer_id, service_id, staff_id, appointment_date, appointment_time, total_amount) VALUES (?, ?, ?, ?, ?, ?)',
        [customer_id, service_id, staff_id, appointment_date, appointment_time, total_amount]
      );
      
      return result.insertId;
    } catch (error) {
      throw error;
    }
  }

  static async updateStatus(id, status) {
    try {
      const [result] = await db.execute(
        'UPDATE appointments SET status = ? WHERE id = ?',
        [status, id]
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      throw error;
    }
  }

  static async updatePayment(id, paymentId, paymentStatus, appointmentStatus) {
    try {
      const [result] = await db.execute(
        'UPDATE appointments SET payment_id = ?, payment_status = ?, status = ? WHERE id = ?',
        [paymentId, paymentStatus, appointmentStatus, id]
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      throw error;
    }
  }

  static async updatePaymentStatus(id, paymentStatus) {
    try {
      const [result] = await db.execute(
        'UPDATE appointments SET payment_status = ? WHERE id = ?',
        [paymentStatus, id]
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      throw error;
    }
  }

  static async isTimeSlotAvailable(staffId, date, time) {
    try {
      const [appointments] = await db.execute(
        'SELECT id FROM appointments WHERE staff_id = ? AND appointment_date = ? AND appointment_time = ? AND status != "cancelled"',
        [staffId, date, time]
      );
      
      return appointments.length === 0;
    } catch (error) {
      throw error;
    }
  }

  static async getAvailableTimeSlots(staffId, date) {
    try {
      // Get booked time slots
      const [bookedSlots] = await db.execute(
        'SELECT appointment_time FROM appointments WHERE staff_id = ? AND appointment_date = ? AND status != "cancelled"',
        [staffId, date]
      );
      
      const bookedTimes = bookedSlots.map(slot => slot.appointment_time);
      
      // Generate available time slots (9 AM to 6 PM)
      const allSlots = [];
      for (let hour = 9; hour < 18; hour++) {
        for (let minute = 0; minute < 60; minute += 30) {
          const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}:00`;
          allSlots.push(timeString);
        }
      }
      
      const availableSlots = allSlots.filter(slot => !bookedTimes.includes(slot));
      
      return availableSlots;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = Appointment;