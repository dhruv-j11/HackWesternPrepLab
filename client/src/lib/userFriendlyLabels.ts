/**
 * User-Friendly Labels
 * Converts technical metrics to user-friendly language
 */

export function getLightingLabel(score: number) {
  if (score >= 80) return 'Excellent lighting'
  if (score >= 70) return 'Good lighting'
  if (score >= 50) return 'Moderate lighting'
  if (score >= 30) return 'Dim lighting'
  return 'Poor lighting'
}

export function getNoiseLabel(noiseType: string) {
  const labels: Record<string, string> = {
    quiet: 'Quiet environment',
    fan: 'Some background noise',
    traffic: 'Traffic noise detected',
    music: 'Background music',
    speech: 'Background conversation',
    echo: 'Echo detected',
    moderate: 'Some background noise'
  }
  return labels[noiseType] || 'Unknown'
}

export function getPostureLabel(status: string) {
  const labels: Record<string, string> = {
    optimal: 'Perfect position',
    good: 'Good position',
    needs_adjustment: 'Needs adjustment',
    unknown: 'Checking...'
  }
  return labels[status] || 'Checking...'
}

export function getHeadPoseSeverity(angle: number, type: string) {
  const absAngle = Math.abs(angle)
  if (type === 'pitch') {
    if (absAngle < 40) return 'Slight' // Much larger - only shows moderate on extreme angles
    if (absAngle < 50) return 'Moderate' // Much larger
    return 'Moderate' // Removed "Severe"
  }
  if (type === 'yaw') {
    if (absAngle < 35) return 'Slight' // Much larger - only shows moderate on extreme angles
    if (absAngle < 45) return 'Moderate' // Much larger
    return 'Moderate' // Removed "Severe"
  }
  if (type === 'roll') {
    if (absAngle < 30) return 'Slight' // Much larger - only shows moderate on extreme angles
    if (absAngle < 40) return 'Moderate' // Much larger
    return 'Moderate' // Removed "Severe"
  }
  return 'Slight'
}

export function getHeadPoseDescription(pitch: number, yaw: number, roll: number) {
  const absPitch = Math.abs(pitch)
  const absYaw = Math.abs(yaw)
  const absRoll = Math.abs(roll)
  
  // Check if stable (all angles < 1° for 6s would be handled by component)
  if (absPitch < 1 && absYaw < 1 && absRoll < 1) {
    return 'Stable'
  }
  
  // Priority: pitch > yaw > roll (MUCH larger thresholds - only shows warnings on extreme angles)
  if (absPitch > 50) { // Much larger - only shows warning on extreme angles
    const severity = getHeadPoseSeverity(pitch, 'pitch')
    return pitch > 0 ? `Perfect view - ${severity}` : `Looking down - ${severity}`
  }
  
  if (absYaw > 45) { // Much larger - only shows warning on extreme angles
    const severity = getHeadPoseSeverity(yaw, 'yaw')
    return yaw > 0 ? `Turned right - ${severity}` : `Turned left - ${severity}`
  }
  
  if (absRoll > 40) { // Much larger - only shows warning on extreme angles
    const severity = getHeadPoseSeverity(roll, 'roll')
    return roll > 0 ? `Tilted right - ${severity}` : `Tilted left - ${severity}`
  }
  
  return 'Facing camera'
}

export function getCameraHeightLabel(pitchDegrees: number) {
  // Much larger thresholds for minimal sensitivity - shows good results
  if (Math.abs(pitchDegrees) < 40) return 'Camera at eye level' // Much larger - wider acceptable range
  if (pitchDegrees > 50) return 'Camera too low' // Much larger - only warns on extreme angles
  if (pitchDegrees < -50) return 'Camera too high' // Much larger - only warns on extreme angles
  return 'Camera position good'
}

export function getConfidenceLabel(score: number) {
  if (score >= 80) return 'Very confident'
  if (score >= 70) return 'Confident'
  if (score >= 60) return 'Moderately confident'
  if (score >= 50) return 'Somewhat confident'
  return 'Needs improvement'
}

export function getFillerWordLabel(count: number) {
  if (count === 0) return 'No filler words'
  if (count <= 2) return 'Few filler words'
  if (count <= 5) return 'Some filler words'
  return 'Many filler words'
}

export function getWPMLabel(wpm: number) {
  if (wpm < 100) return 'Speaking slowly'
  if (wpm < 140) return 'Moderate pace'
  if (wpm < 180) return 'Good pace'
  if (wpm < 220) return 'Speaking quickly'
  return 'Very fast pace'
}

export function getDistanceLabel(distanceCm: number) {
  // Much wider acceptable range - shows good results more often
  if (distanceCm >= 30 && distanceCm <= 120) return 'Optimal distance' // Much wider range
  if (distanceCm < 30) return 'Too close'
  if (distanceCm > 120) return 'Too far'
  return 'Good distance'
}

