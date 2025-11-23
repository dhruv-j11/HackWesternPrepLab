import { Router } from 'express';
import multer from 'multer';
import pdfParse from 'pdf-parse';
import mongoose from 'mongoose';
import Interview from '../models/Interview';
import geminiService from '../services/geminiService';
import elevenLabsService from '../services/elevenLabsService';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import fs, { mkdir } from 'fs/promises';
import path from 'path';

const router = Router();

// Ensure uploads directory exists
const uploadsDir = path.join(process.cwd(), 'uploads');
mkdir(uploadsDir, { recursive: true }).catch(() => {
  // Directory might already exist, ignore error
});

// Configure multer for PDF uploads
const upload = multer({
  dest: uploadsDir,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    // Accept PDF mime types
    if (file.mimetype === 'application/pdf' || file.originalname.toLowerCase().endsWith('.pdf')) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'));
    }
  }
});

// Create new interview session
// AUTH DISABLED - authMiddleware removed temporarily
router.post('/create', upload.single('resume'), async (req: any, res) => {
  try {
    const { jobTitle, jobDescription } = req.body;
    // AUTH DISABLED - Using dummy userId for now. Replace with req.userId when auth is enabled
    const userId = req.userId || new mongoose.Types.ObjectId();

    if (!req.file) {
      return res.status(400).json({ error: 'Resume PDF is required' });
    }

    // Parse PDF
    let resumeText: string;
    try {
      const pdfBuffer = await fs.readFile(req.file.path);
      const pdfData = await pdfParse(pdfBuffer);
      resumeText = pdfData.text;
      
      if (!resumeText || resumeText.trim().length === 0) {
        throw new Error('PDF file appears to be empty or could not extract text');
      }
      
      console.log(`📄 Extracted ${resumeText.length} characters from resume PDF`);
      
      // Log a preview of extracted text to verify parsing
      const preview = resumeText.substring(0, 200).replace(/\n/g, ' ').trim();
      console.log(`📝 PDF text preview: "${preview}..."`);
      
      if (resumeText.trim().length < 50) {
        console.warn('⚠️  Warning: PDF text is very short. PDF parsing may have issues.');
      }
    } catch (error: any) {
      console.error('❌ Error parsing PDF:', error);
      console.error('   Error details:', error.message);
      // Clean up file if it exists
      try {
        await fs.unlink(req.file.path);
      } catch {}
      return res.status(400).json({ 
        error: 'Failed to parse PDF file. Please ensure it is a valid PDF with readable text.' 
      });
    }

    // Generate questions using Gemini
    let questions;
    try {
      console.log('🤖 Generating interview questions with Gemini AI...');
      console.log(`   Job Title: ${jobTitle}`);
      console.log(`   Job Description length: ${jobDescription.length} chars`);
      console.log(`   Resume text length: ${resumeText.length} chars`);
      
      questions = await geminiService.generateInterviewQuestions(
        jobTitle,
        jobDescription,
        resumeText
      );
      console.log(`✅ Generated ${questions?.length || 0} interview questions`);
      
      // Double-check: if questions are fallback, log a warning
      if (questions.length === 3 && questions[0]?.question?.includes('challenging project')) {
        console.warn('⚠️  WARNING: Using fallback questions. Gemini API may not be working correctly.');
        console.warn('   Check: 1) GEMINI_API_KEY is valid, 2) Model name is correct');
      }
    } catch (error: any) {
      console.error('❌ Failed to generate questions with Gemini:', error.message);
      console.log('⚠️  Trying service fallback...');
      // Fallback questions will be returned by the service
      try {
        questions = await geminiService.generateInterviewQuestions(
          jobTitle,
          jobDescription,
          resumeText
        );
        console.log(`✅ Service returned ${questions?.length || 0} questions`);
      } catch (fallbackError: any) {
        console.error('❌ Service fallback also failed:', fallbackError.message);
        // Use hardcoded fallback as last resort
        questions = [
          {
            question: "Tell me about your most challenging project and how you overcame the obstacles.",
            expectedTopics: ["problem-solving", "technical skills", "teamwork"]
          },
          {
            question: "How does your experience align with the requirements of this role?",
            expectedTopics: ["relevant experience", "skills match", "career goals"]
          },
          {
            question: "Describe a time when you had to work under pressure to meet a deadline.",
            expectedTopics: ["time management", "stress handling", "results"]
          }
        ];
      }
    }

    // Create interview record
    const interview = new Interview({
      userId,
      jobTitle,
      jobDescription,
      resumeUrl: req.file.path,
      questions,
      responses: [],
      biometrics: {
        heartRate: [],
        breathingRate: [],
        timestamps: []
      }
    });

    await interview.save();

    // Clean up uploaded file after processing
    await fs.unlink(req.file.path);

    res.json({
      interviewId: interview._id,
      questions
    });
  } catch (error: any) {
    console.error('❌ Error creating interview:', error);
    console.error('Error details:', {
      message: error.message,
      stack: error.stack,
      name: error.name
    });
    
    // Provide more specific error messages
    if (error.message?.includes('GEMINI_API_KEY') || error.message?.includes('API key')) {
      return res.status(500).json({ 
        error: 'API configuration error. Please check your GEMINI_API_KEY in .env file.' 
      });
    }
    
    if (error.message?.includes('MongoDB') || error.message?.includes('connect')) {
      return res.status(503).json({ 
        error: 'Database connection error. Please check MongoDB is running.' 
      });
    }
    
    res.status(500).json({ 
      error: error.message || 'Failed to create interview',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Get interview questions audio
// AUTH DISABLED - authMiddleware removed temporarily
router.post('/question-audio/:interviewId/:questionIndex', async (req: any, res) => {
  try {
    const { interviewId, questionIndex } = req.params;
    const { voiceId } = req.body; // Optional: allow custom voice ID
    
    // AUTH DISABLED - Removed userId check for now
    const interview = await Interview.findOne({
      _id: interviewId
      // userId: req.userId  // Uncomment when auth is enabled
    });

    if (!interview) {
      return res.status(404).json({ error: 'Interview not found' });
    }

    const question = interview.questions[parseInt(questionIndex)];
    if (!question) {
      return res.status(404).json({ error: 'Question not found' });
    }

    // Generate audio using ElevenLabs (with optional voice ID)
    console.log(`🎙️  Generating audio for question ${questionIndex}${voiceId ? ` with voice ${voiceId}` : ''}`);
    const audioBuffer = await elevenLabsService.textToSpeech(question.question, voiceId);

    res.set({
      'Content-Type': 'audio/mpeg',
      'Content-Length': audioBuffer.length
    });

    res.send(audioBuffer);
  } catch (error: any) {
    console.error('❌ Error generating question audio:', error.message);
    res.status(500).json({ error: 'Failed to generate audio' });
  }
});

// Get available voices
router.get('/voices', async (req: any, res) => {
  try {
    const voices = await elevenLabsService.getVoices();
    res.json({ voices });
  } catch (error: any) {
    console.error('Error fetching voices:', error);
    res.status(500).json({ error: 'Failed to fetch voices' });
  }
});

// Submit interview response
// AUTH DISABLED - authMiddleware removed temporarily
router.post('/response/:interviewId', async (req: any, res) => {
  try {
    const { interviewId } = req.params;
    const { questionIndex, transcript, duration } = req.body;

    // AUTH DISABLED - Removed userId check for now
    const interview = await Interview.findOne({
      _id: interviewId
      // userId: req.userId  // Uncomment when auth is enabled
    });

    if (!interview) {
      return res.status(404).json({ error: 'Interview not found' });
    }

    // Add response
    interview.responses.push({
      questionIndex,
      transcript,
      duration,
      timestamp: new Date()
    });

    await interview.save();

    res.json({ success: true });
  } catch (error) {
    console.error('Error saving response:', error);
    res.status(500).json({ error: 'Failed to save response' });
  }
});

// Analyze video frame with Presage API
// AUTH DISABLED - authMiddleware removed temporarily
router.post('/biometrics/:interviewId/analyze', async (req: any, res) => {
  try {
    const { interviewId } = req.params;
    const { frameData } = req.body;

    // AUTH DISABLED - Removed userId check for now
    const interview = await Interview.findOne({
      _id: interviewId
    });

    if (!interview) {
      return res.status(404).json({ error: 'Interview not found' });
    }

    // Import Presage service
    const presageService = await import('../services/presageService').then(m => m.default);

    // Analyze frame with Presage (if API key exists, otherwise use mock)
    const biometrics = await presageService.analyzeFrame(frameData);

    res.json(biometrics);
  } catch (error: any) {
    console.error('Error analyzing biometrics:', error);
    // Return mock data if Presage fails
    res.json({
      heartRate: 72 + Math.floor(Math.random() * 10),
      breathingRate: 15 + Math.floor(Math.random() * 3)
    });
  }
});

// Update biometrics (store in database)
// AUTH DISABLED - authMiddleware removed temporarily
router.post('/biometrics/:interviewId', async (req: any, res) => {
  try {
    const { interviewId } = req.params;
    const { 
      heartRate, 
      breathingRate, 
      lighting, 
      soundLevel, 
      blinkingRate, 
      eyeContact, 
      posture 
    } = req.body;

    // AUTH DISABLED - Removed userId check for now
    const interview = await Interview.findOne({
      _id: interviewId
      // userId: req.userId  // Uncomment when auth is enabled
    });

    if (!interview) {
      return res.status(404).json({ error: 'Interview not found' });
    }

    // Add biometric data
    if (interview.biometrics) {
      if (heartRate !== undefined) interview.biometrics.heartRate.push(heartRate);
      if (breathingRate !== undefined) interview.biometrics.breathingRate.push(breathingRate);
      if (lighting !== undefined) {
        if (!interview.biometrics.lighting) interview.biometrics.lighting = [];
        interview.biometrics.lighting.push(lighting);
      }
      if (soundLevel !== undefined) {
        if (!interview.biometrics.soundLevel) interview.biometrics.soundLevel = [];
        interview.biometrics.soundLevel.push(soundLevel);
      }
      if (blinkingRate !== undefined) {
        if (!interview.biometrics.blinkingRate) interview.biometrics.blinkingRate = [];
        interview.biometrics.blinkingRate.push(blinkingRate);
      }
      if (eyeContact !== undefined) {
        if (!interview.biometrics.eyeContact) interview.biometrics.eyeContact = [];
        interview.biometrics.eyeContact.push(eyeContact);
      }
      if (posture !== undefined) {
        if (!interview.biometrics.posture) interview.biometrics.posture = [];
        interview.biometrics.posture.push(posture);
      }
      interview.biometrics.timestamps.push(new Date());
    }

    await interview.save();

    res.json({ success: true });
  } catch (error) {
    console.error('Error updating biometrics:', error);
    res.status(500).json({ error: 'Failed to update biometrics' });
  }
});

// Complete interview and generate report
// AUTH DISABLED - authMiddleware removed temporarily
router.post('/complete/:interviewId', async (req: any, res) => {
  try {
    const { interviewId } = req.params;

    // AUTH DISABLED - Removed userId check for now
    const interview = await Interview.findOne({
      _id: interviewId
      // userId: req.userId  // Uncomment when auth is enabled
    });

    if (!interview) {
      return res.status(404).json({ error: 'Interview not found' });
    }

    // Analyze interview using Gemini
    const analysis = await geminiService.analyzeInterview(
      interview.questions,
      interview.responses,
      interview.jobTitle,
      interview.jobDescription,
      interview.biometrics
    );

    // Update interview record
    interview.score = analysis.score;
    interview.feedback = analysis.feedback;
    interview.detailedReport = analysis.detailedReport;
    interview.completedAt = new Date();

    await interview.save();

    res.json({
      score: analysis.score,
      feedback: analysis.feedback
    });
  } catch (error) {
    console.error('Error completing interview:', error);
    res.status(500).json({ error: 'Failed to complete interview' });
  }
});

// Get interview details
// AUTH DISABLED - authMiddleware removed temporarily
router.get('/:interviewId', async (req: any, res) => {
  try {
    // AUTH DISABLED - Removed userId check for now
    const interview = await Interview.findOne({
      _id: req.params.interviewId
      // userId: req.userId  // Uncomment when auth is enabled
    });

    if (!interview) {
      return res.status(404).json({ error: 'Interview not found' });
    }

    res.json(interview);
  } catch (error) {
    console.error('Error fetching interview:', error);
    res.status(500).json({ error: 'Failed to fetch interview' });
  }
});

export default router;
