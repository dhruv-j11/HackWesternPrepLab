/**
 * Performance Test Suite
 * Run with: npm test -- performance.test.js
 */

import { PerformanceMonitor } from '../client/src/lib/performanceMonitor'
import { BatchProcessor } from '../client/src/lib/optimizedImageProcessing'
import { evaluatePosture } from '../client/src/lib/vectorMath'

describe('Performance Tests', () => {
  let perfMonitor

  beforeEach(() => {
    perfMonitor = new PerformanceMonitor()
  })

  test('FPS calculation accuracy', () => {
    // Simulate 60 FPS
    for (let i = 0; i < 60; i++) {
      perfMonitor.recordFrame()
      // Simulate 16.67ms frame time (60 FPS)
      jest.advanceTimersByTime(16.67)
    }

    const stats = perfMonitor.getStats()
    expect(stats.fps).toBeGreaterThan(55) // Allow some variance
    expect(stats.fps).toBeLessThan(65)
  })

  test('Batch processor efficiency', () => {
    const processor = new BatchProcessor(() => true, 8)
    let processCount = 0

    // Process 24 frames
    for (let i = 0; i < 24; i++) {
      const result = processor.process({ frame: i })
      if (result) processCount++
    }

    // Should process 3 times (24 / 8)
    expect(processCount).toBe(3)
  })

  test('Posture evaluation performance', () => {
    // Mock landmarks
    const mockLandmarks = Array(468).fill(null).map((_, i) => ({
      x: 0.5 + Math.sin(i) * 0.1,
      y: 0.5 + Math.cos(i) * 0.1,
      z: Math.random() * 0.1
    }))

    const startTime = performance.now()
    const result = evaluatePosture(mockLandmarks, 640, 480)
    const duration = performance.now() - startTime

    // Should complete in <10ms
    expect(duration).toBeLessThan(10)
    expect(result).toHaveProperty('pitchDegrees')
    expect(result).toHaveProperty('yawDegrees')
    expect(result).toHaveProperty('rollDegrees')
  })

  test('Memory stability', () => {
    const initialMemory = performance.memory?.usedJSHeapSize || 0
    
    // Simulate 1000 frame processing cycles
    for (let i = 0; i < 1000; i++) {
      perfMonitor.recordFrame()
      // Simulate some processing
      const data = new Array(1000).fill(0)
    }

    const finalMemory = performance.memory?.usedJSHeapSize || 0
    const memoryIncrease = finalMemory - initialMemory

    // Memory increase should be reasonable (<10MB for 1000 cycles)
    if (performance.memory) {
      expect(memoryIncrease).toBeLessThan(10 * 1024 * 1024)
    }
  })
})

describe('Vector Math Performance', () => {
  test('Face normal calculation speed', () => {
    const mockLandmarks = Array(468).fill(null).map((_, i) => ({
      x: 0.5 + Math.sin(i) * 0.1,
      y: 0.5 + Math.cos(i) * 0.1,
      z: Math.random() * 0.1
    }))

    const iterations = 1000
    const startTime = performance.now()

    for (let i = 0; i < iterations; i++) {
      evaluatePosture(mockLandmarks, 640, 480)
    }

    const duration = performance.now() - startTime
    const avgTime = duration / iterations

    // Average should be <5ms per evaluation
    expect(avgTime).toBeLessThan(5)
  })
})

