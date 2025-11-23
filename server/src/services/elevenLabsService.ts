import axios from 'axios';

export class ElevenLabsService {
  private apiKey = process.env.ELEVENLABS_API_KEY || 'your_elevenlabs_key';
  private voiceId = process.env.ELEVENLABS_VOICE_ID || 'your_voice_id';
  private apiUrl = 'https://api.elevenlabs.io/v1';

  constructor() {
    if (!process.env.ELEVENLABS_API_KEY || this.apiKey === 'your_elevenlabs_key') {
      console.warn('⚠️  ELEVENLABS_API_KEY not set or using placeholder. Voice features will not work.');
    }
    if (!process.env.ELEVENLABS_VOICE_ID || this.voiceId === 'your_voice_id') {
      console.warn('⚠️  ELEVENLABS_VOICE_ID not set or using placeholder. Voice features will not work.');
    }
  }

  async textToSpeech(text: string, voiceId?: string): Promise<Buffer> {
    try {
      const voice = voiceId || this.voiceId;
      const response = await axios.post(
        `${this.apiUrl}/text-to-speech/${voice}`,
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
    } catch (error: any) {
      console.error('ElevenLabs TTS error:', error.response?.data || error.message);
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
