class SpeechAnalysisService {
  constructor() {
    this.fillerWords = ['uh', 'uhh', 'um', 'umm', 'ah', 'ahh', 'er', 'errm', 'like', 'you know', 'so', 'well'];
    this.transcript = '';
    this.audioLevels = [];
  }

  analyzeTranscript(transcript) {
    const words = transcript.toLowerCase().split(/\s+/);
    const fillerWordCount = {};
    let totalFillerWords = 0;

    // Count filler words
    this.fillerWords.forEach(filler => {
      const count = words.filter(word => word.includes(filler)).length;
      if (count > 0) {
        fillerWordCount[filler] = count;
        totalFillerWords += count;
      }
    });

    // Calculate speech rate (words per minute)
    const speechRate = words.length; // Simplified - would need time tracking

    // Analyze word variety
    const uniqueWords = new Set(words);
    const vocabularyDiversity = (uniqueWords.size / words.length) * 100;

    return {
      transcript,
      fillerWords: fillerWordCount,
      totalFillerWords,
      speechRate,
      vocabularyDiversity: vocabularyDiversity.toFixed(2),
      wordCount: words.length,
    };
  }

  analyzeTone(audioData) {
    // Simplified tone analysis
    // In production, this would use audio analysis libraries
    // to detect pitch, pace, energy, etc.
    
    const averageLevel = audioData.length > 0
      ? audioData.reduce((a, b) => a + b, 0) / audioData.length
      : 0;

    let tone = 'neutral';
    if (averageLevel > 0.7) {
      tone = 'confident';
    } else if (averageLevel < 0.3) {
      tone = 'hesitant';
    }

    return {
      tone,
      averageLevel: averageLevel.toFixed(2),
      confidence: averageLevel > 0.5 ? 'high' : 'low',
    };
  }

  getFeedback(analysis) {
    const feedback = [];
    
    if (analysis.totalFillerWords > 5) {
      feedback.push({
        type: 'warning',
        message: `You used ${analysis.totalFillerWords} filler words. Try to pause instead of using "um" or "uh".`,
      });
    }

    if (analysis.vocabularyDiversity < 30) {
      feedback.push({
        type: 'info',
        message: 'Try using more varied vocabulary to express your ideas.',
      });
    }

    if (analysis.tone === 'hesitant') {
      feedback.push({
        type: 'warning',
        message: 'Your tone sounds hesitant. Try speaking with more confidence and energy.',
      });
    }

    if (feedback.length === 0) {
      feedback.push({
        type: 'success',
        message: 'Great job! Your speech patterns are clear and confident.',
      });
    }

    return feedback;
  }
}

export default new SpeechAnalysisService();

