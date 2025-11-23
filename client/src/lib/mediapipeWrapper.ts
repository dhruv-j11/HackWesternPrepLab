// MediaPipe FaceMesh wrapper utilities

export function calculateEAR(landmarks: any[]) {
  // Eye Aspect Ratio for blink detection
  // Uses 6 points per eye
  const leftEyePoints = [
    landmarks[33], landmarks[7], landmarks[163],
    landmarks[144], landmarks[153], landmarks[154]
  ]
  const rightEyePoints = [
    landmarks[362], landmarks[382], landmarks[381],
    landmarks[380], landmarks[374], landmarks[373]
  ]

  const calculateEyeRatio = (points: any[]) => {
    // Vertical distances
    const vertical1 = Math.sqrt(
      Math.pow(points[1].x - points[5].x, 2) +
      Math.pow(points[1].y - points[5].y, 2)
    )
    const vertical2 = Math.sqrt(
      Math.pow(points[2].x - points[4].x, 2) +
      Math.pow(points[2].y - points[4].y, 2)
    )
    // Horizontal distance
    const horizontal = Math.sqrt(
      Math.pow(points[0].x - points[3].x, 2) +
      Math.pow(points[0].y - points[3].y, 2)
    )

    return (vertical1 + vertical2) / (2 * horizontal)
  }

  const leftEAR = calculateEyeRatio(leftEyePoints)
  const rightEAR = calculateEyeRatio(rightEyePoints)
  const avgEAR = (leftEAR + rightEAR) / 2

  return avgEAR
}

export function detectBlink(ear: number, threshold = 0.25) {
  return ear < threshold
}

export function getHeadPose(landmarks: any[]) {
  // Simplified head pose estimation using key facial landmarks
  if (!landmarks || landmarks.length < 468) return null

  const noseTip = landmarks[4]
  const chin = landmarks[175]
  const forehead = landmarks[10]
  const leftEye = landmarks[33]
  const rightEye = landmarks[263]

  // Calculate pitch (vertical rotation)
  const verticalDistance = forehead.y - chin.y
  const pitch = Math.atan2(
    noseTip.y - (forehead.y + chin.y) / 2,
    Math.abs(verticalDistance)
  ) * (180 / Math.PI)

  // Calculate yaw (horizontal rotation)
  const eyeCenterX = (leftEye.x + rightEye.x) / 2
  const yaw = Math.atan2(
    noseTip.x - eyeCenterX,
    Math.abs(leftEye.x - rightEye.x)
  ) * (180 / Math.PI)

  // Calculate roll (tilt)
  const roll = Math.atan2(
    rightEye.y - leftEye.y,
    rightEye.x - leftEye.x
  ) * (180 / Math.PI)

  return { pitch, yaw, roll }
}

export function getFaceBounds(landmarks: any[]) {
  if (!landmarks || landmarks.length === 0) return null

  let minX = Infinity, minY = Infinity
  let maxX = -Infinity, maxY = -Infinity

  landmarks.forEach(landmark => {
    minX = Math.min(minX, landmark.x)
    minY = Math.min(minY, landmark.y)
    maxX = Math.max(maxX, landmark.x)
    maxY = Math.max(maxY, landmark.y)
  })

  return {
    x: minX,
    y: minY,
    width: maxX - minX,
    height: maxY - minY,
    centerX: (minX + maxX) / 2,
    centerY: (minY + maxY) / 2
  }
}

