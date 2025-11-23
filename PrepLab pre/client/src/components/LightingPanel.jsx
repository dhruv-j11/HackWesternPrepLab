import { useEffect, useState, useRef, useMemo } from 'react'
import { WebGLHistogram, BatchProcessor } from '../lib/optimizedImageProcessing'
import { throttle } from '../lib/performanceMonitor'

export default function LightingPanel({ onBacklightClick, onScoreChange, videoElement }) {
  const [lightingScore, setLightingScore] = useState(null)
  const [recommendations, setRecommendations] = useState([])
  const [histogram, setHistogram] = useState(null)
  const canvasRef = useRef(null)
  const histogramProcessorRef = useRef(null)
  const batchProcessorRef = useRef(null)

  // Initialize histogram processor (WebGL-accelerated)
  useEffect(() => {
    histogramProcessorRef.current = new WebGLHistogram()
    
    // Batch process histogram every 8 frames for performance
    batchProcessorRef.current = new BatchProcessor((imageData) => {
      return histogramProcessorRef.current.calculate(imageData)
    }, 8)

    return () => {
      // Cleanup if needed
    }
  }, [])

  // Throttle lighting analysis to max 10 updates per second
  const analyzeLighting = useMemo(
    () => throttle(() => {
      if (!videoElement || !canvasRef.current) return

      const video = videoElement
      const canvas = canvasRef.current
      const ctx = canvas.getContext('2d')

      // Set canvas size to match video
      if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
        canvas.width = video.videoWidth || 640
        canvas.height = video.videoHeight || 480
      }

      // Draw current video frame
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)

      // Process histogram (batched for performance)
      const histResult = batchProcessorRef.current.process(imageData)
      
      if (histResult) {
        setHistogram(histResult)
        
        const meanBrightness = histResult.mean
        const stdDev = histResult.stdDev

        // Calculate score using proper formula (no hardcoded thresholds)
        // Score = (brightness_score * 0.6) + (contrast_score * 0.4)
        const brightnessScore = Math.min(100, Math.max(0, (meanBrightness / 255) * 100))
        const contrastScore = Math.min(100, Math.max(0, (stdDev / 80) * 100)) // Normalize to 80 stdDev = 100%
        
        const score = Math.round(brightnessScore * 0.6 + contrastScore * 0.4)
        setLightingScore(score)

        // Generate dynamic recommendations based on actual values
        const recs = []
        
        if (meanBrightness < 100) {
          const deficit = 100 - meanBrightness
          recs.push(`Increase lighting by ~${Math.round(deficit * 0.5)}% - current: ${Math.round(meanBrightness)}/255`)
        } else if (meanBrightness > 220) {
          recs.push(`Reduce lighting - overexposed at ${Math.round(meanBrightness)}/255`)
        } else if (meanBrightness >= 120 && meanBrightness <= 200) {
          recs.push('✓ Brightness is optimal')
        }

        if (stdDev < 30) {
          recs.push(`Low contrast detected (${Math.round(stdDev)}) - adjust lighting angle or add fill light`)
        } else if (stdDev >= 40) {
          recs.push('✓ Contrast is good')
        }

        // Color temperature analysis (if histogram shows color channels)
        if (histResult.min < 50 && histResult.max > 200) {
          recs.push('Wide dynamic range detected - consider using backlight for fill')
        }

        setRecommendations(recs)
        
        if (onScoreChange) {
          onScoreChange(score)
        }
      }
    }, 100), // Max 10 updates per second
    [videoElement, onScoreChange]
  )

  // Run analysis when video is available
  useEffect(() => {
    if (!videoElement) return

    const interval = setInterval(analyzeLighting, 200) // Check every 200ms
    return () => clearInterval(interval)
  }, [videoElement, analyzeLighting])

  const getScoreColor = (score) => {
    if (score >= 70) return 'text-accent2'
    if (score >= 40) return 'text-warm'
    return 'text-danger'
  }

  return (
    <div className="bg-white rounded-lg p-4 card-elevation">
      <h3 className="font-semibold mb-3">Lighting Analysis</h3>
      
      {lightingScore !== null ? (
        <>
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600">Score</span>
              <span className={`text-2xl font-bold ${getScoreColor(lightingScore)}`}>
                {lightingScore}/100
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className={`h-2 rounded-full transition-all duration-300 ${
                  lightingScore >= 70 ? 'bg-accent2' : lightingScore >= 40 ? 'bg-warm' : 'bg-danger'
                }`}
                style={{ width: `${lightingScore}%` }}
              />
            </div>
            {histogram && (
              <div className="mt-2 text-xs text-gray-500">
                Mean: {Math.round(histogram.mean)} | StdDev: {Math.round(histogram.stdDev)} | Range: {histogram.min}-{histogram.max}
              </div>
            )}
          </div>

          <div className="space-y-2 mb-4">
            {recommendations.map((rec, idx) => (
              <p key={idx} className="text-sm text-gray-700">{rec}</p>
            ))}
          </div>

          <button
            onClick={onBacklightClick}
            className="w-full px-4 py-2 bg-accent1 text-white rounded-lg text-sm hover:bg-opacity-90 transition-colors focus:outline-none focus:ring-2 focus:ring-accent1"
          >
            Use Screen Backlight
          </button>
        </>
      ) : (
        <p className="text-sm text-gray-500">Analyzing lighting...</p>
      )}

      <canvas ref={canvasRef} className="hidden" />
    </div>
  )
}
