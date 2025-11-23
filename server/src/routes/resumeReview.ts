import { Router } from 'express';
import multer from 'multer';
import pdfParse from 'pdf-parse';
import fs from 'fs/promises';
import path from 'path';
import geminiService from '../services/geminiService';

const router = Router();

// Configure multer for PDF uploads
const uploadsDir = path.join(process.cwd(), 'server', 'uploads');
fs.mkdir(uploadsDir, { recursive: true }).catch(() => {});

const upload = multer({
  dest: uploadsDir,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf' || file.originalname.toLowerCase().endsWith('.pdf')) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'));
    }
  }
});

// Simple ATS scoring based on formatting and structure
function calculateATSScore(resumeText: string, jobDescription: string): number {
  let score = 0;
  const resumeLower = resumeText.toLowerCase();
  const jobLower = jobDescription.toLowerCase();
  
  // Extract keywords from job description (4+ characters)
  const jobKeywords = jobLower.match(/\b\w{4,}\b/g) || [];
  const uniqueJobKeywords = [...new Set(jobKeywords)];
  
  // Check for keyword matches (40% of score)
  let matchedCount = 0;
  uniqueJobKeywords.forEach((keyword: string) => {
    if (resumeLower.includes(keyword) && keyword.length > 3) {
      matchedCount++;
    }
  });
  const keywordScore = Math.min(40, (matchedCount / uniqueJobKeywords.length) * 40);
  score += keywordScore;
  
  // Check for common sections (30% of score)
  const sections = ['experience', 'education', 'skills', 'projects', 'certifications', 'achievements'];
  let sectionsFound = 0;
  sections.forEach(section => {
    if (resumeLower.includes(section)) {
      sectionsFound++;
    }
  });
  score += Math.min(30, (sectionsFound / sections.length) * 30);
  
  // Check for contact information (10% of score)
  if (resumeLower.match(/@/)) score += 5; // Email
  if (resumeLower.match(/\d{3}[-.\s]?\d{3}[-.\s]?\d{4}/)) score += 5; // Phone
  
  // Check for dates (shows work history) (10% of score)
  if (resumeLower.match(/\d{4}/)) score += 10;
  
  // Check for formatting (10% of score)
  const hasLineBreaks = resumeText.split('\n').length > 5;
  const hasBullets = resumeLower.includes('•') || resumeLower.includes('-') || resumeLower.includes('*');
  if (hasLineBreaks) score += 5;
  if (hasBullets) score += 5;
  
  return Math.round(Math.min(100, score));
}

// Analyze resume using Gemini AI
router.post('/analyze', upload.single('resume'), async (req: any, res) => {
  try {
    const { jobTitle, jobDescription } = req.body;
    
    if (!req.file) {
      return res.status(400).json({ error: 'Resume PDF is required' });
    }
    
    if (!jobTitle || !jobDescription) {
      return res.status(400).json({ error: 'Job title and description are required' });
    }
    
    // Parse PDF
    const pdfBuffer = await fs.readFile(req.file.path);
    const pdfData = await pdfParse(pdfBuffer);
    const resumeText = pdfData.text;
    
    if (!resumeText || resumeText.trim().length === 0) {
      await fs.unlink(req.file.path);
      return res.status(400).json({ error: 'PDF file appears to be empty or could not extract text' });
    }
    
    // Calculate ATS score
    let atsScore = calculateATSScore(resumeText, jobDescription);
    
    // Use Gemini to analyze resume and provide feedback
    let geminiFeedback = '';
    let overallScore = atsScore;
    
    try {
      console.log('🤖 Generating resume analysis with Gemini AI...');
      
      const prompt = `
You are an expert resume reviewer and career advisor with years of experience helping candidates improve their resumes. Analyze the following resume for the given job position and provide constructive, actionable feedback with numeric scores.

Job Title: ${jobTitle}

Job Description:
${jobDescription.substring(0, 3000)}${jobDescription.length > 3000 ? '... (truncated)' : ''}

Resume:
${resumeText.substring(0, 4000)}${resumeText.length > 4000 ? '... (truncated)' : ''}

You must provide your analysis in JSON format with the following structure:
{
  "overallScore": <number between 0-100>,
  "atsScore": <number between 0-100>,
  "feedback": "<comprehensive analysis text>"
}

For the scores:
- overallScore: Rate how well the resume overall matches the job requirements (0-100). Consider content quality, relevance, experience alignment, and presentation.
- atsScore: Rate ATS (Applicant Tracking System) compatibility (0-100). Consider keyword matching, formatting, structure, and how well it would parse through automated systems.

For the feedback text, provide a comprehensive analysis in clear paragraphs (not bullet points) covering:
1. Overall Assessment (2-3 sentences summarizing how well the resume aligns with the job requirements)
2. Strengths (3-5 specific points highlighting what the resume does well)
3. Areas for Improvement (3-5 specific points with actionable advice)
4. Specific Recommendations (3-4 concrete suggestions to better align the resume with this role)
5. Formatting Notes (only if there are significant formatting issues)

IMPORTANT:
- The JSON must be valid and parseable
- Scores must be integers between 0-100
- Be professional, constructive, and specific in feedback
- Focus on actionable improvements
- Reference specific parts of the resume or job description
- Keep feedback between 300-500 words
- Do not use markdown formatting, bullet points, numbered lists, or emojis in the feedback text
      `;
      
      const response = await geminiService.generateText(prompt);
      
      // Try to parse JSON from response
      let parsedResponse: any = null;
      try {
        // Extract JSON from response (handle cases where there's extra text)
        const jsonMatch = response.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          parsedResponse = JSON.parse(jsonMatch[0]);
        }
      } catch (parseError) {
        console.error('Error parsing Gemini JSON response:', parseError);
      }
      
      if (parsedResponse && typeof parsedResponse.overallScore === 'number' && typeof parsedResponse.atsScore === 'number') {
        // Use Gemini's scores
        overallScore = Math.max(0, Math.min(100, Math.round(parsedResponse.overallScore)));
        const geminiAtsScore = Math.max(0, Math.min(100, Math.round(parsedResponse.atsScore)));
        // Use Gemini's ATS score if it's reasonable, otherwise use calculated one
        atsScore = geminiAtsScore > 0 ? geminiAtsScore : atsScore;
        geminiFeedback = parsedResponse.feedback || response || 'Unable to generate detailed feedback at this time.';
        console.log(`✅ Gemini scores: Overall=${overallScore}, ATS=${atsScore}`);
      } else {
        // Fallback: use calculated ATS score and try to extract feedback
        geminiFeedback = parsedResponse?.feedback || response || 'Unable to generate detailed feedback at this time.';
        console.log(`⚠️ Could not parse Gemini scores, using calculated ATS score: ${atsScore}`);
      }
      
      console.log(`✅ Gemini feedback generated (${geminiFeedback.length} characters)`);
      
    } catch (geminiError: any) {
      console.error('❌ Error getting Gemini feedback:', geminiError);
      console.error('   Error message:', geminiError.message);
      console.error('   Error stack:', geminiError.stack?.substring(0, 200));
      
      // Provide a more helpful fallback message
      geminiFeedback = `Resume analysis completed successfully. Your ATS compatibility score is ${atsScore}/100, which indicates ${atsScore >= 80 ? 'excellent' : atsScore >= 60 ? 'good' : 'moderate'} alignment with the job requirements. 

For detailed AI-powered feedback and improvement suggestions, please ensure your Gemini API key is properly configured in the server environment variables.`;
    }
    
    // Clean up uploaded file
    await fs.unlink(req.file.path);
    
    res.json({
      success: true,
      scores: {
        overall: overallScore,
        ats: atsScore
      },
      feedback: geminiFeedback || `Resume analysis complete. Your ATS compatibility score is ${atsScore}/100.`,
      resumeText: resumeText.substring(0, 5000) // Limit response size
    });
  } catch (error: any) {
    console.error('Error analyzing resume:', error);
    res.status(500).json({ error: error.message || 'Failed to analyze resume' });
  }
});

// Send resume review report via email
router.post('/send-report', async (req: any, res) => {
  try {
    const { email, jobTitle, scores, feedback } = req.body;
    
    if (!email || !jobTitle || !scores || !feedback) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    // Import email service dynamically
    const emailService = (await import('../services/emailService')).default;
    
    const emailContent = `
      <h2>Resume Review Report for ${jobTitle}</h2>
      
      <h3>Overall Score: ${Math.round(scores.overall)}/100</h3>
      <p>ATS Compatibility Score: ${Math.round(scores.ats)}/100</p>
      
      <h4>Detailed Analysis:</h4>
      <div style="white-space: pre-wrap; font-family: Arial, sans-serif; line-height: 1.6;">${feedback}</div>
      
      <p>Best of luck with your application!</p>
      <p>- PrepLab Team</p>
    `;
    
    await emailService.sendEmail(
      email,
      `Resume Review Report - ${jobTitle}`,
      emailContent
    );
    
    res.json({ success: true, message: 'Report sent successfully' });
  } catch (error: any) {
    console.error('Error sending report:', error);
    res.status(500).json({ error: error.message || 'Failed to send report' });
  }
});

export default router;
