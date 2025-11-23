/**
 * Optimized Audio Analyzer with Configurable Sensitivity
 * Analyzes audio frequency data and classifies noise types
 */

export class OptimizedAudioAnalyzer {
  sampleRate: number
  fftSize: number
  sensitivity: number
  buffer: any[] = []
  smoothingTimeConstant = 0.3 // Reduced from default 0.8 for more sensitivity

  constructor(sampleRate = 44100, fftSize = 4096, sensitivity = 0.8) {
    this.sampleRate = sampleRate
    this.fftSize = fftSize // Increased to 4096 for higher frequency resolution
    this.sensitivity = sensitivity // 0.5-2.0, default 0.8 (less sensitive, more accurate)
  }

  setSensitivity(value: number) {
    const oldSensitivity = this.sensitivity
    this.sensitivity = Math.max(0.5, Math.min(2.0, value))
    console.log('Thresholds recalculated - Sensitivity:', oldSensitivity, '→', this.sensitivity)
  }

  analyze(frequencyData: Uint8Array) {
    if (!frequencyData || frequencyData.length === 0) return null

    // Calculate band energies
    const lowFreqEnergy = this.getBandEnergy(frequencyData, 0, Math.floor(frequencyData.length * 0.07)) // ~20-300Hz
    const midFreqEnergy = this.getBandEnergy(frequencyData, Math.floor(frequencyData.length * 0.07), Math.floor(frequencyData.length * 0.34)) // ~300-1500Hz
    const highFreqEnergy = this.getBandEnergy(frequencyData, Math.floor(frequencyData.length * 0.34), frequencyData.length) // >1500Hz
    const totalEnergy = lowFreqEnergy + midFreqEnergy + highFreqEnergy

    if (totalEnergy === 0) {
      return { label: 'quiet', confidence: 1.0, recommendations: [] }
    }

    // Calculate ratios
    const lowEnergyRatio = lowFreqEnergy / totalEnergy
    const midEnergyRatio = midFreqEnergy / totalEnergy
    const highEnergyRatio = highFreqEnergy / totalEnergy

    // Apply sensitivity multiplier (higher sensitivity = lower thresholds)
    const sensitivityMultiplier = 1 / this.sensitivity

    // Classification thresholds (adjusted for better accuracy - less sensitive)
    // Higher thresholds = less sensitive = more accurate
    const quietThreshold = 0.05 * sensitivityMultiplier // Increased from 0.015
    const fanThreshold = 0.12 * sensitivityMultiplier // Increased from 0.045
    const trafficThreshold = 0.20 * sensitivityMultiplier // Increased from 0.075
    const musicThreshold = 0.25 * sensitivityMultiplier // Increased from 0.09
    const speechThreshold = 0.30 * sensitivityMultiplier // Increased from 0.105
    
    // Log threshold values for debugging
    if (Math.random() < 0.01) { // Log occasionally to avoid spam
      console.log('New thresholds:', {
        sensitivity: this.sensitivity,
        multiplier: sensitivityMultiplier,
        quiet: quietThreshold,
        fan: fanThreshold,
        traffic: trafficThreshold,
        totalEnergy: totalEnergy
      })
    }

    // Classify based on energy distribution
    let label = 'quiet'
    let confidence = 0.5
    const recommendations: string[] = []

    // Use normalized energy for classification (scale by 1000 for threshold comparison)
    const normalizedEnergy = totalEnergy / 1000
    
    if (normalizedEnergy < quietThreshold) {
      label = 'quiet'
      confidence = 0.9
    } else if (lowEnergyRatio > 0.4 && midEnergyRatio < 0.3) {
      // Dominant low frequencies = fan or traffic
      if (highEnergyRatio > 0.2) {
        label = 'traffic'
        confidence = 0.7
        recommendations.push('Traffic noise detected - consider moving to a quieter location')
      } else {
        label = 'fan'
        confidence = 0.8
        recommendations.push('Fan noise detected - consider turning off or moving away')
      }
    } else if (midEnergyRatio > 0.4 && highEnergyRatio > 0.2) {
      // Broad spectrum with harmonics = music
      label = 'music'
      confidence = 0.75
      recommendations.push('Background music detected - may be distracting')
    } else if (midEnergyRatio > 0.5 && lowEnergyRatio < 0.2) {
      // Dominant mid frequencies = speech
      label = 'speech'
      confidence = 0.85
      recommendations.push('Background conversation detected - find a quieter space')
    } else if (highEnergyRatio > 0.4 && normalizedEnergy > trafficThreshold) {
      // High frequency spikes = echo or reverb
      label = 'echo'
      confidence = 0.7
      recommendations.push('Echo detected - consider adding soft furnishings or moving to a smaller room')
    } else {
      // Moderate noise
      label = 'moderate'
      confidence = 0.6
      recommendations.push('Some background noise detected - acceptable but not ideal')
    }

    return {
      label,
      confidence,
      recommendations,
      energyLevel: this.getEnergyLevel(totalEnergy)
    }
  }

  getBandEnergy(frequencyData: Uint8Array, start: number, end: number) {
    let energy = 0
    for (let i = start; i < end && i < frequencyData.length; i++) {
      energy += frequencyData[i] * frequencyData[i]
    }
    return energy
  }

    getEnergyLevel(totalEnergy: number) {
      // Convert to user-friendly level (adjusted thresholds for accuracy)
      // Scale thresholds based on sensitivity
      const scaleFactor = 1 / this.sensitivity
      const quietThreshold = 1000 * scaleFactor
      const noticeableThreshold = 5000 * scaleFactor
      const distractingThreshold = 15000 * scaleFactor
      
      if (totalEnergy < quietThreshold) return 'Quiet'
      if (totalEnergy < noticeableThreshold) return 'Noticeable'
      if (totalEnergy < distractingThreshold) return 'Distracting'
      return 'Very Loud'
    }

  reset() {
    this.buffer = []
  }
}

