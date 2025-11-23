// IMPORTANT: Load environment variables FIRST before any other imports
// This ensures API keys are available when services are initialized
import dotenv from 'dotenv';
import path from 'path';
import { existsSync } from 'fs';

// Load environment variables from .env file in server directory
// When running via nodemon from server/, process.cwd() is /Users/.../Preplab/server
// When running via npm from root, we need to go to server/.env
const envPath = path.resolve(process.cwd(), '.env');
const serverEnvPath = path.resolve(process.cwd(), 'server', '.env');

// Try server/.env first (if running from root), then .env (if running from server/)
if (existsSync(serverEnvPath)) {
  dotenv.config({ path: serverEnvPath });
  console.log(`📁 Loading .env from: ${serverEnvPath}`);
} else if (existsSync(envPath)) {
  dotenv.config({ path: envPath });
  console.log(`📁 Loading .env from: ${envPath}`);
} else {
  console.warn('⚠️  No .env file found. Using environment variables or defaults.');
  dotenv.config(); // Fallback to default .env lookup
}

// NOW import everything else AFTER dotenv loads
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { createServer } from 'http';
import { Server } from 'socket.io';
import authRoutes from './routes/auth';
import interviewRoutes from './routes/interview';
import reportRoutes from './routes/report';
import resumeReviewRoutes from './routes/resumeReview';
import { errorHandler } from './middleware/errorHandler';

// Verify critical environment variables are loaded (log warnings if missing)
console.log('📋 Loading environment variables...');
const requiredEnvVars = {
  MONGODB_URI: process.env.MONGODB_URI,
  GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  ELEVENLABS_API_KEY: process.env.ELEVENLABS_API_KEY,
  ELEVENLABS_VOICE_ID: process.env.ELEVENLABS_VOICE_ID,
  SENDGRID_API_KEY: process.env.SENDGRID_API_KEY,
};

let missingVars = 0;
Object.entries(requiredEnvVars).forEach(([key, value]) => {
  if (!value || value === '' || value.trim() === '') {
    console.warn(`⚠️  ${key} is empty or not set`);
    missingVars++;
  } else if (value.toLowerCase().includes('your_') || 
             value.toLowerCase().includes('placeholder') ||
             value.toLowerCase().includes('example.com') ||
             (key.includes('API_KEY') && value.length < 10)) {
    console.warn(`⚠️  ${key} appears to be a placeholder value (starts with "${value.substring(0, 20)}...")`);
    missingVars++;
  } else {
    // Mask the value for security
    const masked = value.length > 8 ? `${value.substring(0, 4)}...${value.substring(value.length - 4)}` : '***';
    console.log(`✅ ${key} loaded (${masked})`);
  }
});

if (missingVars > 0) {
  console.warn(`⚠️  ${missingVars} environment variable(s) need to be configured in .env file`);
} else {
  console.log('✅ All environment variables loaded successfully');
}

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/interview', interviewRoutes);
app.use('/api/report', reportRoutes);
app.use('/api/resume-review', resumeReviewRoutes);

// Socket.io for real-time audio streaming
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('audio-stream', (data) => {
    // Handle audio streaming
    socket.emit('audio-processed', data);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Error handling
app.use(errorHandler);

// Database connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/preplab';

// Set mongoose connection options
mongoose.set('strictQuery', false);

// Handle connection events
mongoose.connection.on('error', (err) => {
  console.error('❌ MongoDB connection error:', err);
});

mongoose.connection.on('disconnected', () => {
  console.warn('⚠️  MongoDB disconnected');
});

mongoose.connection.on('connected', () => {
  console.log('✅ MongoDB connected successfully');
  console.log(`Database: ${mongoose.connection.db?.databaseName || 'preplab'}`);
});

// Connect to MongoDB and start server
const startServer = async () => {
  try {
    console.log('🔄 Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ MongoDB connection established');
  } catch (err: any) {
    console.error('❌ MongoDB connection failed:', err.message);
    console.error('Full error:', err);
    console.warn('⚠️  Server will start, but database features will not work');
    console.warn('⚠️  Please check:');
    console.warn('   1. MongoDB is running (brew services start mongodb-community)');
    console.warn('   2. Connection string is correct in .env file');
  }

  const PORT = process.env.PORT || 3001;
  
  // Check if port is already in use
  httpServer.on('error', (err: any) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`❌ Port ${PORT} is already in use!`);
      console.error('   Run this command to free the port:');
      console.error(`   lsof -ti:${PORT} | xargs kill -9`);
      process.exit(1);
    } else {
      console.error('❌ Server error:', err);
    }
  });
  
  httpServer.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📡 MongoDB URI: ${MONGODB_URI.replace(/\/\/.*@/, '//***:***@')}`);
    if (mongoose.connection.readyState === 1) {
      console.log('✅ Database ready');
    } else {
      console.log('⚠️  Database not connected - some features will not work');
    }
    console.log(`\n📍 API Endpoints:`);
    console.log(`   POST http://localhost:${PORT}/api/interview/create`);
    console.log(`   GET  http://localhost:${PORT}/api/report/history`);
  });
};

startServer();

export { io };
