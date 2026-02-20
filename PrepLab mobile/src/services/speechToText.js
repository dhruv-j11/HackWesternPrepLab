import axios from 'axios';
import * as FileSystem from 'expo-file-system/legacy';

const GOOGLE_SPEECH_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_SPEECH_API_KEY || '';
const ASSEMBLYAI_API_KEY = process.env.EXPO_PUBLIC_ASSEMBLYAI_API_KEY || '';

class SpeechToTextService {
  constructor() {
    this.apiKey = GOOGLE_SPEECH_API_KEY;
    this.assemblyAIKey = ASSEMBLYAI_API_KEY;
  }

  async transcribeAudio(audioUri) {
    // Validate input
    if (!audioUri) {
      throw new Error('Audio URI is required for transcription');
    }

    // PRIMARY: Use AssemblyAI (best features: sentiment, highlights, entities)
    if (!this.assemblyAIKey) {
      const error = new Error('AssemblyAI API key not configured. Add EXPO_PUBLIC_ASSEMBLYAI_API_KEY to .env');
      console.error(error.message);
      throw error;
    }

    try {
      const assemblyAI = require('./assemblyAI').default;
      const result = await assemblyAI.transcribeAudio(audioUri);
      
      // Validate result
      if (!result) {
        throw new Error('AssemblyAI returned null result');
      }
      
      if (result.text && typeof result.text === 'string' && result.text.trim().length > 0) {
        console.log('✅ Transcription successful using AssemblyAI');
        console.log(`📝 Transcript length: ${result.text.length} characters`);
        return result.text;
      } else {
        throw new Error('AssemblyAI returned empty transcript');
      }
    } catch (error) {
      console.error('AssemblyAI transcription failed:', error.message);
      // Re-throw with context for better error handling upstream
      throw new Error(`AssemblyAI failed: ${error.message}`);
    }

    // Try Google Cloud Speech-to-Text
    if (this.apiKey) {
      try {
        const transcript = await this.transcribeWithGoogle(audioUri);
        if (transcript) {
          return transcript;
        }
      } catch (error) {
        console.warn('Google Speech-to-Text failed:', error);
      }
    }

    // Try Web Speech API if available (browser only)
    if (typeof window !== 'undefined' && window.SpeechRecognition) {
      try {
        return await this.transcribeWithWebSpeechAPI();
      } catch (error) {
        console.warn('Web Speech API failed:', error);
      }
    }

    // NO MOCK DATA - Return null if all methods fail
    // This ensures we only analyze real user responses
    console.error('All transcription methods failed - no transcript available');
    return null;
  }

  async transcribeWithGoogle(audioUri) {
    try {
      // Read audio file as base64
      // Try different encoding methods
      let base64Audio;
      try {
        const EncodingType = FileSystem.EncodingType || {};
        base64Audio = await FileSystem.readAsStringAsync(audioUri, {
          encoding: EncodingType.Base64 || FileSystem.EncodingType?.Base64 || 'base64',
        });
      } catch (e) {
        // Fallback: read as base64 string directly
        base64Audio = await FileSystem.readAsStringAsync(audioUri);
        // If it's not already base64, we'd need to convert it
        // For now, use mock if read fails
        throw new Error('Unable to read audio file');
      }

      const response = await axios.post(
        `https://speech.googleapis.com/v1/speech:recognize?key=${this.apiKey}`,
        {
          config: {
            encoding: 'LINEAR16',
            sampleRateHertz: 44100,
            languageCode: 'en-US',
            enableAutomaticPunctuation: true,
          },
          audio: {
            content: base64Audio,
          },
        }
      );

      if (response.data.results && response.data.results.length > 0) {
        return response.data.results
          .map(result => result.alternatives[0].transcript)
          .join(' ');
      }

      return '';
    } catch (error) {
      console.error('Google Speech-to-Text error:', error);
      throw error;
    }
  }

  // NO MOCK DATA - Return null if transcription fails
  // This ensures we only show real analysis
  getMockTranscript() {
    console.warn('Speech-to-text failed - no transcript available');
    return Promise.resolve(null);
  }

  // Alternative: Use Web Speech API if available (browser only)
  async transcribeWithWebSpeechAPI() {
    return new Promise((resolve, reject) => {
      if (typeof window === 'undefined' || !window.SpeechRecognition) {
        reject(new Error('Web Speech API not available'));
        return;
      }

      const recognition = new window.SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = false;

      let transcript = '';

      recognition.onresult = (event) => {
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript + ' ';
        }
      };

      recognition.onerror = (event) => {
        reject(new Error(event.error));
      };

      recognition.onend = () => {
        resolve(transcript.trim());
      };

      recognition.start();
    });
  }
}

export default new SpeechToTextService();

