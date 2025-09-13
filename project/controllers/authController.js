const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

class AuthController {
  // Seed admin account
  static async seedAdmin() {
    try {
      const existingAdmin = await User.findByEmail(process.env.ADMIN_EMAIL || 'admin@salonelite.com');
      
      if (!existingAdmin) {
        const hashedPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Admin@123456', 10);
        
        await User.create({
          name: 'Admin',
          email: process.env.ADMIN_EMAIL || 'admin@salonelite.com',
          password: hashedPassword,
          role: 'admin'
        });
        
        console.log('Admin account seeded successfully');
      }
    } catch (error) {
      console.error('Error seeding admin:', error);
    }
  }

  // Register new user
  static async signup(req, res) {
    try {
      const { name, email, password, address, apartmentNumber, city, mobileNumber } = req.body;
      
      if (!name || !email || !password) {
        return res.status(400).json({ message: 'Name, email, and password are required' });
      }
      
      // Check if user already exists
      const existingUser = await User.findByEmail(email);
      if (existingUser) {
        return res.status(400).json({ message: 'User already exists with this email' });
      }
      
      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);
      
      // Create user
      const userId = await User.create({
        name,
        email,
        password: hashedPassword,
        address: address || null,
        apartment_number: apartmentNumber || null,
        city: city || null,
        mobile_number: mobileNumber || null
      });
      
      res.status(201).json({ 
        message: 'User registered successfully',
        userId
      });
      
    } catch (error) {
      console.error('Signup error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  }

  // Login user
  static async login(req, res) {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required' });
      }
      
      // Get user
      const user = await User.findByEmail(email);
      if (!user) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }
      
      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }
      
      // Generate JWT token
      const token = jwt.sign(
        { userId: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '30m' }
      );
      
      res.json({
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role
        },
        redirectTo: user.role === 'admin' ? '/admin/dashboard.html' : '/customer/dashboard.html'
      });
      
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  }
}

module.exports = AuthController;