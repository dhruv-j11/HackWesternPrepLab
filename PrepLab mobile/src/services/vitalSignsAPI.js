// Service for real-time vital signs detection using web APIs
// Uses MediaPipe Face Mesh for web, or device sensors when available

class VitalSignsAPIService {
  constructor() {
    this.faceMesh = null;
    this.videoElement = null;
    this.isInitialized = false;
    this.pulseData = [];
    this.breathingData = [];
  }

  async initialize(platform = 'web') {
    if (this.isInitialized) return true;

    try {
      if (platform === 'web') {
        // For web, we can use MediaPipe or WebRTC-based solutions
        // MediaPipe Face Mesh can detect facial landmarks for pulse detection
        return await this.initializeWeb();
      } else {
        // For native, use device sensors or camera-based detection
        return await this.initializeNative();
      }
    } catch (error) {
      console.error('Vital signs API initialization error:', error);
      return false;
    }
  }

  async initializeWeb() {
    // Check if MediaPipe is available
    if (typeof window !== 'undefined' && window.FaceMesh) {
      try {
        this.faceMesh = new window.FaceMesh({
          locateFile: (file) => {
            return `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`;
          }
        });
        
        this.faceMesh.setOptions({
          maxNumFaces: 1,
          refineLandmarks: true,
          minDetectionConfidence: 0.5,
          minTrackingConfidence: 0.5
        });

        this.isInitialized = true;
        return true;
      } catch (error) {
        console.warn('MediaPipe not available, using fallback');
      }
    }
    
    // Fallback: Use WebRTC for video access and analyze frames
    return false;
  }

  async initializeNative() {
    // For native apps, use device sensors or camera-based detection
    // This would integrate with HealthKit (iOS) or Health Connect (Android)
    // or use camera-based rPPG algorithms
    return false;
  }

  async detectPulseFromVideo(videoElement) {
    if (!this.isInitialized && !await this.initialize('web')) {
      return null;
    }

    try {
      // Use MediaPipe Face Mesh to detect facial landmarks
      // Extract green channel values from forehead region for pulse detection
      if (this.faceMesh && videoElement) {
        const results = await this.faceMesh.send({ image: videoElement });
        
        if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
          const landmarks = results.multiFaceLandmarks[0];
          // Use forehead landmarks (around indices 10, 151, 337) for pulse detection
          const pulseRate = this.calculatePulseFromLandmarks(landmarks);
          return pulseRate;
        }
      }
    } catch (error) {
      console.error('Pulse detection error:', error);
    }

    return null;
  }

  calculatePulseFromLandmarks(landmarks) {
    // Simplified pulse calculation from facial landmarks
    // Real implementation would use rPPG on forehead region
    // This is a placeholder - in production, use proper rPPG algorithm
    
    if (!landmarks || landmarks.length < 10) return null;

    // Track landmark positions over time for pulse detection
    // This requires multiple frames to detect periodic changes
    const timestamp = Date.now();
    
    // Store landmark data for analysis
    this.pulseData.push({
      timestamp,
      landmarks: landmarks.slice(0, 10), // Use first 10 landmarks
    });

    // Need at least 2 seconds of data (60 frames at 30fps)
    if (this.pulseData.length < 60) {
      return null;
    }

    // Analyze periodic changes in landmark positions
    // This is simplified - real rPPG would analyze color changes
    const intervals = this.detectPeriodicChanges(this.pulseData);
    
    if (intervals.length > 0) {
      const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
      const pulseRate = Math.round(60 / avgInterval);
      
      // Validate range
      if (pulseRate >= 50 && pulseRate <= 120) {
        return pulseRate;
      }
    }

    return null;
  }

  detectPeriodicChanges(data) {
    // Detect periodic changes in landmark positions
    // This is a simplified FFT-like analysis
    const intervals = [];
    
    for (let i = 1; i < data.length - 1; i++) {
      const prev = data[i - 1];
      const curr = data[i];
      const next = data[i + 1];
      
      // Calculate change magnitude
      const change = this.calculateChangeMagnitude(prev.landmarks, curr.landmarks);
      const nextChange = this.calculateChangeMagnitude(curr.landmarks, next.landmarks);
      
      // Detect peaks (local maxima)
      if (change < nextChange && change > 0.01) {
        const timeDiff = (curr.timestamp - prev.timestamp) / 1000; // seconds
        if (timeDiff > 0.3 && timeDiff < 2.0) { // Valid interval
          intervals.push(timeDiff);
        }
      }
    }
    
    return intervals;
  }

  calculateChangeMagnitude(landmarks1, landmarks2) {
    if (!landmarks1 || !landmarks2 || landmarks1.length !== landmarks2.length) {
      return 0;
    }

    let totalChange = 0;
    for (let i = 0; i < Math.min(landmarks1.length, landmarks2.length); i++) {
      const dx = landmarks1[i].x - landmarks2[i].x;
      const dy = landmarks1[i].y - landmarks2[i].y;
      totalChange += Math.sqrt(dx * dx + dy * dy);
    }
    
    return totalChange / landmarks1.length;
  }

  async detectBreathingFromVideo(videoElement) {
    if (!this.isInitialized && !await this.initialize('web')) {
      return null;
    }

    try {
      if (this.faceMesh && videoElement) {
        const results = await this.faceMesh.send({ image: videoElement });
        
        if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
          const landmarks = results.multiFaceLandmarks[0];
          // Use chest/shoulder landmarks for breathing detection
          const breathingRate = this.calculateBreathingFromLandmarks(landmarks);
          return breathingRate;
        }
      }
    } catch (error) {
      console.error('Breathing detection error:', error);
    }

    return null;
  }

  calculateBreathingFromLandmarks(landmarks) {
    // Detect breathing from vertical movement patterns
    // Uses landmarks around chest/shoulder area
    
    if (!landmarks || landmarks.length < 10) return null;

    const timestamp = Date.now();
    
    this.breathingData.push({
      timestamp,
      verticalPosition: this.getAverageVerticalPosition(landmarks),
    });

    // Need at least 30 seconds of data for breathing detection
    if (this.breathingData.length < 90) {
      return null;
    }

    // Detect breathing cycles (inhalation/exhalation)
    const cycles = this.detectBreathingCycles(this.breathingData);
    
    if (cycles.length > 0) {
      const avgCycleTime = cycles.reduce((a, b) => a + b, 0) / cycles.length;
      const breathingRate = Math.round(60 / avgCycleTime);
      
      // Validate range (12-25 breaths per minute)
      if (breathingRate >= 12 && breathingRate <= 25) {
        return breathingRate;
      }
    }

    return null;
  }

  getAverageVerticalPosition(landmarks) {
    if (!landmarks || landmarks.length === 0) return 0;
    const sum = landmarks.reduce((acc, landmark) => acc + landmark.y, 0);
    return sum / landmarks.length;
  }

  detectBreathingCycles(data) {
    const cycles = [];
    let lastPeak = null;
    
    for (let i = 1; i < data.length - 1; i++) {
      const prev = data[i - 1];
      const curr = data[i];
      const next = data[i + 1];
      
      // Detect peaks (exhalation) and valleys (inhalation)
      if (curr.verticalPosition > prev.verticalPosition && 
          curr.verticalPosition > next.verticalPosition) {
        // Peak detected
        if (lastPeak !== null) {
          const cycleTime = (curr.timestamp - lastPeak) / 1000; // seconds
          if (cycleTime > 2 && cycleTime < 5) { // Valid breathing cycle
            cycles.push(cycleTime);
          }
        }
        lastPeak = curr.timestamp;
      }
    }
    
    return cycles;
  }

  reset() {
    this.pulseData = [];
    this.breathingData = [];
  }
}

export default new VitalSignsAPIService();

