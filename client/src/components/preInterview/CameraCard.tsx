import { useEffect, useRef, useState } from 'react'
import { FaceMesh } from '@mediapipe/face_mesh'
import { Camera } from '@mediapipe/camera_utils'
import { drawConnectors, drawLandmarks } from '@mediapipe/drawing_utils'
import { FACEMESH_TESSELATION } from '@mediapipe/face_mesh'
import { PerformanceMonitor } from '../../lib/performanceMonitor'
import '../../styles/layout.css'

/**
 * Camera Card Component - Simple Face Detection with Red Grid Overlay
 * - Uses native webcam aspect ratio (no stretching)
 * - Shows face detection with simple red overlay
 * - Fixed 16:9 container with letterboxing
 */
interface CameraCardProps {
  onFrame?: (data: any) => void
  onVideoReady?: (video: HTMLVideoElement) => void
}

export default function CameraCard({ onFrame, onVideoReady }: CameraCardProps) {
  const [isStreaming, setIsStreaming] = useState(false)
  const [hasPermission, setHasPermission] = useState(false)
  const [error, setError] = useState(null)
  const [fps, setFps] = useState(0)
  const fpsRef = useRef(0)
  const [faceDetected, setFaceDetected] = useState(false)
  
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const heatmapCanvasRef = useRef(null)
  const containerRef = useRef(null)
  const perfMonitorRef = useRef(new PerformanceMonitor())
  const faceMeshRef = useRef(null)
  const cameraRef = useRef(null)
  const resizeObserverRef = useRef(null)
  const lastLandmarksRef = useRef(null)
  const stabilityHistoryRef = useRef([])

  // Initialize MediaPipe FaceMesh
  useEffect(() => {
    const initFaceMesh = () => {
      try {
        const faceMesh = new FaceMesh({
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
          if (!canvasRef.current || !videoRef.current || !containerRef.current) return

          const ctx = canvasRef.current.getContext('2d')
          const video = videoRef.current
          const container = containerRef.current

          // Set canvas size to match container
          if (canvasRef.current.width !== container.clientWidth || 
              canvasRef.current.height !== container.clientHeight) {
            canvasRef.current.width = container.clientWidth
            canvasRef.current.height = container.clientHeight
          }

          ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height)

          // Calculate video display area (accounting for object-fit: contain)
          const containerWidth = container.clientWidth
          const containerHeight = container.clientHeight
          const videoWidth = video.videoWidth || 640
          const videoHeight = video.videoHeight || 480
          
          const containerAspect = containerWidth / containerHeight
          const videoAspect = videoWidth / videoHeight
          
          let displayWidth, displayHeight, offsetX, offsetY
          
          if (videoAspect > containerAspect) {
            // Video is wider - fit to width, letterbox top/bottom
            displayWidth = containerWidth
            displayHeight = containerWidth / videoAspect
            offsetX = 0
            offsetY = (containerHeight - displayHeight) / 2
          } else {
            // Video is taller - fit to height, letterbox left/right
            displayWidth = containerHeight * videoAspect
            displayHeight = containerHeight
            offsetX = (containerWidth - displayWidth) / 2
            offsetY = 0
          }

          // Handle face detection
          if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
            setFaceDetected(true)
            const landmarks = results.multiFaceLandmarks[0]

            // Scale landmarks to match actual video display area
            // Mirror x-coordinates to match the mirrored video (scaleX(-1))
            const scaledLandmarks = landmarks.map(lm => {
              const originalX = (lm.x * displayWidth) + offsetX
              // Mirror horizontally: flip x-coordinate within the display area
              // Formula: mirroredX = min + max - x = offsetX + (offsetX + displayWidth) - originalX
              const mirroredX = 2 * offsetX + displayWidth - originalX
              return {
                x: mirroredX,
                y: (lm.y * displayHeight) + offsetY,
                z: lm.z || 0
              }
            })

            // Draw simple face mesh connectors
            drawConnectors(ctx, scaledLandmarks, FACEMESH_TESSELATION, {
              color: '#C0C0C070',
              lineWidth: 1
            })
            drawLandmarks(ctx, scaledLandmarks, {
              color: '#FF3030',
              radius: 1.5
            })

            // Calculate face stability for red grid overlay
            let qualityScore = 1.0
            if (lastLandmarksRef.current) {
              let totalDisplacement = 0
              let count = 0
              for (let i = 0; i < Math.min(landmarks.length, lastLandmarksRef.current.length); i++) {
                const dx = landmarks[i].x - lastLandmarksRef.current[i].x
                const dy = landmarks[i].y - lastLandmarksRef.current[i].y
                totalDisplacement += Math.sqrt(dx * dx + dy * dy)
                count++
              }
              const avgDisplacement = count > 0 ? totalDisplacement / count : 0
              
              // Store in history
              stabilityHistoryRef.current.push(avgDisplacement)
              if (stabilityHistoryRef.current.length > 10) {
                stabilityHistoryRef.current.shift()
              }
              
              // Quality score: lower displacement = higher quality
              qualityScore = Math.max(0, Math.min(1, 1 - (avgDisplacement * 20)))
            }
            lastLandmarksRef.current = landmarks.map(lm => ({ x: lm.x, y: lm.y, z: lm.z || 0 }))

            // Draw red grid overlay on heatmap canvas
            if (heatmapCanvasRef.current) {
              const heatmapCtx = heatmapCanvasRef.current.getContext('2d')
              
              // Ensure heatmap canvas size matches container
              if (heatmapCanvasRef.current.width !== containerWidth || 
                  heatmapCanvasRef.current.height !== containerHeight) {
                heatmapCanvasRef.current.width = containerWidth
                heatmapCanvasRef.current.height = containerHeight
              }

              heatmapCtx.clearRect(0, 0, heatmapCanvasRef.current.width, heatmapCanvasRef.current.height)

              // Calculate face bounds
              let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
              scaledLandmarks.forEach(lm => {
                minX = Math.min(minX, lm.x)
                minY = Math.min(minY, lm.y)
                maxX = Math.max(maxX, lm.x)
                maxY = Math.max(maxY, lm.y)
              })

              const faceWidth = maxX - minX
              const faceHeight = maxY - minY
              const centerX = (minX + maxX) / 2
              const centerY = (minY + maxY) / 2

              // Draw red grid overlay - opacity based on quality (poor = more red)
              const opacity = Math.max(0.2, Math.min(0.4, (1 - qualityScore) * 0.4))
              heatmapCtx.fillStyle = `rgba(255, 0, 0, ${opacity})`
              
              // Draw grid pattern over face region
              const gridSize = 20
              heatmapCtx.strokeStyle = `rgba(255, 50, 50, ${opacity * 0.6})`
              heatmapCtx.lineWidth = 1

              // Fill face region with semi-transparent red
              heatmapCtx.fillRect(minX, minY, faceWidth, faceHeight)

              // Draw grid lines
              for (let x = minX; x <= maxX; x += gridSize) {
                heatmapCtx.beginPath()
                heatmapCtx.moveTo(x, minY)
                heatmapCtx.lineTo(x, maxY)
                heatmapCtx.stroke()
              }
              for (let y = minY; y <= maxY; y += gridSize) {
                heatmapCtx.beginPath()
                heatmapCtx.moveTo(minX, y)
                heatmapCtx.lineTo(maxX, y)
                heatmapCtx.stroke()
              }
            }

            // Call onFrame callback
            if (onFrame) {
              onFrame({
                landmarks: landmarks,
                image: results.image,
                imageData: null,
                imageWidth: videoWidth,
                imageHeight: videoHeight,
                timestamp: performance.now(),
                frameNumber: Date.now() % 1000
              })
            }
          } else {
            setFaceDetected(false)
            lastLandmarksRef.current = null
            
            // Clear heatmap canvas
            if (heatmapCanvasRef.current) {
              const heatmapCtx = heatmapCanvasRef.current.getContext('2d')
              heatmapCtx.clearRect(0, 0, heatmapCanvasRef.current.width, heatmapCanvasRef.current.height)
            }
          }
        })

        faceMeshRef.current = faceMesh
      } catch (err) {
        console.error('FaceMesh initialization error:', err)
        setError('Face detection unavailable')
      }
    }

    initFaceMesh()

    return () => {
      if (cameraRef.current) {
        cameraRef.current.stop()
      }
      if (faceMeshRef.current) {
        faceMeshRef.current.close()
      }
    }
  }, [onFrame])

  // Handle container resize
  useEffect(() => {
    if (!containerRef.current) return

    const handleResize = () => {
      if (canvasRef.current && containerRef.current) {
        const container = containerRef.current
        canvasRef.current.width = container.clientWidth
        canvasRef.current.height = container.clientHeight
      }
      if (heatmapCanvasRef.current && containerRef.current) {
        const container = containerRef.current
        heatmapCanvasRef.current.width = container.clientWidth
        heatmapCanvasRef.current.height = container.clientHeight
      }
    }

    // Debounce resize
    let timeoutId
    const debouncedResize = () => {
      clearTimeout(timeoutId)
      timeoutId = setTimeout(handleResize, 100)
    }

    resizeObserverRef.current = new ResizeObserver(debouncedResize)
    resizeObserverRef.current.observe(containerRef.current)

    return () => {
      if (resizeObserverRef.current) {
        resizeObserverRef.current.disconnect()
      }
      clearTimeout(timeoutId)
    }
  }, [])

  // Initialize camera stream
  useEffect(() => {
    let stream = null

    const initCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { 
            frameRate: { ideal: 30 }
            // Use native webcam resolution
          },
          audio: true
        })
        
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          setHasPermission(true)
          
          videoRef.current.addEventListener('loadedmetadata', () => {
            const videoTrack = stream.getVideoTracks()[0]
            const settings = videoTrack.getSettings()
            console.log('Webcam native resolution:', settings.width, 'x', settings.height)
            
            setIsStreaming(true)
            
            // Initialize MediaPipe Camera with actual video dimensions
            if (faceMeshRef.current && videoRef.current) {
              const actualWidth = videoRef.current.videoWidth || settings.width || 640
              const actualHeight = videoRef.current.videoHeight || settings.height || 480
              
              const camera = new Camera(videoRef.current, {
                onFrame: async () => {
                  if (videoRef.current && faceMeshRef.current) {
                    await faceMeshRef.current.send({ image: videoRef.current })
                  }
                },
                width: actualWidth,
                height: actualHeight
              })
              camera.start()
              cameraRef.current = camera
            }

            if (onVideoReady) {
              onVideoReady(videoRef.current)
            }

            // Update performance metrics (capped at 60 FPS)
            const updateFPS = () => {
              const perf = perfMonitorRef.current.recordFrame()
              fpsRef.current = Math.min(60, perf.fps) // Cap at 60 FPS
              setFps(fpsRef.current)
              requestAnimationFrame(updateFPS)
            }
            updateFPS()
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
      if (cameraRef.current) {
        cameraRef.current.stop()
      }
    }
  }, [onVideoReady])

  if (error) {
    return (
      <div className="card p-6">
        <div className="text-center">
          <p className="text-black/80 mb-4">Camera access denied or unavailable</p>
          <p className="text-sm text-black/60 mb-4">
            Please enable camera permissions in your browser settings to continue.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="card p-4 camera-container">
      <div 
        ref={containerRef}
        className="camera-card"
      >
        {/* Video element - uses native aspect ratio with object-fit: contain */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="camera-video"
          style={{ 
            display: isStreaming ? 'block' : 'none',
            transform: 'scaleX(-1)' // Mirrored (like a mirror)
          }}
          aria-label="Camera preview"
        />
        
        {/* Face mesh overlay canvas */}
        <canvas
          ref={canvasRef}
          className="camera-overlay"
          style={{ 
            display: isStreaming ? 'block' : 'none', 
            visibility: isStreaming ? 'visible' : 'hidden',
            zIndex: 10,
            pointerEvents: 'none'
          }}
        />
        
        {/* Red grid overlay canvas - shows face detection quality */}
        <canvas
          ref={heatmapCanvasRef}
          className="camera-overlay"
          style={{ 
            display: (isStreaming && faceDetected) ? 'block' : 'none', 
            visibility: (isStreaming && faceDetected) ? 'visible' : 'hidden',
            zIndex: 11,
            pointerEvents: 'none'
          }}
        />
        
        {/* Status indicators */}
        {isStreaming && (
          <div className="absolute top-2 right-2 flex items-center gap-2 z-20">
            {faceDetected && (
              <div className="bg-black text-white text-xs px-2 py-1 rounded flex items-center gap-1">
                <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                <span>Face Detected</span>
              </div>
            )}
            {fps > 0 && (
              <div className="bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded">
                {Math.round(fps)} FPS
              </div>
            )}
          </div>
        )}
        
        {!isStreaming && (
          <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 rounded-lg">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-2"></div>
              <p className="text-white text-sm">Initializing camera...</p>
            </div>
          </div>
        )}
      </div>

      {/* Status text below camera */}
      <div className="mt-4 flex gap-2 items-center justify-between">
        <div className="text-xs text-black/50">
          {isStreaming 
            ? (faceDetected 
                ? '✓ Face tracking active' 
                : 'Waiting for face detection...') 
            : 'Waiting for camera permission...'}
        </div>
      </div>
    </div>
  )
}
