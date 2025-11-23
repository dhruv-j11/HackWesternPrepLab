export function analyzeAudio(frequencyData: Uint8Array, sampleRate: number) {
  if (!frequencyData || frequencyData.length === 0) {
    return { label: 'quiet', confidence: 0.5, recommendations: [] }
  }

  const bufferLength = frequencyData.length
  const nyquist = sampleRate / 2
  const binWidth = nyquist / bufferLength

  // Calculate energy in different frequency bands
  const lowFreq = [0, 200] // 0-200Hz
  const midFreq = [200, 2000] // 200-2000Hz
  const highFreq = [2000, nyquist] // 2000Hz+

  let lowEnergy = 0
  let midEnergy = 0
  let highEnergy = 0
  let totalEnergy = 0

  for (let i = 0; i < bufferLength; i++) {
    const freq = i * binWidth
    const magnitude = frequencyData[i]
    totalEnergy += magnitude

    if (freq >= lowFreq[0] && freq < lowFreq[1]) {
      lowEnergy += magnitude
    } else if (freq >= midFreq[0] && freq < midFreq[1]) {
      midEnergy += magnitude
    } else if (freq >= highFreq[0] && freq < highFreq[1]) {
      highEnergy += magnitude
    }
  }

  const avgEnergy = totalEnergy / bufferLength
  const lowRatio = lowEnergy / totalEnergy
  const midRatio = midEnergy / totalEnergy
  const highRatio = highEnergy / totalEnergy

  // Classification heuristics
  let label = 'quiet'
  let confidence = 0.5
  const recommendations: string[] = []

  if (avgEnergy < 10) {
    label = 'quiet'
    confidence = 0.9
    recommendations.push('Environment is quiet - great for interviews!')
  } else if (lowRatio > 0.5 && avgEnergy > 30) {
    label = 'traffic'
    confidence = 0.7
    recommendations.push('Traffic noise detected - consider closing windows or moving to a quieter room')
  } else if (lowRatio > 0.4 && midRatio < 0.3 && avgEnergy > 20) {
    label = 'fan'
    confidence = 0.75
    recommendations.push('Fan or HVAC noise detected - consider turning it off or moving away')
  } else if (midRatio > 0.4 && avgEnergy > 25) {
    label = 'speech'
    confidence = 0.65
    recommendations.push('Background speech detected - find a quieter location')
  } else if (highRatio > 0.3 && avgEnergy > 30) {
    label = 'music'
    confidence = 0.7
    recommendations.push('Music detected - please turn off background music')
  } else if (midRatio > 0.3 && highRatio > 0.2) {
    label = 'echo'
    confidence = 0.6
    recommendations.push('Echo detected - try adding soft furnishings or moving closer to microphone')
  } else {
    label = 'quiet'
    confidence = 0.6
  }

  return { label, confidence, recommendations }
}

