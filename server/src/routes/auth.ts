import { Router } from 'express';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import User from '../models/User';

const router = Router();

// Helper to check if MongoDB is connected
const isConnected = () => {
  return mongoose.connection.readyState === 1; // 1 = connected
};

// Register
router.post('/register', async (req, res) => {
  try {
    // Check MongoDB connection
    if (!isConnected()) {
      return res.status(503).json({ 
        error: 'Database not connected. Please wait a moment and try again.' 
      });
    }

    const { email, password, name } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Create new user
    const user = new User({ email, password, name });
    await user.save();

    // Generate token
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET || 'your_jwt_secret_here',
      { expiresIn: '7d' }
    );

    res.status(201).json({
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name
      }
    });
  } catch (error: any) {
    console.error('Registration error:', error);
    console.error('Error details:', {
      name: error.name,
      message: error.message,
      stack: error.stack
    });
    
    // Check if it's a MongoDB connection error
    if (error.name === 'MongoServerError' || 
        error.name === 'MongoNetworkError' ||
        error.message?.includes('connect') ||
        error.message?.includes('MongoServerError')) {
      return res.status(503).json({ 
        error: 'Database connection failed. Please check if MongoDB is running.' 
      });
    }
    
    // Check if it's a validation error
    if (error.name === 'ValidationError') {
      return res.status(400).json({ error: error.message });
    }
    
    // Check if mongoose is not connected
    if (!isConnected()) {
      return res.status(503).json({ 
        error: 'Database connection lost. Please try again.' 
      });
    }
    
    res.status(500).json({ error: error.message || 'Server error' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    // Check MongoDB connection
    if (!isConnected()) {
      return res.status(503).json({ 
        error: 'Database not connected. Please wait a moment and try again.' 
      });
    }

    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate token
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET || 'your_jwt_secret_here',
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name
      }
    });
  } catch (error: any) {
    console.error('Login error:', error);
    console.error('Error details:', {
      name: error.name,
      message: error.message,
      stack: error.stack
    });
    
    // Check if it's a MongoDB connection error
    if (error.name === 'MongoServerError' || 
        error.name === 'MongoNetworkError' ||
        error.message?.includes('connect') ||
        error.message?.includes('MongoServerError')) {
      return res.status(503).json({ 
        error: 'Database connection failed. Please check if MongoDB is running.' 
      });
    }
    
    // Check if mongoose is not connected
    if (!isConnected()) {
      return res.status(503).json({ 
        error: 'Database connection lost. Please try again.' 
      });
    }
    
    res.status(500).json({ error: error.message || 'Server error' });
  }
});

export default router;
