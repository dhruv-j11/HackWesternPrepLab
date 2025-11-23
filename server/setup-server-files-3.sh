#!/bin/bash

cat > src/routes/interview.ts << 'EOF'
import { Router } from 'express';
import multer from 'multer';
import pdfParse from 'pdf-parse';
import Interview from '../models/Interview';
import geminiService from '../services/geminiService';
import elevenLabsService from '../services/elevenLabsService';
import { authMiddleware } from '../middleware/auth';
import fs from 'fs/promises';
import path from 'path';

const router = Router();

// Configure multer for PDF uploads
const upload = multer({
  dest: 'uploads/',
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'));
    }
  }
});

// Create new interview session
router.post('/create', authMiddleware, upload.single('resume'), async (req, res) => {
  try {
    const { jobTitle, jobDescription } = req.body;
    const userId = req.userId;

    if (!req.file) {
      return res.status(400).json({ error: 'Resume PDF is required' });
    }

    // Parse PDF
    const pdfBuffer = await fs.readFile(req.file.path);
    const pdfData = await pdfParse(pdfBuffer);
    const resumeText = pdfData.text;

    // Generate questions using Gemini
    const questions = await geminiService.generateInterviewQuestions(
      jobTitle,
      jobDescription,
      resumeText
    );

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
  } catch (error) {
    console.error('Error creating interview:', error);
    res.status(500).json({ error: 'Failed to create interview' });
  }
});

// Get interview questions audio
router.post('/question-audio/:interviewId/:questionIndex', authMiddleware, async (req, res) => {
  try {
    const { interviewId, questionIndex } = req.params;
    
    const interview = await Interview.findOne({
      _id: interviewId,
      userId: req.userId
    });

    if (!interview) {
      return res.status(404).json({ error: 'Interview not found' });
    }

    const question = interview.questions[parseInt(questionIndex)];
    if (!question) {
      return res.status(404).json({ error: 'Question not found' });
    }

    // Generate audio using ElevenLabs
    const audioBuffer = await elevenLabsService.textToSpeech(question.question);

    res.set({
      'Content-Type': 'audio/mpeg',
      'Content-Length': audioBuffer.length
    });

    res.send(audioBuffer);
  } catch (error) {
    console.error('Error generating question audio:', error);
    res.status(500).json({ error: 'Failed to generate audio' });
  }
});

// Submit interview response
router.post('/response/:interviewId', authMiddleware, async (req, res) => {
  try {
    const { interviewId } = req.params;
    const { questionIndex, transcript, duration } = req.body;

    const interview = await Interview.findOne({
      _id: interviewId,
      userId: req.userId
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

// Update biometrics
router.post('/biometrics/:interviewId', authMiddleware, async (req, res) => {
  try {
    const { interviewId } = req.params;
    const { heartRate, breathingRate } = req.body;

    const interview = await Interview.findOne({
      _id: interviewId,
      userId: req.userId
    });

    if (!interview) {
      return res.status(404).json({ error: 'Interview not found' });
    }

    // Add biometric data
    if (interview.biometrics) {
      interview.biometrics.heartRate.push(heartRate);
      interview.biometrics.breathingRate.push(breathingRate);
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
router.post('/complete/:interviewId', authMiddleware, async (req, res) => {
  try {
    const { interviewId } = req.params;

    const interview = await Interview.findOne({
      _id: interviewId,
      userId: req.userId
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
router.get('/:interviewId', authMiddleware, async (req, res) => {
  try {
    const interview = await Interview.findOne({
      _id: req.params.interviewId,
      userId: req.userId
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
EOF

cat > src/routes/report.ts << 'EOF'
import { Router } from 'express';
import Interview from '../models/Interview';
import User from '../models/User';
import emailService from '../services/emailService';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// Send interview report via email
router.post('/send/:interviewId', authMiddleware, async (req, res) => {
  try {
    const { interviewId } = req.params;
    const { email } = req.body;

    // Get interview and user data
    const interview = await Interview.findOne({
      _id: interviewId,
      userId: req.userId
    });

    if (!interview || !interview.completedAt) {
      return res.status(404).json({ error: 'Completed interview not found' });
    }

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Send email
    const emailSent = await emailService.sendInterviewReport(
      email || user.email,
      user.name,
      interview.jobTitle,
      interview.score,
      interview.detailedReport || interview.feedback
    );

    if (emailSent) {
      interview.emailSent = true;
      await interview.save();
      res.json({ success: true, message: 'Report sent successfully' });
    } else {
      res.status(500).json({ error: 'Failed to send email' });
    }
  } catch (error) {
    console.error('Error sending report:', error);
    res.status(500).json({ error: 'Failed to send report' });
  }
});

// Get user's interview history
router.get('/history', authMiddleware, async (req, res) => {
  try {
    const interviews = await Interview.find({
      userId: req.userId,
      completedAt: { $exists: true }
    })
      .select('jobTitle score completedAt emailSent')
      .sort({ completedAt: -1 })
      .limit(10);

    res.json(interviews);
  } catch (error) {
    console.error('Error fetching history:', error);
    res.status(500).json({ error: 'Failed to fetch history' });
  }
});

export default router;
EOF
