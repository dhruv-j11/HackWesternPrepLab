import { useEffect, useState, useRef, useMemo } from 'react'
import { OptimizedAudioAnalyzer } from '../lib/optimizedAudioAnalyzer'
import { throttle } from '../lib/performanceMonitor'

export default function NoisePanel({ onNoiseChange }) {
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [noiseLabel, setNoiseLabel] = useState(null)
  const [confidence, setConfidence] = useState(null)
  const [recommendations, setRecommendations] = useState([])
  const [focusMode, setFocusMode] = useState(false)
  const audioContextRef = useRef(null)
  const analyserRef = useRef(null)
  const gainNodeRef = useRef(null)
  const oscillatorRef = useRef(null)
  const analyzerRef = useRef(null)

  // Initialize optimized audio analyzer
  useEffect(() => {
    analyzerRef.current = new OptimizedAudioAnalyzer(44100, 2048)
  }, [])

  // Throttle noise analysis to max 10 updates per second
  const analyzeNoise = useMemo(
    () => throttle(() => {
      if (!analyserRef.current) return

      const bufferLength = analyserRef.current.frequencyBinCount
      const dataArray = new Uint8Array(bufferLength)
      analyserRef.current.getByteFrequencyData(dataArray)
      
      const result = analyzerRef.current.analyze(dataArray)
      
      if (result) {
        setNoiseLabel(result.label)
        setConfidence(result.confidence)
        setRecommendations(result.recommendations || [])
        
        if (onNoiseChange) {
          onNoiseChange(result.label)
        }
      }
    }, 100), // Max 10 updates per second
    [onNoiseChange]
  )

  useEffect(() => {
    // Initialize audio context
    const initAudio = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
        const audioContext = new (window.AudioContext || window.webkitAudioContext)()
        const analyser = audioContext.createAnalyser()
        const source = audioContext.createMediaStreamSource(stream)
        
        analyser.fftSize = 2048
        analyser.smoothingTimeConstant = 0.8
        source.connect(analyser)
        
        audioContextRef.current = audioContext
        analyserRef.current = analyser
        setIsAnalyzing(true)

        // Start continuous analysis (throttled)
        const analyzeLoop = () => {
          analyzeNoise()
          requestAnimationFrame(analyzeLoop)
        }
        analyzeLoop()

      } catch (error) {
        console.error('Error accessing microphone:', error)
        setIsAnalyzing(false)
      }
    }

    initAudio()

    return () => {
      if (audioContextRef.current) {
        audioContextRef.current.close()
      }
      stopFocusMode()
      if (analyzerRef.current) {
        analyzerRef.current.reset()
      }
    }
  }, [analyzeNoise])

  const classifyNoise = async (audioBlob) => {
    setIsAnalyzing(true)
    try {
      const formData = new FormData()
      formData.append('audio', audioBlob)

      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8787'
      const response = await fetch(`${apiUrl}/api/classify-noise`, {
        method: 'POST',
        body: formData
      })

      if (response.ok) {
        const data = await response.json()
        setNoiseLabel(data.label)
        setConfidence(data.confidence)
      } else {
        // Fallback to local classification
        const bufferLength = analyserRef.current?.frequencyBinCount || 1024
        const dataArray = new Uint8Array(bufferLength)
        if (analyserRef.current) {
          analyserRef.current.getByteFrequencyData(dataArray)
          const result = analyzerRef.current.analyze(dataArray)
          if (result) {
            setNoiseLabel(result.label)
            setConfidence(result.confidence)
          }
        }
      }
    } catch (error) {
      console.error('Error classifying noise:', error)
    } finally {
      setIsAnalyzing(false)
    }
  }

  const toggleFocusMode = () => {
    if (focusMode) {
      stopFocusMode()
    } else {
      startFocusMode()
    }
    setFocusMode(!focusMode)
  }

  const startFocusMode = () => {
    if (!audioContextRef.current) return

    const oscillator = audioContextRef.current.createOscillator()
    const gainNode = audioContextRef.current.createGain()
    
    oscillator.type = 'sine'
    oscillator.frequency.value = 200 // Soft tone
    gainNode.gain.value = 0.1 // Low volume
    
    oscillator.connect(gainNode)
    gainNode.connect(audioContextRef.current.destination)
    
    oscillator.start()
    oscillatorRef.current = oscillator
    gainNodeRef.current = gainNode
  }

  const stopFocusMode = () => {
    if (oscillatorRef.current) {
      oscillatorRef.current.stop()
      oscillatorRef.current = null
    }
  }

  const getLabelColor = (label) => {
    const colors = {
      quiet: 'text-accent2',
      fan: 'text-warm',
      traffic: 'text-danger',
      music: 'text-warm',
      speech: 'text-danger',
      echo: 'text-danger',
      moderate: 'text-warm'
    }
    return colors[label] || 'text-gray-600'
  }

  return (
    <div className="bg-white rounded-lg p-4 card-elevation">
      <h3 className="font-semibold mb-3">Noise Detection</h3>

      {noiseLabel ? (
        <>
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600">Environment</span>
              <span className={`text-lg font-semibold ${getLabelColor(noiseLabel)} capitalize`}>
                {noiseLabel}
              </span>
            </div>
            {confidence !== null && (
              <p className="text-xs text-gray-500">Confidence: {Math.round(confidence * 100)}%</p>
            )}
          </div>

          {recommendations.length > 0 && (
            <div className="space-y-2 mb-4">
              {recommendations.map((rec, idx) => (
                <p key={idx} className="text-sm text-gray-700">{rec}</p>
              ))}
            </div>
          )}

          <button
            onClick={toggleFocusMode}
            className={`w-full px-4 py-2 rounded-lg text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-accent1 ${
              focusMode
                ? 'bg-accent2 text-white hover:bg-opacity-90'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {focusMode ? 'Stop Focus Mode' : 'Start Focus Mode'}
          </button>
        </>
      ) : (
        <p className="text-sm text-gray-500">
          {isAnalyzing ? 'Analyzing audio...' : 'Listening for noise...'}
        </p>
      )}
    </div>
  )
}
