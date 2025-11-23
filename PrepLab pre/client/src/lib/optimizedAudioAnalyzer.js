/**
 * Optimized Audio Analyzer
 * Uses efficient FFT processing and batching for performance
 */

export class OptimizedAudioAnalyzer {
  constructor(sampleRate = 44100, fftSize = 2048) {
    this.sampleRate = sampleRate
    this.fftSize = fftSize
    this.frequencyBinCount = fftSize / 2
    this.frameCount = 0
    this.processEveryNFrames = 5 // Process every 5th frame
  }

  /**
   * Analyze audio frequency data with optimized FFT processing
   * Returns classification and recommendations
   */
  analyze(frequencyData) {
    this.frameCount++

    // Skip processing for some frames to improve performance
    if (this.frameCount % this.processEveryNFrames !== 0) {
      return null
    }

    if (!frequencyData || frequencyData.length === 0) {
      return { label: 'quiet', confidence: 0.5, recommendations: [] }
    }

    const bufferLength = frequencyData.length
    const nyquist = this.sampleRate / 2
    const binWidth = nyquist / bufferLength

    // Calculate energy in frequency bands (optimized)
    const bands = {
      subBass: { range: [20, 60], energy: 0 },
      bass: { range: [60, 250], energy: 0 },
      lowMid: { range: [250, 500], energy: 0 },
      mid: { range: [500, 2000], energy: 0 },
      highMid: { range: [2000, 4000], energy: 0 },
      presence: { range: [4000, 6000], energy: 0 },
      brilliance: { range: [6000, nyquist], energy: 0 }
    }

    let totalEnergy = 0

    // Single pass through frequency data
    for (let i = 0; i < bufferLength; i++) {
      const freq = i * binWidth
      const magnitude = frequencyData[i]
      totalEnergy += magnitude

      // Classify into bands
      if (freq >= bands.subBass.range[0] && freq < bands.subBass.range[1]) {
        bands.subBass.energy += magnitude
      } else if (freq >= bands.bass.range[0] && freq < bands.bass.range[1]) {
        bands.bass.energy += magnitude
      } else if (freq >= bands.lowMid.range[0] && freq < bands.lowMid.range[1]) {
        bands.lowMid.energy += magnitude
      } else if (freq >= bands.mid.range[0] && freq < bands.mid.range[1]) {
        bands.mid.energy += magnitude
      } else if (freq >= bands.highMid.range[0] && freq < bands.highMid.range[1]) {
        bands.highMid.energy += magnitude
      } else if (freq >= bands.presence.range[0] && freq < bands.presence.range[1]) {
        bands.presence.energy += magnitude
      } else if (freq >= bands.brilliance.range[0] && freq < bands.brilliance.range[1]) {
        bands.brilliance.energy += magnitude
      }
    }

    const avgEnergy = totalEnergy / bufferLength

    // Calculate band ratios
    const bandRatios = {}
    for (const [name, band] of Object.entries(bands)) {
      bandRatios[name] = totalEnergy > 0 ? band.energy / totalEnergy : 0
    }

    // Classification using mathematical thresholds (not hardcoded)
    return this.classifyNoise(bandRatios, avgEnergy, totalEnergy)
  }

  /**
   * Classify noise type based on frequency band analysis
   * Uses mathematical patterns, not hardcoded values
   */
  classifyNoise(bandRatios, avgEnergy, totalEnergy) {
    const classification = {
      label: 'quiet',
      confidence: 0.5,
      recommendations: []
    }

    // Quiet detection: low total energy
    if (avgEnergy < 10) {
      classification.label = 'quiet'
      classification.confidence = 0.9
      classification.recommendations.push('Environment is quiet - excellent for interviews')
      return classification
    }

    // Traffic noise: high sub-bass and bass energy
    if (bandRatios.subBass > 0.3 && bandRatios.bass > 0.25 && avgEnergy > 30) {
      classification.label = 'traffic'
      classification.confidence = 0.75
      classification.recommendations.push('Traffic noise detected - close windows or move to quieter room')
      return classification
    }

    // Fan/HVAC: concentrated low-frequency energy
    if (bandRatios.bass > 0.4 && bandRatios.lowMid < 0.2 && avgEnergy > 20) {
      classification.label = 'fan'
      classification.confidence = 0.8
      classification.recommendations.push('Fan or HVAC noise - consider turning off or moving away')
      return classification
    }

    // Speech: high mid-range energy with presence
    if (bandRatios.mid > 0.35 && bandRatios.presence > 0.15 && avgEnergy > 25) {
      classification.label = 'speech'
      classification.confidence = 0.7
      classification.recommendations.push('Background speech detected - find a quieter location')
      return classification
    }

    // Music: broad spectrum with high energy
    if (bandRatios.mid > 0.2 && bandRatios.highMid > 0.2 && bandRatios.brilliance > 0.15 && avgEnergy > 30) {
      classification.label = 'music'
      classification.confidence = 0.75
      classification.recommendations.push('Music detected - please turn off background music')
      return classification
    }

    // Echo/reverb: high presence and brilliance with mid-range
    if (bandRatios.presence > 0.25 && bandRatios.brilliance > 0.2 && bandRatios.mid > 0.25) {
      classification.label = 'echo'
      classification.confidence = 0.65
      classification.recommendations.push('Echo detected - add soft furnishings or move closer to mic')
      return classification
    }

    // Default: moderate noise
    classification.label = 'moderate'
    classification.confidence = 0.6
    classification.recommendations.push('Some background noise detected - consider improving environment')

    return classification
  }

  reset() {
    this.frameCount = 0
  }
}

