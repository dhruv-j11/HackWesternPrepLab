// Try to import face detector, but make it optional for Expo Go compatibility
let FaceDetector = null;
try {
  FaceDetector = require('expo-face-detector');
} catch (error) {
  console.warn('expo-face-detector not available, using fallback mode');
}

// Import rppg service
let rppgService;
try {
  rppgService = require('./rppg').default;
} catch (error) {
  console.warn('rPPG service not available');
}

// Import vital signs API service
let vitalSignsAPI;
try {
  vitalSignsAPI = require('./vitalSignsAPI').default;
} catch (error) {
  console.warn('Vital signs API service not available');
}

class FacialRecognitionService {
  constructor() {
    this.faceData = [];
    this.pulseHistory = [];
    this.breathingHistory = [];
    this.hasFaceDetector = FaceDetector !== null;
    this.previousFaceBounds = null;
    this.frameCount = 0;
  }

  async detectFaces(imageUri) {
    // If face detector is not available (e.g., in Expo Go), return empty array
    if (!this.hasFaceDetector) {
      console.warn('Face detector not available - no face data');
      return []; // NO FAKE DATA
    }

    try {
      const options = {
        mode: FaceDetector.FaceDetectorMode.fast,
        detectLandmarks: FaceDetector.FaceDetectorLandmarks.all,
        runClassifications: FaceDetector.FaceDetectorClassifications.all,
        minDetectionInterval: 100,
        tracking: true,
      };

      const result = await FaceDetector.detectFacesAsync(imageUri, options);
      return result.faces;
    } catch (error) {
      console.error('Face detection error:', error);
      // NO FAKE DATA - Return empty array if detection fails
      console.warn('Face detection failed - no face data available');
      return [];
    }
  }

  async calculatePulseRate(faceData, frameData = null, videoElement = null) {
    // ONLY return data if we have real face detection
    if (!faceData || faceData.length === 0) {
      return null; // No face = no data
    }
    
    // Don't return fake data - only return if we have enough real readings
    if (this.pulseHistory.length < 5) {
      return null; // Need at least 5 readings before showing anything
    }

    const face = faceData[0];
    const faceBounds = face.bounds;

    // Try vital signs API first (for web or native with proper setup)
    if (vitalSignsAPI && videoElement) {
      try {
        const apiPulseRate = await vitalSignsAPI.detectPulseFromVideo(videoElement);
        if (apiPulseRate && apiPulseRate >= 50 && apiPulseRate <= 120) {
          this.pulseHistory.push(apiPulseRate);
          if (this.pulseHistory.length > 30) {
            this.pulseHistory.shift();
          }
          return apiPulseRate;
        }
      } catch (error) {
        console.warn('Vital signs API pulse detection failed, using fallback:', error);
      }
    }

    // Use rPPG for real pulse detection if frame data is available
    if (rppgService && frameData && faceBounds) {
      const pulseRate = await rppgService.processFrame(frameData, faceBounds);
      if (pulseRate && pulseRate > 50 && pulseRate < 120) {
        this.pulseHistory.push(pulseRate);
        if (this.pulseHistory.length > 30) {
          this.pulseHistory.shift();
        }
        return pulseRate;
      }
    }

    // NO FAKE DATA - Only return if we have real rPPG or vital signs API data
    // Don't estimate or simulate - only return actual detected values
    
    // Return average if we have enough real readings
    if (this.pulseHistory.length >= 5) {
      const sum = this.pulseHistory.slice(-5).reduce((a, b) => a + b, 0);
      return Math.round(sum / 5);
    }
    
    // Not enough data yet - return null
    return null;
  }

  async calculateBreathingRate(faceData, videoElement = null) {
    // ONLY return data if we have real face detection
    if (!faceData || faceData.length === 0) {
      return null; // No face = no data
    }

    const face = faceData[0];
    const currentBounds = face.bounds;
    if (!currentBounds) return null;
    
    // Don't return fake data - only return if we have enough real readings
    if (this.breathingHistory.length < 5) {
      return null; // Need at least 5 readings before showing anything
    }

    // Try vital signs API first (for web or native with proper setup)
    if (vitalSignsAPI && videoElement) {
      try {
        const apiBreathingRate = await vitalSignsAPI.detectBreathingFromVideo(videoElement);
        if (apiBreathingRate && apiBreathingRate >= 12 && apiBreathingRate <= 25) {
          this.breathingHistory.push(apiBreathingRate);
          if (this.breathingHistory.length > 30) {
            this.breathingHistory.shift();
          }
          this.previousFaceBounds = currentBounds;
          return apiBreathingRate;
        }
      } catch (error) {
        console.warn('Vital signs API breathing detection failed, using fallback:', error);
      }
    }

    // Use rPPG service for breathing detection
    if (rppgService && this.previousFaceBounds && currentBounds) {
      const breathingRate = rppgService.calculateBreathingRate(currentBounds, this.previousFaceBounds);
      if (breathingRate && breathingRate >= 12 && breathingRate <= 25) {
        this.breathingHistory.push(breathingRate);
        if (this.breathingHistory.length > 30) {
          this.breathingHistory.shift();
        }
        this.previousFaceBounds = currentBounds;
        return breathingRate;
      }
    }

    // NO FAKE DATA - Only return if we have real rPPG or vital signs API data
    // Don't estimate or simulate - only return actual detected values
    
    this.previousFaceBounds = currentBounds;
    
    // Return average if we have enough real readings
    if (this.breathingHistory.length >= 5) {
      const sum = this.breathingHistory.slice(-5).reduce((a, b) => a + b, 0);
      return Math.round(sum / 5);
    }

    // Not enough data yet - return null
    return null;
  }

  analyzeStressLevel(pulseRate, breathingRate) {
    if (!pulseRate || !breathingRate) return null;

    let stressLevel = 'normal';
    
    if (pulseRate > 90 || breathingRate > 20) {
      stressLevel = 'high';
    } else if (pulseRate > 80 || breathingRate > 18) {
      stressLevel = 'moderate';
    } else if (pulseRate < 60 || breathingRate < 12) {
      stressLevel = 'low';
    }

    return {
      level: stressLevel,
      pulseRate,
      breathingRate,
      recommendation: this.getStressRecommendation(stressLevel),
    };
  }

  getStressRecommendation(stressLevel) {
    const recommendations = {
      high: 'Take deep breaths and try to relax. Your heart rate is elevated.',
      moderate: 'You seem slightly nervous. Focus on your breathing.',
      low: 'You appear calm and relaxed. Great job!',
      normal: 'Your vital signs are within normal range.',
    };
    return recommendations[stressLevel] || recommendations.normal;
  }

  getAveragePulse() {
    if (this.pulseHistory.length === 0) return null;
    const sum = this.pulseHistory.reduce((a, b) => a + b, 0);
    return Math.round(sum / this.pulseHistory.length);
  }

  getAverageBreathing() {
    if (this.breathingHistory.length === 0) return null;
    const sum = this.breathingHistory.reduce((a, b) => a + b, 0);
    return Math.round(sum / this.breathingHistory.length);
  }
}

export default new FacialRecognitionService();

