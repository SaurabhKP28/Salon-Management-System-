const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: 'smtp-relay.brevo.com',
  port: 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER || 'skpandey1359@gmail.com',
    pass: process.env.EMAIL_PASSWORD || 'xkeysib-0897537fe44afec96ae166ea5a4ce513ae73d5f0f83494b2a450389d289f0b48eTW',
  },
});

const sendBookingConfirmation = async (appointmentDetails) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER || 'skpandey1359@gmail.com',
      to: appointmentDetails.customer_email,
      subject: 'Booking Confirmation - Elite Salon',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #8B4513;">Booking Confirmation</h2>
          
          <p>Dear ${appointmentDetails.customer_name},</p>
          
          <p>Your appointment has been confirmed! Here are the details:</p>
          
          <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; margin: 15px 0;">
            <h3 style="margin-top: 0;">Appointment Details</h3>
            <p><strong>Service:</strong> ${appointmentDetails.service_name}</p>
            <p><strong>Staff Member:</strong> ${appointmentDetails.staff_name}</p>
            <p><strong>Date:</strong> ${new Date(appointmentDetails.appointment_date).toLocaleDateString()}</p>
            <p><strong>Time:</strong> ${appointmentDetails.appointment_time}</p>
            <p><strong>Amount Paid:</strong> ₹${appointmentDetails.total_amount}</p>
            ${appointmentDetails.payment_id ? `<p><strong>Payment ID:</strong> ${appointmentDetails.payment_id}</p>` : ''}
          </div>
          
          <p>We look forward to seeing you at your appointment!</p>
          
          <p>Best regards,<br>Elite Salon Team</p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log('Booking confirmation email sent successfully');
  } catch (error) {
    console.error('Error sending booking confirmation email:', error);
    throw error;
  }
};

module.exports = {
  sendBookingConfirmation,
};