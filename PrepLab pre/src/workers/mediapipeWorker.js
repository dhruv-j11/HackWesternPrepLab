/**
 * WebWorker for MediaPipe FaceMesh Processing
 * Offloads heavy computation from UI thread for smooth performance
 */

import { FaceMesh } from '@mediapipe/face_mesh'
import { calculatePitch, calculateYaw, calculateRoll, evaluatePosture } from '../lib/vectorMath.js'

let faceMesh = null
let frameCount = 0
const PROCESS_EVERY_N_FRAMES = 8 // Process every 8th frame for performance

/**
 * Initialize MediaPipe FaceMesh
 */
function initFaceMesh() {
  if (faceMesh) return

  faceMesh = new FaceMesh({
    locateFile: (file) => {
      return `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`
    }
  })

  faceMesh.setOptions({
    maxNumFaces: 1,
    refineLandmarks: true,
    minDetectionConfidence: 0.5,
    minTrackingConfidence: 0.5
  })

  faceMesh.onResults((results) => {
    frameCount++
    
    // Only process every N frames for performance
    if (frameCount % PROCESS_EVERY_N_FRAMES !== 0 && results.multiFaceLandmarks?.length === 0) {
      return
    }

    const processedResults = {
      landmarks: results.multiFaceLandmarks?.[0] || null,
      image: results.image,
      timestamp: Date.now(),
      frameNumber: frameCount
    }

    // Calculate pose if landmarks detected
    if (processedResults.landmarks) {
      const imageWidth = results.image.width || 640
      const imageHeight = results.image.height || 480
      
      try {
        const posture = evaluatePosture(
          processedResults.landmarks,
          imageWidth,
          imageHeight
        )
        
        processedResults.pose = {
          pitch: posture.pitchDegrees,
          yaw: posture.yawDegrees,
          roll: posture.rollDegrees,
          distance: posture.distanceCm,
          status: posture.status,
          score: posture.score,
          recommendations: posture.recommendations
        }
      } catch (error) {
        console.error('Pose calculation error:', error)
      }
    }

    // Send results back to main thread
    self.postMessage({
      type: 'results',
      data: processedResults
    })
  })
}

/**
 * Process video frame
 */
function processFrame(imageData) {
  if (!faceMesh) {
    initFaceMesh()
  }

  // Convert ImageData to ImageBitmap for MediaPipe
  createImageBitmap(imageData).then(bitmap => {
    faceMesh.send({ image: bitmap })
    bitmap.close()
  }).catch(error => {
    console.error('Frame processing error:', error)
  })
}

/**
 * Handle messages from main thread
 */
self.addEventListener('message', (event) => {
  const { type, data } = event.data

  switch (type) {
    case 'init':
      initFaceMesh()
      self.postMessage({ type: 'ready' })
      break

    case 'process':
      processFrame(data)
      break

    case 'reset':
      frameCount = 0
      self.postMessage({ type: 'reset' })
      break

    default:
      console.warn('Unknown message type:', type)
  }
})

