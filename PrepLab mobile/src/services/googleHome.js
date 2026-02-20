import axios from 'axios';

const GOOGLE_HOME_IP = process.env.EXPO_PUBLIC_GOOGLE_HOME_IP || '';
const CAST_API_URL = `http://${GOOGLE_HOME_IP}:8008`;

class GoogleHomeService {
  constructor() {
    this.deviceIp = GOOGLE_HOME_IP;
  }

  async playAudio(audioData, audioUrl) {
    try {
      // For Google Home integration, we'll use the Cast API
      // This requires the device to be on the same network
      if (!this.deviceIp) {
        console.warn('Google Home IP not configured');
        return false;
      }

      // Option 1: Cast audio URL directly
      if (audioUrl) {
        const response = await axios.post(
          `${CAST_API_URL}/cast`,
          {
            media: {
              contentId: audioUrl,
              streamType: 'BUFFERED',
              contentType: 'audio/mpeg',
            },
          }
        );
        return response.data;
      }

      // Option 2: Upload and cast audio data
      // This would require additional setup with a local server
      return false;
    } catch (error) {
      console.error('Google Home Cast Error:', error);
      return false;
    }
  }

  async getDeviceStatus() {
    try {
      if (!this.deviceIp) return null;
      
      const response = await axios.get(`${CAST_API_URL}/setup/eureka_info`);
      return response.data;
    } catch (error) {
      console.error('Error getting device status:', error);
      return null;
    }
  }
}

export default new GoogleHomeService();

