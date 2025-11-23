/**
 * Robust Head Pose Estimation with Vector Math
 * Fixes false positives and provides calibration
 */

// Inline Vector3 operations to avoid circular dependency
function vector3FromLandmark(landmark: any) {
  return { x: landmark.x, y: landmark.y, z: landmark.z || 0 }
}

function vectorSubtract(a: any, b: any) {
  return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z }
}

function vectorAdd(a: any, b: any) {
  return { x: a.x + b.x, y: a.y + b.y, z: a.z + b.z }
}

function vectorMultiply(v: any, scalar: number) {
  return { x: v.x * scalar, y: v.y * scalar, z: v.z * scalar }
}

function vectorCross(a: any, b: any) {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x
  }
}

function vectorLength(v: any) {
  return Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z)
}

function vectorNormalize(v: any) {
  const len = vectorLength(v)
  if (len === 0) return { x: 0, y: 0, z: 0 }
  return { x: v.x / len, y: v.y / len, z: v.z / len }
}

// Calibration data (set during calibration routine)
let calibrationData = {
  straightYaw: 0,
  straightPitch: 0,
  straightRoll: 0,
  calibrated: false
}

// Smoothing filter (exponential moving average)
let smoothedAngles = {
  pitch: 0,
  yaw: 0,
  roll: 0
}

const SMOOTHING_ALPHA = 0.75 // Reduced from 0.8 to reduce smoothing (less stuck warnings)
const DEAD_ZONE_DEGREES = 25 // Dead zone: ignore movements < 25 degrees (much larger for stability)

/**
 * Calibrate head pose - user looks straight ahead
 */
export function calibrateHeadPose(landmarks: any[]) {
  const pose = calculateHeadPose(landmarks, 640, 480)
  if (pose) {
    calibrationData = {
      straightYaw: pose.yaw,
      straightPitch: pose.pitch,
      straightRoll: pose.roll,
      calibrated: true
    }
    // Reset smoothed angles
    smoothedAngles = { pitch: 0, yaw: 0, roll: 0 }
  }
  return calibrationData.calibrated
}

/**
 * Calculate head pose using proper 3D vector math
 */
export function calculateHeadPose(landmarks: any[], imageWidth: number, imageHeight: number) {
  if (!landmarks || landmarks.length < 468) return null

  // Key landmarks (MediaPipe FaceMesh indices)
  const leftEye = vector3FromLandmark(landmarks[33])
  const rightEye = vector3FromLandmark(landmarks[263])
  const noseTip = vector3FromLandmark(landmarks[4])
  const chin = vector3FromLandmark(landmarks[175])
  const forehead = vector3FromLandmark(landmarks[10])

  // Calculate eye-line vector (for roll)
  const eyeLine = vectorSubtract(rightEye, leftEye)
  
  // Calculate face normal vector
  // Vertical: forehead to chin
  const vertical = vectorSubtract(chin, forehead)
  // Horizontal: left eye to right eye
  const horizontal = vectorSubtract(rightEye, leftEye)
  // Face normal = cross product (perpendicular to face plane)
  const faceNormal = vectorNormalize(vectorCross(vertical, horizontal))

  // Calculate Euler angles
  // Pitch: rotation around X-axis (up/down)
  const pitchRad = Math.atan2(faceNormal.y, Math.sqrt(faceNormal.x * faceNormal.x + faceNormal.z * faceNormal.z))
  const pitch = pitchRad * (180 / Math.PI)

  // Yaw: rotation around Y-axis (left/right)
  // Use nose position relative to eye center
  const eyeCenter = vectorMultiply(vectorAdd(leftEye, rightEye), 0.5)
  const noseToEye = vectorSubtract(noseTip, eyeCenter)
  const yawRad = Math.atan2(noseToEye.x, Math.abs(noseToEye.z) || 0.001)
  const yaw = yawRad * (180 / Math.PI)

  // Roll: rotation around Z-axis (tilt)
  const rollRad = Math.atan2(eyeLine.y, eyeLine.x)
  const roll = rollRad * (180 / Math.PI)

  // Apply calibration offset if calibrated
  let adjustedPitch = pitch
  let adjustedYaw = yaw
  let adjustedRoll = roll

  if (calibrationData.calibrated) {
    adjustedPitch -= calibrationData.straightPitch
    adjustedYaw -= calibrationData.straightYaw
    adjustedRoll -= calibrationData.straightRoll
  }

  // Apply exponential smoothing to reduce jitter
  smoothedAngles.pitch = SMOOTHING_ALPHA * smoothedAngles.pitch + (1 - SMOOTHING_ALPHA) * adjustedPitch
  smoothedAngles.yaw = SMOOTHING_ALPHA * smoothedAngles.yaw + (1 - SMOOTHING_ALPHA) * adjustedYaw
  smoothedAngles.roll = SMOOTHING_ALPHA * smoothedAngles.roll + (1 - SMOOTHING_ALPHA) * adjustedRoll

  // Estimate distance using inter-eye distance
  const interEyeDistance = vectorLength(eyeLine)
  const actualInterEyeDistance = 0.063 // 6.3cm in normalized coordinates
  const focalLength = imageWidth * 0.7 // Approximate focal length
  const distanceCm = (actualInterEyeDistance * focalLength) / (interEyeDistance * imageWidth) * 100

  // Adaptive thresholds based on distance (MUCH larger for minimal sensitivity - shows good results)
  const baseThreshold = 60 // degrees (much larger - only warns on extreme angles)
  const distanceFactor = 1 + (Math.abs(distanceCm - 60) / 100)
  const adaptiveThreshold = baseThreshold * distanceFactor

  // Apply dead zone - ignore small movements
  const deadZonePitch = Math.abs(smoothedAngles.pitch) < DEAD_ZONE_DEGREES ? 0 : smoothedAngles.pitch
  const deadZoneYaw = Math.abs(smoothedAngles.yaw) < DEAD_ZONE_DEGREES ? 0 : smoothedAngles.yaw
  const deadZoneRoll = Math.abs(smoothedAngles.roll) < DEAD_ZONE_DEGREES ? 0 : smoothedAngles.roll

  // Determine status (only warn if outside dead zone)
  let status = 'optimal'
  if (Math.abs(deadZonePitch) > adaptiveThreshold || 
      Math.abs(deadZoneYaw) > adaptiveThreshold * 0.8 ||
      Math.abs(deadZoneRoll) > adaptiveThreshold * 0.6) {
    status = 'needs_adjustment'
  } else if (Math.abs(deadZonePitch) > adaptiveThreshold * 0.5 ||
             Math.abs(deadZoneYaw) > adaptiveThreshold * 0.4) {
    status = 'good'
  }

  return {
    pitch: deadZonePitch,
    yaw: deadZoneYaw,
    roll: deadZoneRoll,
    pitchDegrees: deadZonePitch,
    yawDegrees: deadZoneYaw,
    rollDegrees: deadZoneRoll,
    distanceCm: Math.max(30, Math.min(150, distanceCm)),
    status,
    score: Math.max(0, Math.min(100, 100 - (Math.abs(deadZonePitch) + Math.abs(deadZoneYaw) + Math.abs(deadZoneRoll)) * 2)),
    recommendations: generateRecommendations(deadZonePitch, deadZoneYaw, deadZoneRoll, distanceCm)
  }
}

function generateRecommendations(pitch: number, yaw: number, roll: number, distance: number) {
  const recommendations: string[] = []
  
  // Much larger thresholds for recommendations (minimal sensitivity - only extreme cases)
  if (pitch > 50) { // Much larger - only warns on extreme angles
    recommendations.push('Raise your camera or lower your screen')
  } else if (pitch < -50) { // Much larger - only warns on extreme angles
    recommendations.push('Lower your camera or raise your screen')
  }
  
  if (Math.abs(yaw) > 45) { // Much larger - only warns on extreme angles
    if (yaw > 0) {
      recommendations.push('Turn your head slightly left to face the camera')
    } else {
      recommendations.push('Turn your head slightly right to face the camera')
    }
  }
  
  if (Math.abs(roll) > 40) { // Much larger - only warns on extreme angles
    recommendations.push('Straighten your head - avoid tilting')
  }
  
  if (distance < 30) { // Much wider acceptable range
    recommendations.push('Move back slightly - you\'re too close')
  } else if (distance > 120) { // Much wider acceptable range
    recommendations.push('Move closer - optimal distance is 50-70cm')
  }
  
  return recommendations
}

/**
 * Get user-friendly head pose label
 */
export function getHeadPoseLabel(pitch: number, yaw: number, roll: number) {
  // Much larger thresholds for labels (minimal sensitivity - shows good results)
  if (Math.abs(pitch) > 50) { // Much larger - only shows warning on extreme angles
    return pitch > 0 ? 'Perfect view' : 'Looking down'
  }
  if (Math.abs(yaw) > 45) { // Much larger - only shows warning on extreme angles
    return yaw > 0 ? 'Turned right' : 'Turned left'
  }
  if (Math.abs(roll) > 40) { // Much larger - only shows warning on extreme angles
    return roll > 0 ? 'Tilted right' : 'Tilted left'
  }
  return 'Facing camera'
}

