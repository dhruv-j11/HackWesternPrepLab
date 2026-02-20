import { GoogleGenerativeAI } from '@google/generative-ai';

const GEMINI_API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY || '';
const genAI = GEMINI_API_KEY ? new GoogleGenerativeAI(GEMINI_API_KEY) : null;

class GeminiService {
  constructor() {
    // Initialize model with correct model names
    if (genAI && GEMINI_API_KEY) {
      // Try multiple model names in order of preference
      const modelsToTry = [
        'gemini-pro',           // Most stable, widely available
        'gemini-1.5-pro',       // More capable
        'gemini-2.5-flash',     // Latest flash model
        'gemini-2.5-pro',       // Latest pro model
      ];
      
      for (const modelName of modelsToTry) {
        try {
          this.model = genAI.getGenerativeModel({ 
            model: modelName,
            generationConfig: {
              temperature: 0.7,
              topP: 0.95,
              topK: 40,
              maxOutputTokens: 4096, // Increased for more detailed feedback
            }
          });
          console.log(`Gemini model initialized: ${modelName}`);
          break; // Success, exit loop
        } catch (e) {
          console.warn(`Failed to initialize ${modelName}, trying next model...`);
          continue;
        }
      }
      
      if (!this.model) {
        console.warn('Could not initialize any Gemini model, using fallback mode');
        this.model = null;
      }
    } else {
      this.model = null;
      if (!GEMINI_API_KEY) {
        console.warn('Gemini API key not configured. Add EXPO_PUBLIC_GEMINI_API_KEY to .env');
      }
    }
  }

  async analyzeInterviewResponse(transcript, question, metrics = {}) {
    if (!this.model) {
      console.warn('Gemini API key not configured');
      return this.getFallbackFeedback(transcript, metrics);
    }

    try {
      const prompt = `You are an expert interview coach with 20+ years of experience at top companies like Google, Microsoft, and McKinsey. Your job is to provide EXTREMELY DETAILED, COMPREHENSIVE feedback that helps candidates improve significantly.

INTERVIEW QUESTION: "${question}"

CANDIDATE'S RESPONSE: "${transcript}"

PERFORMANCE METRICS:
- Filler words detected: ${metrics.totalFillerWords || 0}
- Speech rate: ${metrics.speechRate || 'N/A'} words per minute
- Vocabulary diversity: ${metrics.vocabularyDiversity || 'N/A'}%
- Speaking tone: ${metrics.tone || 'neutral'}
- Heart rate: ${metrics.pulseRate || 'N/A'} bpm ${metrics.pulseRate ? `(${this.interpretPulse(metrics.pulseRate)})` : ''}
- Breathing rate: ${metrics.breathingRate || 'N/A'} breaths/min ${metrics.breathingRate ? `(${this.interpretBreathing(metrics.breathingRate)})` : ''}
- Stress level: ${metrics.stressLevel?.level || 'N/A'}
- Response duration: ${metrics.duration ? Math.round(metrics.duration) + ' seconds' : 'N/A'}

PROVIDE EXTREMELY DETAILED ANALYSIS (minimum 200 words per section):

1. CONTENT ANALYSIS (write 3-4 detailed paragraphs):
   - Analyze relevance: Does the answer directly address the question? What percentage is relevant vs. off-topic?
   - Structure evaluation: Is there a clear introduction, body, and conclusion? How well-organized is the response?
   - Completeness: What key points are missing? What should have been included?
   - STAR method usage: Are specific examples provided? Are situations, tasks, actions, and results clearly articulated?
   - Quantifiable achievements: Are numbers, metrics, or concrete results mentioned?
   - Specific strengths: List 3-5 specific things the candidate did well in their content
   - Specific gaps: List 3-5 specific areas where content could be improved, with examples

2. COMMUNICATION SKILLS (write 3-4 detailed paragraphs):
   - Clarity: Is the message easy to understand? Are there confusing parts? Be specific.
   - Articulation: How clear is pronunciation and enunciation? Are words mumbled or rushed?
   - Pace analysis: Is the speaking speed appropriate? Too fast (indicates nervousness)? Too slow (indicates uncertainty)?
   - Filler word analysis: ${metrics.totalFillerWords || 0} filler words detected. Which specific words were used? At what points in the response? How does this impact credibility?
   - Vocabulary assessment: Is the word choice professional? Are there opportunities to use more sophisticated language?
   - Sentence structure: Are sentences clear and concise? Are there run-on sentences or fragments?
   - Specific communication strengths: List 3-5 things done well
   - Specific communication improvements: List 3-5 areas to improve with exact examples

3. CONFIDENCE & DELIVERY (write 3-4 detailed paragraphs):
   - Tone analysis: What does the tone convey? Confidence? Hesitation? Enthusiasm? Provide specific examples.
   - Energy level: Is the delivery engaging? Does it show passion for the role?
   - Physiological indicators: Heart rate ${metrics.pulseRate || 'N/A'} bpm and breathing ${metrics.breathingRate || 'N/A'}/min suggest what about stress levels? How does this correlate with delivery?
   - Stress management: Based on vital signs and tone, how well is the candidate managing interview stress?
   - Voice quality: Is the voice steady? Are there tremors or wavering?
   - Pauses and pacing: Are pauses used effectively? Are there awkward silences or rushed sections?
   - Confidence-building tips: Provide 5-7 specific, actionable tips to improve confidence and delivery
   - Specific delivery strengths: List 3-5 things done well
   - Specific delivery improvements: List 3-5 areas to improve with concrete suggestions

4. PROFESSIONALISM & FIT (write 2-3 detailed paragraphs):
   - Appropriateness: Is the response appropriate for the interview context?
   - Professional language: Is the language professional? Any slang or casual expressions?
   - Examples and evidence: Are concrete examples provided? How strong is the evidence?
   - Cultural fit indicators: Does the response show alignment with company values?
   - Areas needing improvement: List 3-5 specific professionalism improvements

5. ACTIONABLE RECOMMENDATIONS (provide 7-10 specific recommendations):
   - What to say differently: Provide 3-4 alternative phrasings or approaches
   - Practice exercises: List 3-4 specific exercises to practice
   - Immediate improvements: What can be fixed right away?
   - Long-term development: What skills need longer-term work?

6. SCORING BREAKDOWN:
   - Content quality: /30 points
   - Communication: /25 points
   - Confidence: /20 points
   - Professionalism: /15 points
   - Overall fit: /10 points
   - Total: /100 points

Respond with valid JSON only (no markdown, no code blocks):
{
  "strengths": ["detailed strength 1 with specific example from transcript", "detailed strength 2 with specific example", "detailed strength 3 with specific example", "detailed strength 4", "detailed strength 5"],
  "improvements": ["specific improvement area 1 with why it matters and impact", "specific improvement area 2 with why it matters and impact", "specific improvement area 3 with why it matters and impact", "specific improvement area 4", "specific improvement area 5"],
  "specificAdvice": ["concrete action 1 with how to implement", "concrete action 2 with how to implement", "concrete action 3 with how to implement", "concrete action 4", "concrete action 5", "concrete action 6", "concrete action 7"],
  "contentAnalysis": "3-4 detailed paragraphs (minimum 200 words) analyzing content quality, structure, examples, STAR method usage, quantifiable achievements, specific strengths and gaps with examples from the transcript",
  "communicationAnalysis": "3-4 detailed paragraphs (minimum 200 words) analyzing clarity, articulation, pace, filler words (specify which ones and where), vocabulary, sentence structure, with specific examples from the transcript",
  "confidenceAnalysis": "3-4 detailed paragraphs (minimum 200 words) analyzing tone, energy, physiological indicators, stress management, voice quality, pauses, with 5-7 specific confidence-building tips and examples from the transcript",
  "score": 85,
  "scoreBreakdown": {
    "contentQuality": 25,
    "communication": 22,
    "confidence": 18,
    "professionalism": 13,
    "overallFit": 7
  },
  "summary": "Comprehensive 4-5 sentence overall assessment summarizing key strengths, main areas for improvement, and overall performance",
  "physiologicalInsights": "Detailed 2-3 paragraph analysis of stress levels, confidence indicators from vital signs (heart rate ${metrics.pulseRate || 'N/A'} bpm, breathing ${metrics.breathingRate || 'N/A'}/min), correlation with delivery quality, and specific recommendations for stress management"
}`;

      // Generate content with proper error handling
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      
      // Check for errors in response
      if (!response) {
        throw new Error('Empty response from Gemini API');
      }
      
      const text = response.text().trim();
      
      if (!text || text.length === 0) {
        throw new Error('Empty text response from Gemini API');
      }
      
      console.log('Gemini response received, length:', text.length);
      
      // Try to parse JSON from the response
      try {
        // Remove markdown code blocks if present
        let jsonText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        // Find JSON object
        const jsonMatch = jsonText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          // Ensure all required fields exist with detailed feedback
          return {
            strengths: parsed.strengths || [],
            improvements: parsed.improvements || [],
            specificAdvice: parsed.specificAdvice || [],
            contentAnalysis: parsed.contentAnalysis || '',
            communicationAnalysis: parsed.communicationAnalysis || '',
            confidenceAnalysis: parsed.confidenceAnalysis || '',
            score: parsed.score || 75,
            scoreBreakdown: parsed.scoreBreakdown || {
              contentQuality: parsed.score || 75,
              communication: 0,
              confidence: 0,
              professionalism: 0,
              overallFit: 0,
            },
            summary: parsed.summary || 'Response analyzed.',
            physiologicalInsights: parsed.physiologicalInsights || this.getPhysiologicalInsights(metrics),
          };
        }
      } catch (e) {
        console.warn('Failed to parse JSON, using text response:', e);
      }

      // Fallback to text parsing
      return this.parseTextResponse(text, metrics);
    } catch (error) {
      console.error('Gemini API Error:', error);
      console.error('Error details:', {
        message: error.message,
        stack: error.stack,
        name: error.name,
      });
      
      // If it's a model error, try to reinitialize with a different model
      if (error.message && (error.message.includes('model') || error.message.includes('not found') || error.message.includes('404'))) {
        console.warn('Model error detected, trying alternative models...');
        const alternativeModels = ['gemini-pro', 'gemini-1.5-pro', 'gemini-2.5-flash', 'gemini-2.5-pro'];
        
        for (const modelName of alternativeModels) {
          try {
            console.log(`Trying model: ${modelName}`);
            const altModel = genAI.getGenerativeModel({ 
              model: modelName,
              generationConfig: {
                temperature: 0.7,
                topP: 0.95,
                topK: 40,
                maxOutputTokens: 4096,
              }
            });
            
            // Retry with the new model
            const result = await altModel.generateContent(prompt);
            const response = await result.response;
            const text = response.text().trim();
            const jsonMatch = text.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
              const parsed = JSON.parse(jsonMatch[0]);
              console.log(`Successfully used model: ${modelName}`);
              // Update this.model for future use
              this.model = altModel;
              return {
                strengths: parsed.strengths || [],
                improvements: parsed.improvements || [],
                specificAdvice: parsed.specificAdvice || [],
                contentAnalysis: parsed.contentAnalysis || '',
                communicationAnalysis: parsed.communicationAnalysis || '',
                confidenceAnalysis: parsed.confidenceAnalysis || '',
                score: parsed.score || 75,
                scoreBreakdown: parsed.scoreBreakdown || {},
                summary: parsed.summary || 'Response analyzed.',
                physiologicalInsights: parsed.physiologicalInsights || this.getPhysiologicalInsights(metrics),
              };
            }
          } catch (retryError) {
            console.warn(`Model ${modelName} also failed:`, retryError.message);
            continue;
          }
        }
      }
      
      return this.getFallbackFeedback(transcript, metrics);
    }
  }

  interpretPulse(pulseRate) {
    if (pulseRate > 90) return 'elevated stress or nervousness';
    if (pulseRate > 80) return 'moderate stress levels';
    if (pulseRate < 60) return 'very calm, possibly too relaxed';
    return 'normal, controlled response';
  }

  interpretBreathing(breathingRate) {
    if (breathingRate > 20) return 'rapid breathing, possible anxiety';
    if (breathingRate > 18) return 'slightly elevated, some nervousness';
    if (breathingRate < 12) return 'very calm and controlled';
    return 'normal, steady breathing';
  }

  parseTextResponse(text, metrics) {
    const strengths = [];
    const improvements = [];
    const advice = [];
    let score = 75;

    // Analyze based on actual metrics
    if (metrics.transcript && metrics.transcript.length > 50) {
      strengths.push('Provided detailed, comprehensive response');
    }
    
    if (metrics.totalFillerWords > 5) {
      improvements.push(`Reduce filler words (${metrics.totalFillerWords} detected)`);
      advice.push('Practice pausing instead of using "um", "uh", or "like"');
      score -= metrics.totalFillerWords * 2;
    }
    
    if (metrics.tone === 'hesitant') {
      improvements.push('Speak with more confidence and energy');
      advice.push('Practice speaking with conviction and enthusiasm');
      score -= 10;
    }
    
    if (metrics.pulseRate && metrics.pulseRate > 90) {
      improvements.push('Manage stress levels - elevated heart rate detected');
      advice.push('Practice breathing exercises before interviews');
      score -= 5;
    }

    if (metrics.vocabularyDiversity && metrics.vocabularyDiversity < 30) {
      improvements.push('Use more varied vocabulary');
      advice.push('Practice expressing ideas with different word choices');
    }

    return {
      strengths: strengths.length > 0 ? strengths : ['Clear communication attempt'],
      improvements: improvements.length > 0 ? improvements : ['Continue practicing'],
      specificAdvice: advice.length > 0 ? advice : ['Keep practicing to improve'],
      score: Math.max(50, Math.min(100, score)),
      summary: text.substring(0, 200) || 'Response received. Continue practicing to improve your interview skills.',
      physiologicalInsights: this.getPhysiologicalInsights(metrics),
    };
  }

  getPhysiologicalInsights(metrics) {
    const insights = [];
    if (metrics.pulseRate) {
      insights.push(`Heart rate: ${metrics.pulseRate} bpm - ${this.interpretPulse(metrics.pulseRate)}`);
    }
    if (metrics.breathingRate) {
      insights.push(`Breathing: ${metrics.breathingRate} breaths/min - ${this.interpretBreathing(metrics.breathingRate)}`);
    }
    if (metrics.stressLevel) {
      insights.push(`Stress level: ${metrics.stressLevel.level} - ${metrics.stressLevel.recommendation || ''}`);
    }
    return insights.join('. ') || 'Physiological data not available';
  }

  getFallbackFeedback(transcript, metrics) {
    const feedback = {
      strengths: [],
      improvements: [],
      specificAdvice: [],
      contentAnalysis: '',
      communicationAnalysis: '',
      confidenceAnalysis: '',
      score: 75,
      summary: 'Response analyzed. Continue practicing to improve.',
      physiologicalInsights: this.getPhysiologicalInsights(metrics),
    };

    if (transcript && transcript.length > 50) {
      feedback.strengths.push('Provided detailed response');
      feedback.contentAnalysis = 'Your response shows good length and detail. Consider structuring your answer with clear points and examples to make it more impactful.';
    } else {
      feedback.improvements.push('Provide more detailed responses');
      feedback.contentAnalysis = 'Your response was brief. Try to expand on your points with specific examples and the STAR method (Situation, Task, Action, Result).';
    }
    
    if (metrics.totalFillerWords > 5) {
      feedback.improvements.push(`Reduce filler words (${metrics.totalFillerWords} found)`);
      feedback.specificAdvice.push('Practice pausing instead of using filler words');
      feedback.communicationAnalysis = `You used ${metrics.totalFillerWords} filler words. Practice replacing "um", "uh", and "like" with brief pauses. This will make you sound more confident and professional.`;
      feedback.score -= metrics.totalFillerWords * 2;
    } else {
      feedback.strengths.push('Good use of pauses instead of filler words');
      feedback.communicationAnalysis = 'Your speech was clear with minimal filler words. Continue practicing to maintain this level of clarity.';
    }
    
    if (metrics.tone === 'hesitant') {
      feedback.improvements.push('Speak with more confidence');
      feedback.specificAdvice.push('Practice speaking with energy and conviction');
      feedback.confidenceAnalysis = 'Your tone suggests some hesitation. Practice speaking with more energy and conviction. Record yourself and listen back to identify areas where you can sound more confident.';
      feedback.score -= 10;
    } else {
      feedback.strengths.push('Confident speaking tone');
      feedback.confidenceAnalysis = 'Your tone conveys confidence. Keep practicing to maintain this level of assurance in your delivery.';
    }
    
    if (metrics.pulseRate && metrics.pulseRate > 90) {
      feedback.improvements.push('Manage stress - elevated heart rate detected');
      feedback.specificAdvice.push('Practice breathing exercises before interviews');
      feedback.confidenceAnalysis += ' Your elevated heart rate suggests some nervousness. Practice deep breathing exercises before interviews to help manage stress.';
    } else if (metrics.pulseRate && metrics.pulseRate < 60) {
      feedback.strengths.push('Very calm and relaxed');
      feedback.confidenceAnalysis += ' Your low heart rate indicates excellent stress management.';
    }
    
    if (metrics.vocabularyDiversity && metrics.vocabularyDiversity < 30) {
      feedback.improvements.push('Use more varied vocabulary');
      feedback.specificAdvice.push('Practice expressing ideas with different word choices');
      feedback.communicationAnalysis += ' Consider using more varied vocabulary to demonstrate your communication skills.';
    }

    if (feedback.strengths.length === 0) {
      feedback.strengths.push('Good effort in responding to the question');
    }
    
    if (feedback.improvements.length === 0) {
      feedback.improvements.push('Continue practicing to refine your responses');
    }
    
    if (feedback.specificAdvice.length === 0) {
      feedback.specificAdvice.push('Keep practicing and recording yourself to improve');
    }

    feedback.score = Math.max(50, Math.min(100, feedback.score));
    return feedback;
  }
}

export default new GeminiService();

