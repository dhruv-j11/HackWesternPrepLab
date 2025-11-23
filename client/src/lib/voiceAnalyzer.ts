/**
 * Voice & Pitch Analysis
 * Analyzes pitch contour, variability, pace, and volume
 */

export class VoiceAnalyzer {
  pitchSamples: number[] = []
  volumeSamples: number[] = []
  speechStartTime: number | null = null
  wordCount = 0

  /**
   * Analyze audio buffer for pitch and volume
   */
  analyzeAudioBuffer(audioBuffer: Float32Array, sampleRate: number) {
    // Extract pitch using autocorrelation
    const pitch = this.extractPitch(audioBuffer, sampleRate)
    
    // Extract volume (RMS)
    const volume = this.extractVolume(audioBuffer)
    
    if (pitch > 0) {
      this.pitchSamples.push(pitch)
    }
    this.volumeSamples.push(volume)
    
    return { pitch, volume }
  }

  /**
   * Extract pitch using autocorrelation
   */
  extractPitch(buffer: Float32Array, sampleRate: number) {
    const minPitch = 80  // Hz (lowest human voice)
    const maxPitch = 400 // Hz (highest human voice)
    const minPeriod = Math.floor(sampleRate / maxPitch)
    const maxPeriod = Math.floor(sampleRate / minPitch)
    
    let maxCorrelation = 0
    let bestPeriod = 0
    
    // Autocorrelation
    for (let period = minPeriod; period <= maxPeriod && period < buffer.length / 2; period++) {
      let correlation = 0
      for (let i = 0; i < buffer.length - period; i++) {
        correlation += buffer[i] * buffer[i + period]
      }
      correlation /= (buffer.length - period)
      
      if (correlation > maxCorrelation) {
        maxCorrelation = correlation
        bestPeriod = period
      }
    }
    
    if (bestPeriod > 0 && maxCorrelation > 0.3) {
      return sampleRate / bestPeriod
    }
    
    return 0
  }

  /**
   * Extract volume (RMS)
   */
  extractVolume(buffer: Float32Array) {
    let sumSquares = 0
    for (let i = 0; i < buffer.length; i++) {
      sumSquares += buffer[i] * buffer[i]
    }
    return Math.sqrt(sumSquares / buffer.length)
  }

  /**
   * Get voice profile summary
   */
  getVoiceProfile(transcript: string, duration: number) {
    if (this.pitchSamples.length === 0) {
      return {
        averagePitch: null,
        pitchVariability: null,
        speakingPace: null,
        volumeTrend: null,
        summary: 'No voice data available'
      }
    }

    // Calculate average pitch
    const avgPitch = this.pitchSamples.reduce((a, b) => a + b, 0) / this.pitchSamples.length
    
    // Calculate pitch variability (user-friendly)
    const pitchStdDev = this.calculateStdDev(this.pitchSamples)
    const variability = this.describeVariability(pitchStdDev, avgPitch)
    
    // Calculate speaking pace
    const words = transcript.split(/\s+/).filter(w => w.length > 0)
    const pace = duration > 0 ? (words.length / duration) * 60 : 0
    const paceDescription = this.describePace(pace)
    
    // Calculate volume trend
    const volumeTrend = this.calculateVolumeTrend()
    
    // Generate summary
    const summary = this.generateSummary(avgPitch, variability, paceDescription, volumeTrend)
    
    return {
      averagePitch: Math.round(avgPitch),
      pitchVariability: variability,
      speakingPace: paceDescription,
      volumeTrend: volumeTrend,
      wordsPerMinute: Math.round(pace),
      summary: summary
    }
  }

  calculateStdDev(values: number[]) {
    const mean = values.reduce((a, b) => a + b, 0) / values.length
    const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length
    return Math.sqrt(variance)
  }

  describeVariability(stdDev: number, mean: number) {
    const coefficient = (stdDev / mean) * 100
    
    if (coefficient < 5) return 'Very steady'
    if (coefficient < 10) return 'Steady'
    if (coefficient < 15) return 'Moderate variation'
    if (coefficient < 20) return 'Variable'
    return 'Very variable'
  }

  describePace(wpm: number) {
    if (wpm < 100) return 'Slow'
    if (wpm < 140) return 'Moderate'
    if (wpm < 180) return 'Good pace'
    if (wpm < 220) return 'Fast'
    return 'Very fast'
  }

  calculateVolumeTrend() {
    if (this.volumeSamples.length < 10) return 'Insufficient data'
    
    const firstHalf = this.volumeSamples.slice(0, Math.floor(this.volumeSamples.length / 2))
    const secondHalf = this.volumeSamples.slice(Math.floor(this.volumeSamples.length / 2))
    
    const firstAvg = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length
    const secondAvg = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length
    
    const change = ((secondAvg - firstAvg) / firstAvg) * 100
    
    if (change > 10) return 'Increasing'
    if (change < -10) return 'Decreasing'
    return 'Stable'
  }

  generateSummary(avgPitch: number, variability: string, pace: string, volumeTrend: string) {
    const parts: string[] = []
    
    if (variability) parts.push(`Voice is ${variability.toLowerCase()}`)
    if (pace) parts.push(`Speaking at a ${pace.toLowerCase()} pace`)
    if (volumeTrend && volumeTrend !== 'Insufficient data') {
      parts.push(`Volume is ${volumeTrend.toLowerCase()}`)
    }
    
    return parts.join('. ') || 'Voice analysis complete'
  }

  reset() {
    this.pitchSamples = []
    this.volumeSamples = []
    this.speechStartTime = null
    this.wordCount = 0
  }
}

