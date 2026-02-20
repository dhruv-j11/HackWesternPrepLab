// AssemblyAI Speech-to-Text service
// Real-time transcription with speaker diarization and sentiment analysis

import axios from 'axios';
import * as FileSystem from 'expo-file-system/legacy';

const ASSEMBLYAI_API_KEY = process.env.EXPO_PUBLIC_ASSEMBLYAI_API_KEY || '';

class AssemblyAIService {
  constructor() {
    this.apiKey = ASSEMBLYAI_API_KEY;
    this.baseURL = 'https://api.assemblyai.com/v2';
  }

  async transcribeAudio(audioUri) {
    if (!this.apiKey) {
      const error = new Error('AssemblyAI API key not configured. Add EXPO_PUBLIC_ASSEMBLYAI_API_KEY to .env');
      console.error(error.message);
      throw error;
    }

    if (!audioUri) {
      const error = new Error('Audio URI is required for transcription');
      console.error(error.message);
      throw error;
    }

    try {
      // Step 1: Upload audio file with retry logic
      let uploadUrl = null;
      let uploadAttempts = 0;
      const maxUploadAttempts = 3;

      while (!uploadUrl && uploadAttempts < maxUploadAttempts) {
        try {
          uploadUrl = await this.uploadAudio(audioUri);
          if (uploadUrl) break;
        } catch (error) {
          uploadAttempts++;
          if (uploadAttempts >= maxUploadAttempts) {
            throw new Error(`Failed to upload audio after ${maxUploadAttempts} attempts: ${error.message}`);
          }
          // Wait before retry (exponential backoff)
          await new Promise(resolve => setTimeout(resolve, 1000 * uploadAttempts));
        }
      }

      if (!uploadUrl) {
        throw new Error('Failed to upload audio file');
      }

      // Step 2: Start transcription with validation
      const transcriptId = await this.startTranscription(uploadUrl);
      if (!transcriptId) {
        throw new Error('Failed to start transcription - no transcript ID returned');
      }

      // Step 3: Poll for results with progress tracking
      const transcript = await this.pollForResults(transcriptId);
      
      // Validate transcript
      if (!transcript || !transcript.text || transcript.text.trim().length === 0) {
        throw new Error('Transcription completed but returned empty text');
      }

      return transcript;
    } catch (error) {
      console.error('AssemblyAI transcription error:', error);
      // Re-throw with more context
      throw new Error(`AssemblyAI transcription failed: ${error.message}`);
    }
  }

  async uploadAudio(audioUri) {
    try {
      // Validate audio URI
      if (!audioUri || typeof audioUri !== 'string') {
        throw new Error('Invalid audio URI provided');
      }

      // Read audio file with error handling
      let audioData;
      try {
        audioData = await FileSystem.readAsStringAsync(audioUri, {
          encoding: FileSystem.EncodingType?.Base64 || 'base64',
        });
      } catch (readError) {
        throw new Error(`Failed to read audio file: ${readError.message}`);
      }

      if (!audioData || audioData.length === 0) {
        throw new Error('Audio file is empty or could not be read');
      }

      // Convert to buffer for upload
      let audioBuffer;
      try {
        audioBuffer = Buffer.from(audioData, 'base64');
      } catch (bufferError) {
        throw new Error(`Failed to convert audio to buffer: ${bufferError.message}`);
      }

      // Upload with timeout
      const uploadTimeout = 30000; // 30 seconds
      const uploadPromise = axios.post(
        `${this.baseURL}/upload`,
        audioBuffer,
        {
          headers: {
            authorization: this.apiKey,
            'content-type': 'application/octet-stream',
          },
          timeout: uploadTimeout,
        }
      );

      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Upload timeout')), uploadTimeout);
      });

      const response = await Promise.race([uploadPromise, timeoutPromise]);

      if (!response.data || !response.data.upload_url) {
        throw new Error('Upload succeeded but no upload URL returned');
      }

      return response.data.upload_url;
    } catch (error) {
      console.error('Audio upload error:', error);
      throw error; // Re-throw for retry logic
    }
  }

  async startTranscription(uploadUrl) {
    try {
      const response = await axios.post(
        `${this.baseURL}/transcript`,
        {
          audio_url: uploadUrl,
          language_code: 'en_us',
          speaker_labels: true,
          sentiment_analysis: true,
          auto_highlights: true,
          iab_categories: true,
          entity_detection: true,
        },
        {
          headers: {
            authorization: this.apiKey,
            'content-type': 'application/json',
          },
        }
      );

      return response.data.id;
    } catch (error) {
      console.error('Transcription start error:', error);
      return null;
    }
  }

  async pollForResults(transcriptId, maxAttempts = 60) {
    if (!transcriptId) {
      throw new Error('Transcript ID is required for polling');
    }

    let lastStatus = null;
    for (let i = 0; i < maxAttempts; i++) {
      try {
        const response = await axios.get(
          `${this.baseURL}/transcript/${transcriptId}`,
          {
            headers: {
              authorization: this.apiKey,
            },
            timeout: 10000, // 10 second timeout per request
          }
        );

        if (!response.data) {
          throw new Error('Empty response from polling endpoint');
        }

        const status = response.data.status;
        lastStatus = status;
        
        if (status === 'completed') {
          const result = {
            text: response.data.text || '',
            words: response.data.words || [],
            sentiment_analysis_results: response.data.sentiment_analysis_results || [],
            auto_highlights_result: response.data.auto_highlights_result || {},
            entities: response.data.entities || [],
            iab_categories_result: response.data.iab_categories_result || {},
          };

          // Validate result
          if (!result.text || result.text.trim().length === 0) {
            throw new Error('Transcription completed but text is empty');
          }

          return result;
        } else if (status === 'error') {
          const errorMsg = response.data.error || 'Transcription failed';
          throw new Error(`Transcription error: ${errorMsg}`);
        } else if (status === 'queued' || status === 'processing') {
          // Continue polling - status is expected
        } else {
          console.warn(`Unknown transcription status: ${status}`);
        }

        // Wait before polling again (exponential backoff for processing)
        const waitTime = status === 'processing' ? 2000 : 1000;
        await new Promise(resolve => setTimeout(resolve, waitTime));
      } catch (error) {
        // If it's a network error, retry
        if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
          console.warn(`Polling timeout/error (attempt ${i + 1}/${maxAttempts}), retrying...`);
          await new Promise(resolve => setTimeout(resolve, 2000));
          continue;
        }
        
        // If it's a transcription error, throw immediately
        if (error.message && error.message.includes('Transcription error')) {
          throw error;
        }

        console.error('Polling error:', error);
        
        // On last attempt, throw the error
        if (i === maxAttempts - 1) {
          throw new Error(`Polling failed after ${maxAttempts} attempts: ${error.message}`);
        }
      }
    }

    throw new Error(`Transcription timeout after ${maxAttempts} attempts. Last status: ${lastStatus || 'unknown'}`);
  }

  // Extract sentiment from AssemblyAI results
  extractSentiment(transcriptData) {
    if (!transcriptData.sentiment_analysis_results || transcriptData.sentiment_analysis_results.length === 0) {
      return null;
    }

    const sentiments = transcriptData.sentiment_analysis_results;
    const positiveCount = sentiments.filter(s => s.sentiment === 'POSITIVE').length;
    const negativeCount = sentiments.filter(s => s.sentiment === 'NEGATIVE').length;
    const neutralCount = sentiments.filter(s => s.sentiment === 'NEUTRAL').length;

    const total = sentiments.length;
    const positiveRatio = positiveCount / total;
    const negativeRatio = negativeCount / total;

    let overallSentiment = 'neutral';
    if (positiveRatio > 0.6) {
      overallSentiment = 'positive';
    } else if (negativeRatio > 0.4) {
      overallSentiment = 'negative';
    }

    return {
      overall: overallSentiment,
      positive: positiveRatio,
      negative: negativeRatio,
      neutral: neutralCount / total,
      details: sentiments,
    };
  }
}

export default new AssemblyAIService();

