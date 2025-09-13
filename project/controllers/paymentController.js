const Razorpay = require('razorpay');
const crypto = require('crypto');
const Appointment = require('../models/Appointment');
const { sendBookingConfirmation } = require('../utils/emailService');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

class PaymentController {
  // Create Razorpay order
  static async createOrder(req, res) {
    try {
      const { appointment_id } = req.body;
      
      if (!appointment_id) {
        return res.status(400).json({ message: 'Appointment ID is required' });
      }
      
      // Get appointment details
      const appointment = await Appointment.findByIdAndCustomer(appointment_id, req.user.id);
      
      if (!appointment) {
        return res.status(404).json({ message: 'Appointment not found' });
      }
      
      const options = {
        amount: Math.round(appointment.total_amount * 100), // Amount in paise
        currency: 'INR',
        receipt: `appointment_${appointment_id}`,
        notes: {
          appointment_id: appointment_id,
          customer_id: req.user.id,
          service_name: appointment.service_name,
          staff_name: appointment.staff_name
        }
      };
      
      const order = await razorpay.orders.create(options);
      
      res.json({
        order_id: order.id,
        amount: order.amount,
        currency: order.currency,
        key_id: process.env.RAZORPAY_KEY_ID,
        appointment_details: appointment
      });
      
    } catch (error) {
      console.error('Create order error:', error);
      res.status(500).json({ message: 'Failed to create payment order' });
    }
  }

  // Verify payment
  static async verifyPayment(req, res) {
    try {
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature, appointment_id } = req.body;
      
      if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !appointment_id) {
        return res.status(400).json({ message: 'All payment details are required' });
      }
      
      // Verify signature
      const body = razorpay_order_id + '|' + razorpay_payment_id;
      const expectedSignature = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
        .update(body.toString())
        .digest('hex');
      
      const isAuthentic = expectedSignature === razorpay_signature;
      
      if (isAuthentic) {
        // Update appointment with payment details
        await Appointment.updatePayment(appointment_id, razorpay_payment_id, 'completed', 'confirmed');
        
        // Get appointment details for email
        const appointment = await Appointment.findById(appointment_id);
        
        if (appointment) {
          // Send confirmation email
          try {
            await sendBookingConfirmation(appointment);
          } catch (emailError) {
            console.error('Email sending failed:', emailError);
            // Don't fail the payment verification if email fails
          }
        }
        
        res.json({ 
          message: 'Payment verified successfully',
          payment_id: razorpay_payment_id
        });
      } else {
        // Update payment status as failed
        await Appointment.updatePaymentStatus(appointment_id, 'failed');
        
        res.status(400).json({ message: 'Payment verification failed' });
      }
      
    } catch (error) {
      console.error('Payment verification error:', error);
      res.status(500).json({ message: 'Payment verification failed' });
    }
  }
}

module.exports = PaymentController;