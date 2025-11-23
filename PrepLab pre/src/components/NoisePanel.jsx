import { useEffect, useState, useRef, useMemo } from 'react'
import { OptimizedAudioAnalyzer } from '../lib/optimizedAudioAnalyzer'
import { throttle } from '../lib/performanceMonitor'
import { getNoiseLabel } from '../lib/userFriendlyLabels'

export default function NoisePanel({ onNoiseChange }) {
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [noiseLabel, setNoiseLabel] = useState(null)
  const [energyLevel, setEnergyLevel] = useState(null)
  const [recommendations, setRecommendations] = useState([])
  const [focusMode, setFocusMode] = useState(false)
  const [isActive, setIsActive] = useState(false)
  const [sensitivity, setSensitivity] = useState(1.5)
  
  const audioContextRef = useRef(null)
  const analyserRef = useRef(null)
  const gainNodeRef = useRef(null)
  const oscillatorRef = useRef(null)
  const analyzerRef = useRef(null)
  const streamRef = useRef(null)

  // Load sensitivity from localStorage
  useEffect(() => {
    const saved = parseFloat(localStorage.getItem('noiseSensitivity') || '1.5')
    setSensitivity(saved)
  }, [])

  // Listen for sensitivity changes from SettingsDrawer
  useEffect(() => {
    const handleSensitivityChange = (e) => {
      const newSensitivity = parseFloat(e.detail.value)
      console.log('Sensitivity changed to:', newSensitivity)
      setSensitivity(newSensitivity)
      // Update existing analyzer immediately
      if (analyzerRef.current) {
        analyzerRef.current.setSensitivity(newSensitivity)
        console.log('Analyzer sensitivity updated to:', analyzerRef.current.sensitivity)
      }
    }

    window.addEventListener('noiseSensitivityChanged', handleSensitivityChange)
    return () => {
      window.removeEventListener('noiseSensitivityChanged', handleSensitivityChange)
    }
  }, [])

  // Initialize optimized audio analyzer with sensitivity
  useEffect(() => {
    analyzerRef.current = new OptimizedAudioAnalyzer(44100, 4096, sensitivity) // Use 4096 fftSize
  }, [sensitivity])

  // Throttle noise analysis to max 10 updates per second
  const analyzeNoise = useMemo(
    () => throttle(() => {
      if (!analyserRef.current || !analyzerRef.current) return

      const bufferLength = analyserRef.current.frequencyBinCount
      const dataArray = new Uint8Array(bufferLength)
      analyserRef.current.getByteFrequencyData(dataArray)
      
      // Log current sensitivity for debugging
      const currentSensitivity = analyzerRef.current.sensitivity
      
      const result = analyzerRef.current.analyze(dataArray)
      
      if (result) {
        // Log detection results with sensitivity
        console.log('Checking noise with sensitivity:', currentSensitivity, 'Result:', result.label, 'Energy:', result.energyLevel)
        
        setNoiseLabel(result.label)
        setEnergyLevel(result.energyLevel)
        setRecommendations(result.recommendations || [])
        setIsActive(true)
        
        if (onNoiseChange) {
          onNoiseChange(result.label)
        }
      }
    }, 100),
    [onNoiseChange]
  )

  useEffect(() => {
    // Initialize audio context
    const initAudio = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
        streamRef.current = stream
        
        const audioContext = new (window.AudioContext || window.webkitAudioContext)()
        const analyser = audioContext.createAnalyser()
        const source = audioContext.createMediaStreamSource(stream)
        
        analyser.fftSize = 4096 // Increased for higher frequency resolution
        analyser.smoothingTimeConstant = 0.3 // Reduced for more sensitivity
        source.connect(analyser)
        
        audioContextRef.current = audioContext
        analyserRef.current = analyser
        setIsAnalyzing(true)

        // Start continuous analysis (throttled)
        const analyzeLoop = () => {
          if (analyserRef.current) {
            analyzeNoise()
            requestAnimationFrame(analyzeLoop)
          }
        }
        analyzeLoop()

      } catch (error) {
        console.error('Error accessing microphone:', error)
        setIsAnalyzing(false)
        setIsActive(false)
        setNoiseLabel('unavailable')
        setRecommendations(['Microphone access denied. Please enable permissions to use noise detection.'])
      }
    }

    initAudio()

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop())
      }
      if (audioContextRef.current) {
        audioContextRef.current.close()
      }
      stopFocusMode()
      if (analyzerRef.current) {
        analyzerRef.current.reset()
      }
    }
  }, [analyzeNoise])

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
    oscillator.frequency.value = 200
    gainNode.gain.value = 0.1
    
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

  const getLabelColor = (label, level) => {
    if (level === 'Quiet') return 'text-accent2'
    if (level === 'Noticeable') return 'text-warm'
    if (level === 'Distracting' || level === 'Very Loud') return 'text-danger'
    
    const colors = {
      quiet: 'text-accent2',
      fan: 'text-warm',
      traffic: 'text-danger',
      music: 'text-warm',
      speech: 'text-danger',
      echo: 'text-danger',
      moderate: 'text-warm',
      unavailable: 'text-gray-500'
    }
    return colors[label] || 'text-gray-600'
  }

  return (
    <div className="bg-white rounded-lg p-4 card-elevation">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold">Noise Detection</h3>
        {isActive && (
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-accent2 rounded-full animate-pulse" />
            <span className="text-xs text-gray-500">Active</span>
          </div>
        )}
      </div>

      {noiseLabel ? (
        <>
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600">Environment</span>
              <span className={`text-lg font-semibold ${getLabelColor(noiseLabel, energyLevel)}`}>
                {getNoiseLabel(noiseLabel)}
              </span>
            </div>
            {energyLevel && (
              <div className="flex items-center justify-between mt-1">
                <span className="text-xs text-gray-500">Level</span>
                <span className={`text-sm font-medium ${getLabelColor(noiseLabel, energyLevel)}`}>
                  {energyLevel}
                </span>
              </div>
            )}
          </div>

          {recommendations.length > 0 && (
            <div className="space-y-2 mb-4">
              {recommendations.map((rec, idx) => (
                <p key={idx} className="text-sm text-gray-700">{rec}</p>
              ))}
            </div>
          )}

          {noiseLabel !== 'unavailable' && (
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
          )}
        </>
      ) : (
        <div className="text-center py-4">
          <p className="text-sm text-gray-500 mb-2">
            {isAnalyzing ? 'Analyzing audio...' : 'Requesting microphone access...'}
          </p>
          {!isAnalyzing && (
            <p className="text-xs text-gray-400">Please allow microphone access when prompted</p>
          )}
        </div>
      )}
    </div>
  )
}
