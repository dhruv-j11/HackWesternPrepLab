/**
 * Performance Monitor
 * Tracks FPS, frame processing time, and memory usage
 */

export class PerformanceMonitor {
  constructor() {
    this.frameTimes = []
    this.maxSamples = 60 // Keep last 60 frames
    this.lastFrameTime = performance.now()
    this.fps = 0
    this.avgFrameTime = 0
    this.memoryUsage = null
  }

  /**
   * Record a frame and calculate FPS
   */
  recordFrame() {
    const now = performance.now()
    const frameTime = now - this.lastFrameTime
    this.lastFrameTime = now

    this.frameTimes.push(frameTime)
    if (this.frameTimes.length > this.maxSamples) {
      this.frameTimes.shift()
    }

    // Calculate average FPS over last N frames
    const avgFrameTime = this.frameTimes.reduce((a, b) => a + b, 0) / this.frameTimes.length
    this.fps = Math.round(1000 / avgFrameTime)
    this.avgFrameTime = avgFrameTime

    // Check memory if available
    if (performance.memory) {
      this.memoryUsage = {
        used: Math.round(performance.memory.usedJSHeapSize / 1048576), // MB
        total: Math.round(performance.memory.totalJSHeapSize / 1048576), // MB
        limit: Math.round(performance.memory.jsHeapSizeLimit / 1048576) // MB
      }
    }

    return {
      fps: this.fps,
      frameTime: frameTime,
      avgFrameTime: this.avgFrameTime,
      memory: this.memoryUsage
    }
  }

  /**
   * Get current performance stats
   */
  getStats() {
    return {
      fps: this.fps,
      avgFrameTime: this.avgFrameTime,
      memory: this.memoryUsage,
      isOptimal: this.fps >= 30 && this.avgFrameTime < 33
    }
  }

  /**
   * Reset all counters
   */
  reset() {
    this.frameTimes = []
    this.lastFrameTime = performance.now()
    this.fps = 0
    this.avgFrameTime = 0
  }
}

/**
 * Debounce function for limiting update frequency
 */
export function debounce(func, wait) {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

/**
 * Throttle function for limiting execution frequency
 */
export function throttle(func, limit) {
  let inThrottle
  return function(...args) {
    if (!inThrottle) {
      func.apply(this, args)
      inThrottle = true
      setTimeout(() => inThrottle = false, limit)
    }
  }
}

