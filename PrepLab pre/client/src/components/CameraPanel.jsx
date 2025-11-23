import { useEffect, useRef, useState, useCallback } from 'react'
import { drawConnectors, drawLandmarks } from '@mediapipe/drawing_utils'
import { FACEMESH_TESSELATION } from '@mediapipe/face_mesh'
import { PerformanceMonitor } from '../lib/performanceMonitor'
import { downscaleForAnalysis } from '../lib/optimizedImageProcessing'

export default function CameraPanel({ onFrame, onVideoReady }) {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const workerRef = useRef(null)
  const [isStreaming, setIsStreaming] = useState(false)
  const [hasPermission, setHasPermission] = useState(false)
  const [error, setError] = useState(null)
  const [fps, setFps] = useState(0)
  const frameCallbackRef = useRef(null)
  const perfMonitorRef = useRef(new PerformanceMonitor())
  const lastFrameTimeRef = useRef(0)

  // Initialize WebWorker for MediaPipe processing
  useEffect(() => {
    // Note: In production, use proper worker import
    // For now, we'll use inline worker or fallback to main thread
    try {
      const workerCode = `
        // WebWorker code would be loaded from mediapipeWorker.js
        // For now, we'll process on main thread but optimize
      `
      // workerRef.current = new Worker(new URL('../workers/mediapipeWorker.js', import.meta.url), { type: 'module' })
      // workerRef.current.onmessage = (e) => {
      //   if (e.data.type === 'results') {
      //     handleWorkerResults(e.data.data)
      //   }
      // }
    } catch (err) {
      console.warn('WebWorker not available, using optimized main thread processing')
    }

    return () => {
      if (workerRef.current) {
        workerRef.current.terminate()
      }
      if (frameCallbackRef.current && videoRef.current) {
        videoRef.current.cancelVideoFrameCallback(frameCallbackRef.current)
      }
    }
  }, [])

  // Handle frame processing with requestVideoFrameCallback (best performance)
  const processFrame = useCallback(() => {
    if (!videoRef.current || !canvasRef.current || !isStreaming) return

    const video = videoRef.current
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')

    // Update canvas size to match video
    if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
      canvas.width = video.videoWidth || 640
      canvas.height = video.videoHeight || 480
    }

    // Draw video frame
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)

    // Get image data for processing (downscaled for performance)
    const fullImageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
    const downscaledImageData = downscaleForAnalysis(fullImageData, 256)

    // Process frame (would normally go to worker)
    // For now, we'll call onFrame with video frame
    // MediaPipe processing will be handled separately

    // Update performance metrics
    const perf = perfMonitorRef.current.recordFrame()
    setFps(perf.fps)

    // Call onFrame callback (debounced by parent component)
    if (onFrame && video.readyState === video.HAVE_ENOUGH_DATA) {
      onFrame({
        image: video,
        imageData: fullImageData,
        timestamp: performance.now(),
        fps: perf.fps
      })
    }

    // Schedule next frame using requestVideoFrameCallback (best performance)
    if (video.requestVideoFrameCallback) {
      frameCallbackRef.current = video.requestVideoFrameCallback(processFrame)
    } else {
      // Fallback to requestAnimationFrame
      requestAnimationFrame(processFrame)
    }
  }, [isStreaming, onFrame])

  useEffect(() => {
    let stream = null

    const initCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { 
            width: { ideal: 640 },
            height: { ideal: 480 },
            frameRate: { ideal: 30 }
          },
          audio: true
        })
        
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          setHasPermission(true)
          
          // Wait for video to be ready
          videoRef.current.addEventListener('loadedmetadata', () => {
            setIsStreaming(true)
            // Notify parent component that video is ready
            if (onVideoReady) {
              onVideoReady(videoRef.current)
            }
            // Start frame processing loop
            if (videoRef.current.requestVideoFrameCallback) {
              frameCallbackRef.current = videoRef.current.requestVideoFrameCallback(processFrame)
            } else {
              // Fallback
              const processLoop = () => {
                processFrame()
                requestAnimationFrame(processLoop)
              }
              processLoop()
            }
          }, { once: true })
        }

      } catch (err) {
        console.error('Error accessing camera:', err)
        setError(err.message)
        setHasPermission(false)
      }
    }

    initCamera()

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop())
      }
      if (frameCallbackRef.current && videoRef.current) {
        videoRef.current.cancelVideoFrameCallback(frameCallbackRef.current)
      }
    }
  }, [processFrame])

  // Draw landmarks overlay (called from parent when landmarks are available)
  const drawLandmarksOverlay = useCallback((landmarks) => {
    if (!canvasRef.current || !landmarks) return

    const ctx = canvasRef.current.getContext('2d')
    ctx.save()
    
    // Draw face mesh
    drawConnectors(ctx, landmarks, FACEMESH_TESSELATION, {
      color: '#C0C0C070',
      lineWidth: 1
    })
    
    // Draw key landmarks
    drawLandmarks(ctx, landmarks, {
      color: '#FF3030',
      radius: 2
    })
    
    ctx.restore()
  }, [])

  // Expose draw function via ref (for parent components)
  useEffect(() => {
    if (canvasRef.current) {
      canvasRef.current.drawLandmarks = drawLandmarksOverlay
    }
  }, [drawLandmarksOverlay])

  if (error) {
    return (
      <div className="bg-white rounded-lg p-6 card-elevation">
        <div className="text-center">
          <p className="text-danger mb-4">Camera access denied or unavailable</p>
          <p className="text-sm text-gray-600 mb-4">
            Please enable camera permissions in your browser settings to continue.
          </p>
          <p className="text-sm text-gray-500">
            You can still use audio-only features for noise detection and vocal warmups.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg p-4 card-elevation">
      <div className="relative">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full rounded-lg bg-gray-900"
          style={{ display: isStreaming ? 'block' : 'none' }}
          aria-label="Camera preview"
        />
        <canvas
          ref={canvasRef}
          className="absolute top-0 left-0 w-full h-full rounded-lg pointer-events-none"
          style={{ display: isStreaming ? 'block' : 'none' }}
        />
        {isStreaming && fps > 0 && (
          <div className="absolute top-2 right-2 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded">
            {fps} FPS
          </div>
        )}
        {!isStreaming && (
          <div className="w-full aspect-video bg-gray-900 rounded-lg flex items-center justify-center">
            <p className="text-white">Initializing camera...</p>
          </div>
        )}
      </div>

      <div className="mt-4 flex gap-2 items-center justify-between">
        <div className="text-xs text-gray-500">
          {isStreaming ? 'Camera active' : 'Waiting for camera...'}
        </div>
        <button
          className="px-4 py-2 bg-accent1 text-white rounded-lg text-sm hover:bg-opacity-90 transition-colors"
          onClick={() => {
            perfMonitorRef.current.reset()
          }}
        >
          Reset Stats
        </button>
      </div>
    </div>
  )
}
