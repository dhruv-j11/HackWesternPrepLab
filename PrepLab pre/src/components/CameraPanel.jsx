import { useEffect, useRef, useState, useCallback } from 'react'
import { FaceMesh } from '@mediapipe/face_mesh'
import { Camera } from '@mediapipe/camera_utils'
import { drawConnectors, drawLandmarks } from '@mediapipe/drawing_utils'
import { FACEMESH_TESSELATION } from '@mediapipe/face_mesh'
import { PerformanceMonitor } from '../lib/performanceMonitor'
import '../styles/layout.css'

const FIXED_WIDTH = 640
const FIXED_HEIGHT = 480

export default function CameraPanel({ onFrame, onVideoReady }) {
  const [isStreaming, setIsStreaming] = useState(false)
  const [hasPermission, setHasPermission] = useState(false)
  const [error, setError] = useState(null)
  const [fps, setFps] = useState(0)
  const [faceDetected, setFaceDetected] = useState(false)
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const containerRef = useRef(null)
  const perfMonitorRef = useRef(new PerformanceMonitor())
  const faceMeshRef = useRef(null)
  const cameraRef = useRef(null)
  const resizeObserverRef = useRef(null)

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
          if (canvasRef.current && videoRef.current && containerRef.current) {
            const ctx = canvasRef.current.getContext('2d')
            const container = containerRef.current
            
            // Set canvas size to match container (fixed)
            if (canvasRef.current.width !== container.clientWidth || 
                canvasRef.current.height !== container.clientHeight) {
              canvasRef.current.width = container.clientWidth
              canvasRef.current.height = container.clientHeight
            }
            
            ctx.save()
            ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height)
            
            // Draw video frame scaled to container (canvas replaces video element)
            if (results.image) {
              ctx.drawImage(results.image, 0, 0, canvasRef.current.width, canvasRef.current.height)
            }

            if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
              setFaceDetected(true)
              
              // Scale landmarks to canvas size
              const scaleX = canvasRef.current.width / (results.image?.width || FIXED_WIDTH)
              const scaleY = canvasRef.current.height / (results.image?.height || FIXED_HEIGHT)
              
              // Draw face mesh
              for (const landmarks of results.multiFaceLandmarks) {
                const scaledLandmarks = landmarks.map(lm => ({
                  x: lm.x * canvasRef.current.width,
                  y: lm.y * canvasRef.current.height
                }))
                
                drawConnectors(ctx, scaledLandmarks, FACEMESH_TESSELATION, {
                  color: '#C0C0C070',
                  lineWidth: 1
                })
                drawLandmarks(ctx, scaledLandmarks, {
                  color: '#FF3030',
                  radius: 1
                })
              }

              // Call onFrame callback with face data
              if (onFrame) {
                onFrame({
                  landmarks: results.multiFaceLandmarks[0],
                  image: results.image,
                  imageData: null,
                  imageWidth: results.image?.width || FIXED_WIDTH,
                  imageHeight: results.image?.height || FIXED_HEIGHT,
                  timestamp: performance.now(),
                  frameNumber: Date.now() % 1000
                })
              }
            } else {
              setFaceDetected(false)
            }
            ctx.restore()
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
      if (resizeObserverRef.current) {
        resizeObserverRef.current.disconnect()
      }
    }
  }, [onFrame])

  // Handle container resize (debounced)
  useEffect(() => {
    if (!containerRef.current) return

    const handleResize = () => {
      // Container size is fixed by CSS, just ensure canvas matches
      if (canvasRef.current && containerRef.current) {
        const container = containerRef.current
        canvasRef.current.width = container.clientWidth
        canvasRef.current.height = container.clientHeight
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

  useEffect(() => {
    let stream = null

    const initCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { 
            width: { ideal: FIXED_WIDTH },
            height: { ideal: FIXED_HEIGHT },
            frameRate: { ideal: 30 }
          },
          audio: true
        })
        
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          setHasPermission(true)
          
          videoRef.current.addEventListener('loadedmetadata', () => {
            setIsStreaming(true)
            
            // Initialize MediaPipe Camera
            if (faceMeshRef.current && videoRef.current) {
              const camera = new Camera(videoRef.current, {
                onFrame: async () => {
                  if (videoRef.current && faceMeshRef.current) {
                    await faceMeshRef.current.send({ image: videoRef.current })
                  }
                },
                width: FIXED_WIDTH,
                height: FIXED_HEIGHT
              })
              camera.start()
              cameraRef.current = camera
            }

            if (onVideoReady) {
              onVideoReady(videoRef.current)
            }

            // Update performance metrics
            const updateFPS = () => {
              const perf = perfMonitorRef.current.recordFrame()
              setFps(perf.fps)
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
      <div className="bg-white rounded-lg p-6 card-elevation">
        <div className="text-center">
          <p className="text-danger mb-4">Camera access denied or unavailable</p>
          <p className="text-sm text-gray-600 mb-4">
            Please enable camera permissions in your browser settings to continue.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg p-4 card-elevation camera-container">
      <div 
        ref={containerRef}
        className="camera-card"
      >
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="camera-video"
          style={{ 
            display: 'none' // Video is hidden - canvas draws the frame instead
          }}
          aria-label="Camera preview"
        />
        <canvas
          ref={canvasRef}
          className="camera-overlay"
          style={{ display: isStreaming ? 'block' : 'none', zIndex: 10 }}
        />
        {isStreaming && (
          <div className="absolute top-2 right-2 flex items-center gap-2 z-10">
            {faceDetected && (
              <div className="bg-accent2 text-white text-xs px-2 py-1 rounded flex items-center gap-1">
                <div className="w-2 h-2 bg-white rounded-full" />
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
          <div className="absolute inset-0 flex items-center justify-center">
            <p className="text-white">Initializing camera...</p>
          </div>
        )}
      </div>

      <div className="mt-4 flex gap-2 items-center justify-between">
        <div className="text-xs text-gray-500">
          {isStreaming ? (faceDetected ? 'Face tracking active' : 'Waiting for face...') : 'Waiting for camera...'}
        </div>
      </div>
    </div>
  )
}
