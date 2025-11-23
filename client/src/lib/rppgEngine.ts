// Simplified rPPG (remote photoplethysmography) engine
// Extracts heart rate proxy from video using green channel analysis

export default class RPPGEngine {
  buffer: Array<{ value: number; timestamp: number }> = []
  bufferSize = 900 // ~30 seconds at 30fps
  sampleRate = 30 // fps
  roi: { x: number; y: number; width: number; height: number } | null = null // Region of interest (forehead/cheek)

  // Set ROI from face landmarks
  setROI(landmarks: any[]) {
    if (!landmarks || landmarks.length < 468) return

    // Use forehead region (landmarks around forehead)
    // Simplified: use average of forehead points
    const foreheadPoints = [
      landmarks[10], // Forehead center
      landmarks[151], // Left forehead
      landmarks[337], // Right forehead
    ]

    const avgX = foreheadPoints.reduce((sum, p) => sum + p.x, 0) / foreheadPoints.length
    const avgY = foreheadPoints.reduce((sum, p) => sum + p.y, 0) / foreheadPoints.length

    this.roi = {
      x: Math.max(0, avgX - 0.05),
      y: Math.max(0, avgY - 0.05),
      width: 0.1,
      height: 0.1
    }
  }

  // Extract green channel mean from ROI
  extractGreenChannel(imageData: ImageData, width: number, height: number) {
    if (!this.roi) return null

    const roiX = Math.floor(this.roi.x * width)
    const roiY = Math.floor(this.roi.y * height)
    const roiWidth = Math.floor(this.roi.width * width)
    const roiHeight = Math.floor(this.roi.height * height)

    let greenSum = 0
    let pixelCount = 0

    for (let y = roiY; y < roiY + roiHeight && y < height; y++) {
      for (let x = roiX; x < roiX + roiWidth && x < width; x++) {
        const idx = (y * width + x) * 4
        const green = imageData.data[idx + 1] // Green channel
        greenSum += green
        pixelCount++
      }
    }

    return pixelCount > 0 ? greenSum / pixelCount : null
  }

  // Process frame
  processFrame(imageData: ImageData, width: number, height: number, timestamp: number) {
    const greenValue = this.extractGreenChannel(imageData, width, height)
    
    if (greenValue === null) return null

    // Add to buffer
    this.buffer.push({ value: greenValue, timestamp })

    // Keep buffer size manageable
    if (this.buffer.length > this.bufferSize) {
      this.buffer.shift()
    }

    // Need at least 8 seconds of data for analysis
    if (this.buffer.length < this.sampleRate * 8) {
      return { signalQuality: 'collecting', bpm: null }
    }

    return this.analyzeSignal()
  }

  // Analyze signal for heart rate
  analyzeSignal() {
    if (this.buffer.length < this.sampleRate * 8) {
      return { signalQuality: 'poor', bpm: null }
    }

    // Detrend: remove DC component and linear trend
    const values = this.buffer.map(d => d.value)
    const mean = values.reduce((a, b) => a + b, 0) / values.length
    const detrended = values.map(v => v - mean)

    // Simple frequency analysis using autocorrelation
    const bpm = this.estimateBPM(detrended)

    // Calculate signal quality
    const variance = detrended.reduce((sum, v) => sum + v * v, 0) / detrended.length
    const signalQuality = variance > 10 ? 'good' : variance > 5 ? 'fair' : 'poor'

    return {
      bpm: bpm ? Math.round(bpm) : null,
      signalQuality,
      variance
    }
  }

  // Estimate BPM using autocorrelation (simplified)
  estimateBPM(signal: number[]) {
    const minBPM = 50
    const maxBPM = 120
    const minPeriod = Math.floor((60 / maxBPM) * this.sampleRate)
    const maxPeriod = Math.floor((60 / minBPM) * this.sampleRate)

    let maxCorrelation = 0
    let bestPeriod: number | null = null

    for (let period = minPeriod; period <= maxPeriod && period < signal.length / 2; period++) {
      let correlation = 0
      for (let i = 0; i < signal.length - period; i++) {
        correlation += signal[i] * signal[i + period]
      }
      correlation /= (signal.length - period)

      if (correlation > maxCorrelation) {
        maxCorrelation = correlation
        bestPeriod = period
      }
    }

    if (bestPeriod && maxCorrelation > 0.3) {
      return (60 * this.sampleRate) / bestPeriod
    }

    return null
  }

  reset() {
    this.buffer = []
    this.roi = null
  }
}

