#!/bin/bash

# Services
cat > src/services/geminiService.ts << 'EOF'
import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'your_gemini_key');

export class GeminiService {
  private model = genAI.getGenerativeModel({ model: 'gemini-pro' });

  async generateInterviewQuestions(jobTitle: string, jobDescription: string, resumeText: string) {
    const prompt = `
      You are an expert HR recruiter and senior technical interviewer. Based on the following information, generate 3 high-quality, expert-level interview questions that would be asked in a real interview.

      Job Title: ${jobTitle}
      Job Description: ${jobDescription}
      
      Candidate Resume:
      ${resumeText}

      Generate exactly 3 questions that:
      1. Are specific to the candidate's experience and the job requirements
      2. Test deep understanding and practical application
      3. Would be asked by senior recruiters or hiring managers
      4. Cover different aspects (technical skills, experience, behavioral)

      Format the response as a JSON array with this structure:
      [
        {
          "question": "The interview question",
          "expectedTopics": ["topic1", "topic2", "topic3"] // Key topics the answer should cover
        }
      ]
    `;

    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      // Extract JSON from response
      const jsonMatch = text.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      throw new Error('Failed to parse questions from AI response');
    } catch (error) {
      console.error('Error generating questions:', error);
      // Fallback questions
      return [
        {
          question: "Tell me about your most challenging project and how you overcame the obstacles.",
          expectedTopics: ["problem-solving", "technical skills", "teamwork"]
        },
        {
          question: "How does your experience align with the requirements of this role?",
          expectedTopics: ["relevant experience", "skills match", "career goals"]
        },
        {
          question: "Describe a time when you had to learn a new technology quickly. How did you approach it?",
          expectedTopics: ["learning ability", "adaptability", "methodology"]
        }
      ];
    }
  }

  async analyzeInterview(
    questions: any[],
    responses: any[],
    jobTitle: string,
    jobDescription: string,
    biometrics?: any
  ) {
    const responsesText = responses.map((r, i) => 
      `Question ${i + 1}: ${questions[i].question}\nAnswer: ${r.transcript}\nDuration: ${r.duration}s\n`
    ).join('\n');

    const biometricsText = biometrics ? `
      Average Heart Rate: ${biometrics.heartRate.reduce((a: number, b: number) => a + b, 0) / biometrics.heartRate.length} bpm
      Average Breathing Rate: ${biometrics.breathingRate.reduce((a: number, b: number) => a + b, 0) / biometrics.breathingRate.length} breaths/min
    ` : 'No biometric data available';

    const prompt = `
      Analyze this interview performance and provide a comprehensive 500-word report.

      Job Title: ${jobTitle}
      Job Description: ${jobDescription}

      Interview Responses:
      ${responsesText}

      Biometric Data:
      ${biometricsText}

      Provide:
      1. An overall score out of 100
      2. A brief feedback summary (2-3 sentences)
      3. A detailed 500-word report covering:
         - Strengths demonstrated
         - Areas for improvement
         - Specific recommendations
         - Communication effectiveness
         - Technical competency (if applicable)
         - Cultural fit assessment
         - Stress management (if biometric data available)

      Format as JSON:
      {
        "score": 85,
        "feedback": "Brief summary here",
        "detailedReport": "500-word detailed report here"
      }
    `;

    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      throw new Error('Failed to parse analysis from AI response');
    } catch (error) {
      console.error('Error analyzing interview:', error);
      return {
        score: 75,
        feedback: "Good performance overall with room for improvement in articulating technical concepts.",
        detailedReport: "The interview performance was satisfactory..."
      };
    }
  }
}

export default new GeminiService();
EOF

cat > src/services/elevenLabsService.ts << 'EOF'
import axios from 'axios';

export class ElevenLabsService {
  private apiKey = process.env.ELEVENLABS_API_KEY || 'your_elevenlabs_key';
  private voiceId = process.env.ELEVENLABS_VOICE_ID || 'your_voice_id';
  private apiUrl = 'https://api.elevenlabs.io/v1';

  async textToSpeech(text: string): Promise<Buffer> {
    try {
      const response = await axios.post(
        `${this.apiUrl}/text-to-speech/${this.voiceId}`,
        {
          text,
          model_id: 'eleven_monolingual_v1',
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.5,
            style: 0.5,
            use_speaker_boost: true
          }
        },
        {
          headers: {
            'Accept': 'audio/mpeg',
            'xi-api-key': this.apiKey,
            'Content-Type': 'application/json'
          },
          responseType: 'arraybuffer'
        }
      );

      return Buffer.from(response.data);
    } catch (error) {
      console.error('ElevenLabs TTS error:', error);
      throw new Error('Failed to generate speech');
    }
  }

  async getVoices() {
    try {
      const response = await axios.get(`${this.apiUrl}/voices`, {
        headers: {
          'xi-api-key': this.apiKey
        }
      });

      return response.data.voices;
    } catch (error) {
      console.error('Error fetching voices:', error);
      return [];
    }
  }

  // Stream audio for real-time playback
  async streamTextToSpeech(text: string, onData: (chunk: Buffer) => void): Promise<void> {
    try {
      const response = await axios.post(
        `${this.apiUrl}/text-to-speech/${this.voiceId}/stream`,
        {
          text,
          model_id: 'eleven_monolingual_v1',
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.5
          }
        },
        {
          headers: {
            'xi-api-key': this.apiKey,
            'Content-Type': 'application/json'
          },
          responseType: 'stream'
        }
      );

      response.data.on('data', (chunk: Buffer) => {
        onData(chunk);
      });

      return new Promise((resolve, reject) => {
        response.data.on('end', resolve);
        response.data.on('error', reject);
      });
    } catch (error) {
      console.error('ElevenLabs streaming error:', error);
      throw new Error('Failed to stream speech');
    }
  }
}

export default new ElevenLabsService();
EOF

cat > src/services/emailService.ts << 'EOF'
import sgMail from '@sendgrid/mail';

// Configure SendGrid
sgMail.setApiKey(process.env.SENDGRID_API_KEY || 'your_sendgrid_key');

export class EmailService {
  private fromEmail = process.env.SENDGRID_FROM_EMAIL || 'preplabs.hackwestern@gmail.com';

  async sendInterviewReport(
    toEmail: string,
    userName: string,
    jobTitle: string,
    score: number,
    report: string
  ) {
    const msg = {
      to: toEmail,
      from: this.fromEmail,
      subject: `Your PrepLab Interview Report - ${jobTitle}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; background-color: #f4f4f4; margin: 0; padding: 0; }
            .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; }
            .header { background-color: #000000; color: #ffffff; padding: 30px; text-align: center; }
            .content { padding: 40px; }
            .score-box { 
              background-color: #f8f9fa; 
              border-radius: 10px; 
              padding: 20px; 
              text-align: center; 
              margin: 20px 0;
            }
            .score { 
              font-size: 48px; 
              font-weight: bold; 
              color: ${score >= 80 ? '#28a745' : score >= 60 ? '#ffc107' : '#dc3545'};
            }
            .report { 
              line-height: 1.8; 
              color: #333333; 
              margin-top: 30px;
              white-space: pre-wrap;
            }
            .footer { 
              background-color: #f8f9fa; 
              padding: 20px; 
              text-align: center; 
              font-size: 14px; 
              color: #666666;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>PrepLab Interview Report</h1>
            </div>
            <div class="content">
              <h2>Hello ${userName},</h2>
              <p>Thank you for completing your practice interview for the <strong>${jobTitle}</strong> position.</p>
              
              <div class="score-box">
                <p>Your Overall Score</p>
                <div class="score">${score}/100</div>
              </div>
              
              <div class="report">
                <h3>Detailed Performance Analysis</h3>
                ${report}
              </div>
              
              <p style="margin-top: 40px;">Keep practicing and improving your interview skills with PrepLab!</p>
            </div>
            <div class="footer">
              <p>© 2024 PrepLab - AI Interview Practice Platform</p>
              <p>This is an automated email, please do not reply.</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
        PrepLab Interview Report
        
        Hello ${userName},
        
        Your practice interview score for ${jobTitle}: ${score}/100
        
        Detailed Report:
        ${report}
        
        Keep practicing with PrepLab!
      `
    };

    try {
      await sgMail.send(msg);
      console.log('Email sent successfully');
      return true;
    } catch (error) {
      console.error('Error sending email:', error);
      return false;
    }
  }
}

export default new EmailService();
EOF
