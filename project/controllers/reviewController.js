const Review = require('../models/Review');

class ReviewController {
  // Get reviews
  static async getReviews(req, res) {
    try {
      const reviews = await Review.findAll();
      res.json(reviews);
    } catch (error) {
      console.error('Get reviews error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  }

  // Create review
  static async createReview(req, res) {
    try {
      const { appointment_id, rating, comment } = req.body;
      
      if (!appointment_id || !rating) {
        return res.status(400).json({ message: 'Appointment ID and rating are required' });
      }
      
      if (rating < 1 || rating > 5) {
        return res.status(400).json({ message: 'Rating must be between 1 and 5' });
      }
      
      // Check if appointment is valid and belongs to user
      const isValidAppointment = await Review.isValidAppointment(appointment_id, req.user.id);
      if (!isValidAppointment) {
        return res.status(400).json({ message: 'Invalid appointment or appointment not confirmed' });
      }
      
      // Check if review already exists
      const existingReview = await Review.findByAppointment(appointment_id, req.user.id);
      if (existingReview) {
        return res.status(400).json({ message: 'Review already exists for this appointment' });
      }
      
      const reviewId = await Review.create({
        appointment_id,
        customer_id: req.user.id,
        rating,
        comment: comment || null
      });
      
      const newReview = await Review.findById(reviewId);
      
      // Emit real-time update
      if (req.io) {
        req.io.emit('newReview', newReview);
      }
      
      res.status(201).json(newReview);
    } catch (error) {
      console.error('Create review error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  }

  // Reply to review (Admin only)
  static async replyToReview(req, res) {
    try {
      const { admin_reply } = req.body;
      
      if (!admin_reply) {
        return res.status(400).json({ message: 'Admin reply is required' });
      }
      
      const updated = await Review.addReply(req.params.id, admin_reply);
      
      if (!updated) {
        return res.status(404).json({ message: 'Review not found' });
      }
      
      const updatedReview = await Review.findById(req.params.id);
      
      // Emit real-time update
      if (req.io) {
        req.io.emit('reviewUpdated', updatedReview);
      }
      
      res.json(updatedReview);
    } catch (error) {
      console.error('Reply to review error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  }

  // Delete review (Admin only)
  static async deleteReview(req, res) {
    try {
      const deleted = await Review.delete(req.params.id);
      
      if (!deleted) {
        return res.status(404).json({ message: 'Review not found' });
      }
      
      // Emit real-time update
      if (req.io) {
        req.io.emit('reviewDeleted', { id: req.params.id });
      }
      
      res.json({ message: 'Review deleted successfully' });
    } catch (error) {
      console.error('Delete review error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  }
}

module.exports = ReviewController;