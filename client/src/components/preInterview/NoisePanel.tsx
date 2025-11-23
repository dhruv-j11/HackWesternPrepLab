import { useEffect, useState, useRef, useMemo } from 'react'
import { OptimizedAudioAnalyzer } from '../../lib/optimizedAudioAnalyzer'
import { throttle } from '../../lib/performanceMonitor'
import { getNoiseLabel } from '../../lib/userFriendlyLabels'

interface NoisePanelProps {
  onNoiseChange?: (label: string) => void
}

export default function NoisePanel({ onNoiseChange }: NoisePanelProps) {
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [noiseLabel, setNoiseLabel] = useState(null)
  const [energyLevel, setEnergyLevel] = useState(null)
  const [recommendations, setRecommendations] = useState([])
  const [focusMode, setFocusMode] = useState(false)
  const [isActive, setIsActive] = useState(false)
  const [sensitivity, setSensitivity] = useState(0.8)
  
  const audioContextRef = useRef(null)
  const analyserRef = useRef(null)
  const gainNodeRef = useRef(null)
  const oscillatorRef = useRef(null)
  const analyzerRef = useRef(null)
  const streamRef = useRef(null)

  // Load sensitivity from localStorage (default 0.8 for less sensitivity)
  useEffect(() => {
    const saved = parseFloat(localStorage.getItem('noiseSensitivity') || '0.8')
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
    if (level === 'Quiet') return 'text-black'
    if (level === 'Noticeable') return 'text-black/70'
    if (level === 'Distracting' || level === 'Very Loud') return 'text-black/80'
    
    const colors = {
      quiet: 'text-black',
      fan: 'text-black/70',
      traffic: 'text-black/80',
      music: 'text-black/70',
      speech: 'text-black/80',
      echo: 'text-black/80',
      moderate: 'text-black/70',
      unavailable: 'text-black/50'
    }
    return colors[label] || 'text-black/60'
  }

  return (
    <div className="card p-3">
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-semibold text-black text-sm">Noise Detection</h3>
        {isActive && (
          <div className="flex items-center gap-1">
            <div className="w-1.5 h-1.5 bg-black rounded-full animate-pulse" />
            <span className="text-xs text-black/50">Active</span>
          </div>
        )}
      </div>

      {noiseLabel ? (
        <>
          <div className="mb-2">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-black/60">Environment</span>
              <span className={`text-base font-semibold ${getLabelColor(noiseLabel, energyLevel)} min-w-[100px] text-right`}>
                {getNoiseLabel(noiseLabel)}
              </span>
            </div>
            {energyLevel && (
              <div className="flex items-center justify-between">
                <span className="text-xs text-black/50">Level</span>
                <span className={`text-xs font-medium ${getLabelColor(noiseLabel, energyLevel)} min-w-[100px] text-right`}>
                  {energyLevel}
                </span>
              </div>
            )}
          </div>

          {recommendations.length > 0 && (
            <div className="space-y-1 mb-2">
              {recommendations.slice(0, 1).map((rec, idx) => (
                <p key={idx} className="text-xs text-black/70">{rec}</p>
              ))}
            </div>
          )}

          {noiseLabel !== 'unavailable' && (
            <button
              onClick={toggleFocusMode}
              className={`w-full px-3 py-1.5 rounded-lg text-xs transition-colors focus:outline-none focus:ring-2 focus:ring-black ${
                focusMode
                  ? 'bg-black text-white hover:bg-opacity-90'
                  : 'bg-black/5 text-black/70 hover:bg-black/10'
              }`}
            >
              {focusMode ? 'Stop Focus Mode' : 'Start Focus Mode'}
            </button>
          )}
        </>
      ) : (
        <div className="text-center py-2">
          <p className="text-xs text-black/50 mb-1">
            {isAnalyzing ? 'Analyzing audio...' : 'Requesting microphone access...'}
          </p>
          {!isAnalyzing && (
            <p className="text-xs text-black/40">Please allow microphone access when prompted</p>
          )}
        </div>
      )}
    </div>
  )
}
