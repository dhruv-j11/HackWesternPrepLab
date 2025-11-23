/**
 * Face Heatmap Renderer - Original Red Facial Recognition Mesh Implementation
 * Draws a red heatmap overlay on detected face regions
 * Shows signal quality and tracking confidence visually
 */

import { FACEMESH_TESSELATION } from '@mediapipe/face_mesh'

export class FaceHeatmapRenderer {
  constructor(canvas) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')
    this.signalHistory = []
    this.maxHistoryLength = 30 // 30 frames of history
    this.previousLandmarks = null
  }

  /**
   * Main render function - call this every frame
   * @param {Array} landmarks - MediaPipe face mesh landmarks (478 points)
   * @param {number} canvasWidth - Canvas width
   * @param {number} canvasHeight - Canvas height
   * @param {number} displayWidth - Actual video display width (accounting for letterboxing)
   * @param {number} displayHeight - Actual video display height
   * @param {number} offsetX - X offset for video display area
   * @param {number} offsetY - Y offset for video display area
   */
  draw(landmarks, canvasWidth, canvasHeight, displayWidth, displayHeight, offsetX, offsetY) {
    if (!landmarks || landmarks.length === 0) {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height)
      this.previousLandmarks = null
      return
    }

    // Calculate signal quality based on landmark stability
    const signalQuality = this.calculateSignalQuality(landmarks)

    // Track signal quality over time for smoother visualization
    this.signalHistory.push(signalQuality)
    if (this.signalHistory.length > this.maxHistoryLength) {
      this.signalHistory.shift()
    }

    const avgSignal = this.signalHistory.reduce((a, b) => a + b, 0) / this.signalHistory.length

    // Clear previous frame
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height)

    // Draw the red mesh overlay
    this.drawFaceMesh(landmarks, avgSignal, displayWidth, displayHeight, offsetX, offsetY)
    
    // Draw the forehead/cheek heatmap (regions used for rPPG)
    this.drawRegionHeatmap(landmarks, avgSignal, displayWidth, displayHeight, offsetX, offsetY)
  }

  /**
   * Calculate signal quality based on landmark stability
   */
  calculateSignalQuality(landmarks) {
    // Measure stability: less movement = better signal
    // Compare current frame to previous frame
    if (!this.previousLandmarks) {
      this.previousLandmarks = landmarks.map(lm => ({ x: lm.x, y: lm.y, z: lm.z || 0 }))
      return 0.5
    }
    
    let totalMovement = 0
    let count = 0
    
    for (let i = 0; i < Math.min(landmarks.length, this.previousLandmarks.length); i++) {
      const dx = landmarks[i].x - this.previousLandmarks[i].x
      const dy = landmarks[i].y - this.previousLandmarks[i].y
      totalMovement += Math.sqrt(dx * dx + dy * dy)
      count++
    }
    
    const avgMovement = count > 0 ? totalMovement / count : 0
    this.previousLandmarks = landmarks.map(lm => ({ x: lm.x, y: lm.y, z: lm.z || 0 }))
    
    // Normalize: less than 0.01 movement = quality 1.0
    // More than 0.1 movement = quality 0
    const quality = Math.max(0, Math.min(1, 1 - (avgMovement / 0.1)))
    return quality
  }

  /**
   * Draws the actual face mesh wireframe
   */
  drawFaceMesh(landmarks, signalQuality, displayWidth, displayHeight, offsetX, offsetY) {
    // Calculate opacity based on signal quality
    // Poor signal = more visible red (warning)
    // Good signal = less visible red (subtle confirmation)
    const opacity = 0.3 + (1 - signalQuality) * 0.5 // Range: 0.3 to 0.8

    this.ctx.strokeStyle = `rgba(255, 50, 50, ${opacity})`
    this.ctx.lineWidth = 1
    this.ctx.fillStyle = `rgba(255, 0, 0, ${opacity * 0.15})`

    // Draw triangles using MediaPipe triangulation
    for (let i = 0; i < FACEMESH_TESSELATION.length; i += 3) {
      const idx1 = FACEMESH_TESSELATION[i]
      const idx2 = FACEMESH_TESSELATION[i + 1]
      const idx3 = FACEMESH_TESSELATION[i + 2]

      if (idx1 >= landmarks.length || idx2 >= landmarks.length || idx3 >= landmarks.length) {
        continue
      }

      const p1 = landmarks[idx1]
      const p2 = landmarks[idx2]
      const p3 = landmarks[idx3]

      // Scale landmarks to display area and apply offset
      const x1 = (p1.x * displayWidth) + offsetX
      const y1 = (p1.y * displayHeight) + offsetY
      const x2 = (p2.x * displayWidth) + offsetX
      const y2 = (p2.y * displayHeight) + offsetY
      const x3 = (p3.x * displayWidth) + offsetX
      const y3 = (p3.y * displayHeight) + offsetY

      this.ctx.beginPath()
      this.ctx.moveTo(x1, y1)
      this.ctx.lineTo(x2, y2)
      this.ctx.lineTo(x3, y3)
      this.ctx.closePath()
      this.ctx.fill()
      this.ctx.stroke()
    }
  }

  /**
   * Draws heatmap on specific face regions (forehead, cheeks)
   * These are the regions typically used for rPPG heart rate detection
   */
  drawRegionHeatmap(landmarks, signalQuality, displayWidth, displayHeight, offsetX, offsetY) {
    // Define ROI regions for heatmap
    const foreheadRegion = this.getForeheadRegion(landmarks)
    const leftCheekRegion = this.getLeftCheekRegion(landmarks)
    const rightCheekRegion = this.getRightCheekRegion(landmarks)

    // Draw gradient overlays on each region
    this.drawRegionGradient(foreheadRegion, signalQuality, displayWidth, displayHeight, offsetX, offsetY)
    this.drawRegionGradient(leftCheekRegion, signalQuality, displayWidth, displayHeight, offsetX, offsetY)
    this.drawRegionGradient(rightCheekRegion, signalQuality, displayWidth, displayHeight, offsetX, offsetY)
  }

  /**
   * Draws a radial gradient overlay on a face region
   */
  drawRegionGradient(region, signalQuality, displayWidth, displayHeight, offsetX, offsetY) {
    if (!region || region.length === 0) return

    // Calculate center point of region
    const centerX = (region.reduce((sum, p) => sum + p.x, 0) / region.length * displayWidth) + offsetX
    const centerY = (region.reduce((sum, p) => sum + p.y, 0) / region.length * displayHeight) + offsetY

    // Calculate approximate radius
    const radius = Math.sqrt(
      Math.pow((region[0].x * displayWidth) + offsetX - centerX, 2) +
      Math.pow((region[0].y * displayHeight) + offsetY - centerY, 2)
    ) * 1.5

    // Create radial gradient - red in center, transparent at edges
    const gradient = this.ctx.createRadialGradient(
      centerX, centerY, 0,
      centerX, centerY, radius
    )

    // Opacity varies with signal quality
    const alpha = (1 - signalQuality) * 0.4 // Poor quality = more red

    gradient.addColorStop(0, `rgba(255, 30, 30, ${alpha})`)
    gradient.addColorStop(0.5, `rgba(255, 50, 50, ${alpha * 0.5})`)
    gradient.addColorStop(1, 'rgba(255, 0, 0, 0)')

    this.ctx.fillStyle = gradient
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height)
  }

  /**
   * Get forehead region landmarks (used for rPPG detection)
   */
  getForeheadRegion(landmarks) {
    // MediaPipe indices for forehead area
    const foreheadIndices = [
      10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288,
      397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136,
      172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109
    ]

    return foreheadIndices.map(idx => landmarks[idx]).filter(Boolean)
  }

  /**
   * Get left cheek region landmarks
   */
  getLeftCheekRegion(landmarks) {
    const leftCheekIndices = [
      117, 118, 119, 120, 121, 122, 123, 124, 125, 126, 127, 
      234, 93, 132, 58, 172, 136, 150, 149, 176, 148, 152
    ]

    return leftCheekIndices.map(idx => landmarks[idx]).filter(Boolean)
  }

  /**
   * Get right cheek region landmarks
   */
  getRightCheekRegion(landmarks) {
    const rightCheekIndices = [
      346, 347, 348, 349, 350, 351, 352, 353, 354, 355, 356,
      454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152
    ]

    return rightCheekIndices.map(idx => landmarks[idx]).filter(Boolean)
  }
}

