const express = require('express');
const ReviewController = require('../controllers/reviewController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const { validateReview } = require('../middleware/validation');

const router = express.Router();

// Get reviews
router.get('/', ReviewController.getReviews);

// Create review
router.post('/', authenticateToken, validateReview, ReviewController.createReview);

// Reply to review (Admin only)
router.put('/:id/reply', authenticateToken, requireAdmin, ReviewController.replyToReview);

// Delete review (Admin only)
router.delete('/:id', authenticateToken, requireAdmin, ReviewController.deleteReview);

module.exports = router;