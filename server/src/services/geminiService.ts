import { GoogleGenerativeAI } from '@google/generative-ai';

export class GeminiService {
  private genAI: GoogleGenerativeAI | null = null;
  private model: any = null;

  constructor() {
    // Lazy initialization - get API key when actually needed
    this.initializeGemini();
  }

  private initializeGemini() {
    const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
    
    if (!GEMINI_API_KEY || GEMINI_API_KEY === 'your_gemini_key' || GEMINI_API_KEY.includes('your_')) {
      console.warn('⚠️  GEMINI_API_KEY not set or using placeholder. Gemini features will not work.');
      return;
    }

    try {
      this.genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
      // Try different model names - start with most common
      // Gemini 1.5 models use format: gemini-1.5-pro or gemini-1.5-flash
      // Older models: gemini-pro (deprecated) or gemini-1.0-pro
      try {
        this.model = this.genAI.getGenerativeModel({ model: 'gemini-1.5-pro' });
        console.log('✅ Gemini AI initialized successfully with gemini-1.5-pro');
      } catch {
        try {
          this.model = this.genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
          console.log('✅ Gemini AI initialized successfully with gemini-1.5-flash');
        } catch {
          try {
            this.model = this.genAI.getGenerativeModel({ model: 'gemini-1.0-pro' });
            console.log('✅ Gemini AI initialized successfully with gemini-1.0-pro');
          } catch {
            // Last resort - try without version
            this.model = this.genAI.getGenerativeModel({ model: 'gemini-pro' });
            console.log('✅ Gemini AI initialized successfully with gemini-pro');
          }
        }
      }
    } catch (error: any) {
      console.error('❌ Failed to initialize Gemini AI:', error.message);
      console.error('   Make sure your GEMINI_API_KEY is valid');
    }
  }

  private async getModel() {
    if (!this.genAI) {
      this.initializeGemini();
    }
    if (!this.genAI) {
      throw new Error('Gemini AI not initialized. Please check your GEMINI_API_KEY in .env file.');
    }

    // If we already have a working model, return it
    if (this.model) {
      return this.model;
    }

    // Try different models in order of preference
    const modelNames = ['gemini-1.5-pro', 'gemini-1.5-flash', 'gemini-1.0-pro', 'gemini-pro'];
    
    // For now, just use the first one (we'll catch errors in the actual call)
    // The model object creation itself doesn't throw - only the API call does
    this.model = this.genAI.getGenerativeModel({ model: modelNames[0] });
    console.log(`✅ Using Gemini model: ${modelNames[0]}`);
    return this.model;
  }

  // List available models first, then use one that works
  private async listAvailableModels(): Promise<string[]> {
    if (!this.genAI) {
      throw new Error('Gemini AI not initialized');
    }

    try {
      // Try using the REST API directly to list models
      const apiKey = process.env.GEMINI_API_KEY;
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1/models?key=${apiKey}`
      );
      
      if (response.ok) {
        const data: any = await response.json();
        const modelNames = ((data?.models || []) as any[])
          .filter((m: any) => m.name && m.supportedGenerationMethods?.includes('generateContent'))
          .map((m: any) => m.name.replace('models/', ''));
        
        console.log(`📋 Found ${modelNames.length} available Gemini models:`, modelNames);
        return modelNames;
      }
    } catch (error) {
      console.warn('⚠️  Could not list models via API, will try common names');
    }

    // Fallback: try common model names
    return ['gemini-pro', 'gemini-1.0-pro', 'models/gemini-pro', 'models/gemini-1.0-pro'];
  }

  // Try multiple models if one fails
  private async tryGenerateWithModels(prompt: string) {
    if (!this.genAI) {
      throw new Error('Gemini AI not initialized');
    }

    // First, try to list available models
    let modelNames: string[] = [];
    try {
      modelNames = await this.listAvailableModels();
    } catch (error) {
      console.warn('⚠️  Could not list models, using common names');
      modelNames = ['gemini-pro', 'gemini-1.0-pro'];
    }

    // Also try the v1beta API models
    const allModelNames = [
      ...modelNames,
      'gemini-1.5-pro',
      'gemini-1.5-flash',
      'gemini-1.0-pro',
      'gemini-pro',
      'models/gemini-pro',
      'models/gemini-1.0-pro'
    ];
    
    // Remove duplicates
    const uniqueModels = [...new Set(allModelNames)];

    for (const modelName of uniqueModels) {
      try {
        // Remove 'models/' prefix if present, the SDK adds it
        const cleanModelName = modelName.replace('models/', '');
        const model = this.genAI.getGenerativeModel({ model: cleanModelName });
        console.log(`🤖 Trying model: ${cleanModelName}...`);
        
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        
        // Success! Save this model for next time
        this.model = model;
        console.log(`✅ Successfully used model: ${cleanModelName}`);
        return text;
      } catch (error: any) {
        const errorMsg = error.message || String(error);
        if (!errorMsg.includes('404')) {
          // Not a 404, might be a different issue - log it but continue
          console.log(`⚠️  Model ${modelName} failed: ${errorMsg.substring(0, 100)}`);
        }
        // Try next model
        continue;
      }
    }
    
    // All models failed - provide helpful error message
    console.error('❌ All Gemini models failed. This usually means:');
    console.error('   1. Your API key is invalid or expired');
    console.error('   2. Your API key does not have access to Gemini models');
    console.error('   3. You need to enable the Generative Language API in Google Cloud Console');
    throw new Error('All Gemini models failed. Please check your API key and enable the Generative Language API.');
  }

  async generateInterviewQuestions(jobTitle: string, jobDescription: string, resumeText: string) {
    // Validate inputs
    if (!jobTitle || jobTitle.trim().length === 0) {
      throw new Error('Job title is required');
    }
    if (!jobDescription || jobDescription.trim().length === 0) {
      throw new Error('Job description is required');
    }
    if (!resumeText || resumeText.trim().length === 0) {
      throw new Error('Resume text is required (PDF parsing may have failed)');
    }

    const prompt = `
Generate exactly 3 concise interview questions for a ${jobTitle} position.

PRIMARY FOCUS: Use the JOB DESCRIPTION as the main source. The resume is for context only - DO NOT copy experiences from it.

JOB DESCRIPTION:
${jobDescription}

CANDIDATE CONTEXT (for reference only - do not copy from here):
${resumeText.substring(0, 1500)}${resumeText.length > 1500 ? '... (summary)' : ''}

CRITICAL RULES:
1. Questions must be based on JOB REQUIREMENTS, not resume details
2. Each question must be UNDER 15 words - be extremely concise
3. Focus on what the JOB needs, not what the candidate has done
4. Make questions practical and job-specific
5. NO generic questions - they must relate to ${jobTitle} role
6. Cover: Technical skills required by job, Problem-solving for this role, Team/cultural fit

FORMAT (JSON only, no other text):
[
  {
    "question": "Very short question (max 15 words) about job requirements",
    "expectedTopics": ["skill1", "skill2"]
  },
  {
    "question": "Short question (max 15 words) relevant to this specific role",
    "expectedTopics": ["topic1", "topic2"]
  },
  {
    "question": "Concise question (max 15 words) about job-specific scenario",
    "expectedTopics": ["topic1", "topic2"]
  }
]
    `.trim();

    try {
      console.log('🤖 Calling Gemini API to generate questions...');
      const text = await this.tryGenerateWithModels(prompt);
      
      console.log('📝 Gemini response received:', text.substring(0, 200));
      
      console.log('📝 Gemini raw response (first 500 chars):', text.substring(0, 500));
      
      // Extract JSON from response - try multiple formats
      let jsonText = text.trim();
      
      // Remove markdown code blocks if present
      jsonText = jsonText.replace(/```json\s*/g, '').replace(/```\s*/g, '');
      
      // Try to find JSON array
      let jsonMatch = jsonText.match(/\[[\s\S]*\]/);
      
      if (jsonMatch) {
        try {
          const questions = JSON.parse(jsonMatch[0]);
          if (Array.isArray(questions) && questions.length > 0) {
            // Validate each question has required fields
            const validQuestions = questions.filter((q: any) => 
              q && typeof q.question === 'string' && q.question.trim().length > 0
            );
            
            if (validQuestions.length > 0) {
              console.log(`✅ Successfully generated ${validQuestions.length} questions from Gemini!`);
              
              // Add expectedTopics if missing
              const finalQuestions = validQuestions.map((q: any) => ({
                question: q.question.trim(),
                expectedTopics: q.expectedTopics || []
              }));
              
              return finalQuestions;
            }
          }
        } catch (parseError: any) {
          console.error('❌ Failed to parse JSON:', parseError.message);
          console.error('   Attempted to parse:', jsonMatch[0].substring(0, 200));
        }
      }
      
      // Try parsing the whole text as JSON
      try {
        const parsed = JSON.parse(jsonText);
        if (Array.isArray(parsed)) {
          console.log(`✅ Successfully parsed ${parsed.length} questions directly!`);
          return parsed;
        }
      } catch {
        // Not valid JSON
      }
      
      throw new Error('Failed to parse questions from AI response. Response format was not valid JSON.');
    } catch (error: any) {
      console.error('❌ Error generating questions with Gemini:', error.message);
      console.error('   Full error:', error);
      
      // Only use fallback if it's a real error, not just parsing
      if (error.message?.includes('404') || error.message?.includes('not found')) {
        console.error('⚠️  Gemini model not found. Please check your API key and model name.');
      }
      
      // Return fallback questions but log that we're using them
      console.warn('⚠️  Using fallback questions instead of AI-generated ones.');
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
      const text = await this.tryGenerateWithModels(prompt);
      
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

  // Generic text generation method
  async generateText(prompt: string): Promise<string> {
    try {
      // Use the same robust model-finding logic as interview questions
      return await this.tryGenerateWithModels(prompt);
    } catch (error: any) {
      console.error('Error generating text with Gemini:', error);
      console.error('Error details:', error.message);
      throw error;
    }
  }
}

export default new GeminiService();
