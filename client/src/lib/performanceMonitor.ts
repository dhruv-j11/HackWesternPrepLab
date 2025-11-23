/**
 * Performance Monitor
 * Tracks FPS, frame processing time, and memory usage
 */

export class PerformanceMonitor {
  frameTimes: number[] = []
  maxSamples = 60 // Keep last 60 frames
  lastFrameTime = performance.now()
  fps = 0
  avgFrameTime = 0
  memoryUsage: { used: number; total: number; limit: number } | null = null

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
    if ((performance as any).memory) {
      this.memoryUsage = {
        used: Math.round((performance as any).memory.usedJSHeapSize / 1048576), // MB
        total: Math.round((performance as any).memory.totalJSHeapSize / 1048576), // MB
        limit: Math.round((performance as any).memory.jsHeapSizeLimit / 1048576) // MB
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
export function debounce<T extends (...args: any[]) => any>(func: T, wait: number) {
  let timeout: NodeJS.Timeout
  return function executedFunction(...args: Parameters<T>) {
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
export function throttle<T extends (...args: any[]) => any>(func: T, limit: number) {
  let inThrottle: boolean
  return function(...args: Parameters<T>) {
    if (!inThrottle) {
      func.apply(this, args)
      inThrottle = true
      setTimeout(() => inThrottle = false, limit)
    }
  }
}

