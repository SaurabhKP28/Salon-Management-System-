const { body, validationResult } = require('express-validator');

// Validation middleware
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};

// User registration validation
const validateSignup = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('mobileNumber')
    .optional()
    .isMobilePhone('any')
    .withMessage('Please provide a valid mobile number'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  body('city')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('City name cannot exceed 50 characters'),
  body('apartmentNumber')
    .optional()
    .trim()
    .isLength({ max: 20 })
    .withMessage('Apartment number cannot exceed 20 characters'),
  body('address')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Address cannot exceed 200 characters'),
  validate
];

// User login validation
const validateLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  validate
];

// Service validation
const validateService = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Service name must be between 2 and 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  body('price')
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  body('duration')
    .isInt({ min: 1 })
    .withMessage('Duration must be a positive integer (minutes)'),
  validate
];

// Staff validation
const validateStaff = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Staff name must be between 2 and 100 characters'),
  body('specialization')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Specialization cannot exceed 200 characters'),
  body('experience')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Experience must be a non-negative integer'),
  body('photo_url')
    .optional()
    .isURL()
    .withMessage('Photo URL must be a valid URL'),
  validate
];

// Appointment validation
const validateAppointment = [
  body('service_id')
    .isInt({ min: 1 })
    .withMessage('Valid service ID is required'),
  body('staff_id')
    .isInt({ min: 1 })
    .withMessage('Valid staff ID is required'),
  body('appointment_date')
    .isDate()
    .withMessage('Valid appointment date is required'),
  body('appointment_time')
    .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/)
    .withMessage('Valid appointment time is required (HH:MM:SS format)'),
  validate
];

// Review validation
const validateReview = [
  body('appointment_id')
    .isInt({ min: 1 })
    .withMessage('Valid appointment ID is required'),
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  body('comment')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Comment cannot exceed 500 characters'),
  validate
];

// Profile update validation
const validateProfile = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),
  body('mobile_number')
    .optional()
    .isMobilePhone('any')
    .withMessage('Please provide a valid mobile number'),
  body('city')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('City name cannot exceed 50 characters'),
  body('apartment_number')
    .optional()
    .trim()
    .isLength({ max: 20 })
    .withMessage('Apartment number cannot exceed 20 characters'),
  body('address')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Address cannot exceed 200 characters'),
  validate
];

module.exports = {
  validateSignup,
  validateLogin,
  validateService,
  validateStaff,
  validateAppointment,
  validateReview,
  validateProfile
};