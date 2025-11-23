/**
 * User-Friendly Labels
 * Converts technical metrics to user-friendly language
 */

export function getLightingLabel(score) {
  if (score >= 80) return 'Excellent lighting'
  if (score >= 70) return 'Good lighting'
  if (score >= 50) return 'Moderate lighting'
  if (score >= 30) return 'Dim lighting'
  return 'Poor lighting'
}

export function getNoiseLabel(noiseType) {
  const labels = {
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

export function getPostureLabel(status) {
  const labels = {
    optimal: 'Perfect position',
    good: 'Good position',
    needs_adjustment: 'Needs adjustment',
    unknown: 'Checking...'
  }
  return labels[status] || 'Checking...'
}

export function getHeadPoseSeverity(angle, type) {
  const absAngle = Math.abs(angle)
  if (type === 'pitch') {
    if (absAngle < 5) return 'Slight'
    if (absAngle < 10) return 'Moderate'
    return 'Severe'
  }
  if (type === 'yaw') {
    if (absAngle < 8) return 'Slight'
    if (absAngle < 15) return 'Moderate'
    return 'Severe'
  }
  if (type === 'roll') {
    if (absAngle < 5) return 'Slight'
    if (absAngle < 10) return 'Moderate'
    return 'Severe'
  }
  return 'Slight'
}

export function getHeadPoseDescription(pitch, yaw, roll) {
  const absPitch = Math.abs(pitch)
  const absYaw = Math.abs(yaw)
  const absRoll = Math.abs(roll)
  
  // Check if stable (all angles < 1° for 6s would be handled by component)
  if (absPitch < 1 && absYaw < 1 && absRoll < 1) {
    return 'Stable'
  }
  
  // Priority: pitch > yaw > roll
  if (absPitch > 10) {
    const severity = getHeadPoseSeverity(pitch, 'pitch')
    return pitch > 0 ? `Looking up - ${severity}` : `Looking down - ${severity}`
  }
  
  if (absYaw > 12) {
    const severity = getHeadPoseSeverity(yaw, 'yaw')
    return yaw > 0 ? `Turned right - ${severity}` : `Turned left - ${severity}`
  }
  
  if (absRoll > 8) {
    const severity = getHeadPoseSeverity(roll, 'roll')
    return roll > 0 ? `Tilted right - ${severity}` : `Tilted left - ${severity}`
  }
  
  return 'Facing camera'
}

export function getCameraHeightLabel(pitchDegrees) {
  if (Math.abs(pitchDegrees) < 5) return 'Camera at eye level'
  if (pitchDegrees > 10) return 'Camera too low'
  if (pitchDegrees < -10) return 'Camera too high'
  return 'Camera position good'
}

export function getConfidenceLabel(score) {
  if (score >= 80) return 'Very confident'
  if (score >= 70) return 'Confident'
  if (score >= 60) return 'Moderately confident'
  if (score >= 50) return 'Somewhat confident'
  return 'Needs improvement'
}

export function getFillerWordLabel(count) {
  if (count === 0) return 'No filler words'
  if (count <= 2) return 'Few filler words'
  if (count <= 5) return 'Some filler words'
  return 'Many filler words'
}

export function getWPMLabel(wpm) {
  if (wpm < 100) return 'Speaking slowly'
  if (wpm < 140) return 'Moderate pace'
  if (wpm < 180) return 'Good pace'
  if (wpm < 220) return 'Speaking quickly'
  return 'Very fast pace'
}

export function getDistanceLabel(distanceCm) {
  if (distanceCm >= 50 && distanceCm <= 70) return 'Optimal distance'
  if (distanceCm < 50) return 'Too close'
  if (distanceCm > 100) return 'Too far'
  return 'Good distance'
}

