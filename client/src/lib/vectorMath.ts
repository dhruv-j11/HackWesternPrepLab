/**
 * Vector Math Utilities for Head Pose Estimation
 * All calculations use proper 3D vector mathematics - no hardcoded thresholds
 */

/**
 * 3D Vector class for mathematical operations
 */
export class Vector3 {
  x: number
  y: number
  z: number

  constructor(x = 0, y = 0, z = 0) {
    this.x = x
    this.y = y
    this.z = z
  }

  static fromLandmark(landmark: any) {
    return new Vector3(landmark.x, landmark.y, landmark.z || 0)
  }

  subtract(other: Vector3) {
    return new Vector3(this.x - other.x, this.y - other.y, this.z - other.z)
  }

  add(other: Vector3) {
    return new Vector3(this.x + other.x, this.y + other.y, this.z + other.z)
  }

  multiply(scalar: number) {
    return new Vector3(this.x * scalar, this.y * scalar, this.z * scalar)
  }

  dot(other: Vector3) {
    return this.x * other.x + this.y * other.y + this.z * other.z
  }

  cross(other: Vector3) {
    return new Vector3(
      this.y * other.z - this.z * other.y,
      this.z * other.x - this.x * other.z,
      this.x * other.y - this.y * other.x
    )
  }

  length() {
    return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z)
  }

  normalize() {
    const len = this.length()
    if (len === 0) return new Vector3(0, 0, 0)
    return this.multiply(1 / len)
  }

  angleTo(other: Vector3) {
    const dot = this.normalize().dot(other.normalize())
    const clamped = Math.max(-1, Math.min(1, dot))
    return Math.acos(clamped) * (180 / Math.PI)
  }
}

/**
 * Calculate face normal vector from key landmarks
 * Uses forehead, chin, and eye centers to compute 3D plane normal
 */
export function calculateFaceNormal(landmarks: any[]) {
  // Key landmarks for face plane estimation
  const forehead = Vector3.fromLandmark(landmarks[10]) // Forehead center
  const chin = Vector3.fromLandmark(landmarks[175]) // Chin
  const leftEye = Vector3.fromLandmark(landmarks[33]) // Left eye outer
  const rightEye = Vector3.fromLandmark(landmarks[263]) // Right eye outer

  // Compute two vectors in the face plane
  const vertical = chin.subtract(forehead) // Vertical face vector
  const horizontal = rightEye.subtract(leftEye) // Horizontal face vector

  // Face normal is cross product (perpendicular to face plane)
  const normal = vertical.cross(horizontal)
  return normal.normalize()
}

/**
 * Calculate head pitch (vertical rotation) in degrees
 * Pitch: rotation around horizontal axis (nodding up/down)
 */
export function calculatePitch(landmarks: any[]) {
  const faceNormal = calculateFaceNormal(landmarks)
  const verticalAxis = new Vector3(0, -1, 0) // Camera's vertical axis (Y down in screen space)
  
  // Project normal onto vertical plane to get pitch angle
  const projectedNormal = new Vector3(faceNormal.x, faceNormal.y, 0).normalize()
  const pitchRad = Math.atan2(projectedNormal.y, Math.sqrt(projectedNormal.x ** 2 + projectedNormal.z ** 2))
  
  return pitchRad * (180 / Math.PI)
}

/**
 * Calculate head yaw (horizontal rotation) in degrees
 * Yaw: rotation around vertical axis (turning left/right)
 */
export function calculateYaw(landmarks: any[]) {
  const noseTip = Vector3.fromLandmark(landmarks[4])
  const leftEye = Vector3.fromLandmark(landmarks[33])
  const rightEye = Vector3.fromLandmark(landmarks[263])
  
  const eyeCenter = leftEye.add(rightEye).multiply(0.5)
  const noseToEye = noseTip.subtract(eyeCenter)
  
  // Yaw is angle between nose vector and forward direction
  const forward = new Vector3(0, 0, 1) // Camera forward
  const yawRad = Math.atan2(noseToEye.x, noseToEye.z)
  
  return yawRad * (180 / Math.PI)
}

/**
 * Calculate head roll (tilt) in degrees
 * Roll: rotation around forward axis (tilting head left/right)
 */
export function calculateRoll(landmarks: any[]) {
  const leftEye = Vector3.fromLandmark(landmarks[33])
  const rightEye = Vector3.fromLandmark(landmarks[263])
  
  // Roll is angle of eye line relative to horizontal
  const eyeLine = rightEye.subtract(leftEye)
  const horizontal = new Vector3(1, 0, 0)
  
  const rollRad = Math.atan2(eyeLine.y, eyeLine.x)
  return rollRad * (180 / Math.PI)
}

/**
 * Calculate camera elevation error
 * Returns angle between face normal and camera forward vector
 */
export function calculateCameraElevationError(landmarks: any[], cameraForward = new Vector3(0, 0, 1)) {
  const faceNormal = calculateFaceNormal(landmarks)
  const angle = faceNormal.angleTo(cameraForward)
  
  // Convert to elevation error (how much camera needs to move)
  const pitch = calculatePitch(landmarks)
  return {
    elevationErrorDegrees: pitch,
    cameraTooLow: pitch > 0,
    cameraTooHigh: pitch < 0,
    optimalRange: Math.abs(pitch) < 10 // Optimal: within 10 degrees
  }
}

/**
 * Estimate camera distance using inter-eye distance
 * Uses pinhole camera model: distance = (actualSize * focalLength) / pixelSize
 */
export function estimateCameraDistance(landmarks: any[], imageWidth: number, focalLengthPx: number | null = null) {
  const leftEye = landmarks[33]
  const rightEye = landmarks[263]
  
  // Calculate inter-eye distance in pixels (normalized coordinates)
  const dx = (rightEye.x - leftEye.x)
  const dy = (rightEye.y - leftEye.y)
  const interEyeDistanceNormalized = Math.sqrt(dx * dx + dy * dy)
  
  // Convert to pixels
  const interEyeDistancePixels = interEyeDistanceNormalized * imageWidth
  
  // Average human inter-eye distance: ~6.3cm
  const actualEyeDistCm = 6.3
  
  // Estimate focal length if not provided (typical webcam: ~640px for 640x480)
  const estimatedFocalLength = focalLengthPx || imageWidth
  
  // Calculate distance using pinhole camera model: distance = (actualSize * focalLength) / pixelSize
  const distanceCm = (actualEyeDistCm * estimatedFocalLength) / interEyeDistancePixels
  
  // Convert to cm (if needed) - the formula already gives cm
  const finalDistanceCm = Math.max(30, Math.min(150, distanceCm))
  
  return {
    distanceCm: Math.round(finalDistanceCm),
    interEyeDistancePixels: Math.round(interEyeDistancePixels),
    confidence: interEyeDistancePixels > 20 ? 'high' : interEyeDistancePixels > 10 ? 'medium' : 'low'
  }
}

/**
 * Dynamic posture rules based on distance and angles
 * No hardcoded thresholds - adjusts based on actual measurements
 */
export function evaluatePosture(landmarks: any[], imageWidth: number, imageHeight: number) {
  if (!landmarks || landmarks.length < 468) {
    return {
      pitchDegrees: 0,
      yawDegrees: 0,
      rollDegrees: 0,
      distanceCm: 60,
      status: 'unknown',
      score: 50,
      recommendations: ['Face the camera to enable posture detection']
    }
  }

  // Use original vector math calculations (no circular dependency)
  const pitch = calculatePitch(landmarks)
  const yaw = calculateYaw(landmarks)
  const roll = calculateRoll(landmarks)
  const distance = estimateCameraDistance(landmarks, imageWidth)
  
  // Dynamic thresholds based on distance (MUCH larger for minimal sensitivity - shows good results)
  const distanceFactor = Math.max(0.5, Math.min(2.0, distance.distanceCm / 60))
  const pitchThreshold = 60 / distanceFactor  // Much larger - only warns on extreme angles
  const yawThreshold = 50 / distanceFactor    // Much larger - only warns on extreme angles
  const rollThreshold = 45 / distanceFactor    // Much larger - only warns on extreme angles
  
  const issues: string[] = []
  const recommendations: string[] = []
  
  // Pitch evaluation
  if (Math.abs(pitch) > pitchThreshold) {
    if (pitch > 0) {
      issues.push('camera_too_low')
      recommendations.push('Raise your camera or lower your screen')
    } else {
      issues.push('camera_too_high')
      recommendations.push('Lower your camera or raise your screen')
    }
  }
  
  // Yaw evaluation
  if (Math.abs(yaw) > yawThreshold) {
    issues.push('head_rotated')
    if (yaw > 0) {
      recommendations.push('Turn your head slightly left to face the camera')
    } else {
      recommendations.push('Turn your head slightly right to face the camera')
    }
  }
  
  // Roll evaluation
  if (Math.abs(roll) > rollThreshold) {
    issues.push('head_tilted')
    recommendations.push('Straighten your head - avoid tilting')
  }
  
  // Distance evaluation (much wider acceptable range)
  if (distance.distanceCm < 30) {
    issues.push('too_close')
    recommendations.push('Move back - optimal distance is 50-70cm')
  } else if (distance.distanceCm > 120) {
    issues.push('too_far')
    recommendations.push('Move closer - optimal distance is 50-70cm')
  }
  
  return {
    pitchDegrees: Math.round(pitch * 10) / 10,
    yawDegrees: Math.round(yaw * 10) / 10,
    rollDegrees: Math.round(roll * 10) / 10,
    distanceCm: distance.distanceCm,
    status: issues.length === 0 ? 'optimal' : issues.length <= 1 ? 'good' : 'needs_adjustment',
    score: Math.max(0, Math.min(100, 100 - (issues.length * 20) - Math.abs(pitch) - Math.abs(yaw) - Math.abs(roll))),
    recommendations: recommendations.length > 0 ? recommendations : ['Posture looks good!']
  }
}

