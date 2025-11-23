/**
 * Optimized Audio Analyzer with Configurable Sensitivity
 * Analyzes audio frequency data and classifies noise types
 */

export class OptimizedAudioAnalyzer {
  constructor(sampleRate = 44100, fftSize = 4096, sensitivity = 1.5) {
    this.sampleRate = sampleRate
    this.fftSize = fftSize // Increased to 4096 for higher frequency resolution
    this.sensitivity = sensitivity // 0.5-2.0, default 1.5 (more sensitive)
    this.buffer = []
    this.smoothingTimeConstant = 0.3 // Reduced from default 0.8 for more sensitivity
  }

  setSensitivity(value) {
    const oldSensitivity = this.sensitivity
    this.sensitivity = Math.max(0.5, Math.min(2.0, value))
    console.log('Thresholds recalculated - Sensitivity:', oldSensitivity, '→', this.sensitivity)
  }

  analyze(frequencyData) {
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

    // Classification thresholds (MUCH LOWER for increased sensitivity - 20-30% of original)
    const quietThreshold = 0.015 * sensitivityMultiplier // Was 0.05
    const fanThreshold = 0.045 * sensitivityMultiplier // Was 0.15
    const trafficThreshold = 0.075 * sensitivityMultiplier // Was 0.25
    const musicThreshold = 0.09 * sensitivityMultiplier // Was 0.30
    const speechThreshold = 0.105 * sensitivityMultiplier // Was 0.35
    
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
    const recommendations = []

    if (totalEnergy < quietThreshold * 1000) {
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
    } else if (highEnergyRatio > 0.4 && totalEnergy > trafficThreshold * 1000) {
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

  getBandEnergy(frequencyData, start, end) {
    let energy = 0
    for (let i = start; i < end && i < frequencyData.length; i++) {
      energy += frequencyData[i] * frequencyData[i]
    }
    return energy
  }

  getEnergyLevel(totalEnergy) {
    // Convert to user-friendly level
    if (totalEnergy < 1000) return 'Quiet'
    if (totalEnergy < 5000) return 'Noticeable'
    if (totalEnergy < 15000) return 'Distracting'
    return 'Very Loud'
  }

  reset() {
    this.buffer = []
  }
}
