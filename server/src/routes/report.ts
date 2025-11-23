import { Router } from 'express';
import Interview from '../models/Interview';
import User from '../models/User';
import emailService from '../services/emailService';
import { authMiddleware, AuthRequest } from '../middleware/auth';

const router = Router();

// Send interview report via email
// AUTH DISABLED - authMiddleware removed temporarily
router.post('/send/:interviewId', async (req: any, res) => {
  try {
    const { interviewId } = req.params;
    const { email } = req.body;

    // Get interview data
    // AUTH DISABLED - Removed userId check for now
    const interview = await Interview.findOne({
      _id: interviewId
      // userId: req.userId  // Uncomment when auth is enabled
    });

    if (!interview || !interview.completedAt) {
      return res.status(404).json({ error: 'Completed interview not found' });
    }

    // AUTH DISABLED - Using dummy user data for now
    // const user = await User.findById(req.userId);
    const userName = 'User'; // AUTH DISABLED - was user.name

    // Send email
    // AUTH DISABLED - Using email from request or placeholder
    const emailSent = await emailService.sendInterviewReport(
      email || 'user@example.com',  // Use provided email or placeholder
      userName,  // AUTH DISABLED - was user.name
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
// AUTH DISABLED - authMiddleware removed temporarily
router.get('/history', async (req: any, res) => {
  try {
    // AUTH DISABLED - Get all interviews for now, filter by userId when auth is enabled
    const interviews = await Interview.find({
      // userId: req.userId,  // Uncomment when auth is enabled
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

// Delete an interview
// AUTH DISABLED - authMiddleware removed temporarily
router.delete('/:interviewId', async (req: any, res) => {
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

    await Interview.deleteOne({ _id: interviewId });

    res.json({ success: true, message: 'Interview deleted successfully' });
  } catch (error) {
    console.error('Error deleting interview:', error);
    res.status(500).json({ error: 'Failed to delete interview' });
  }
});

export default router;
