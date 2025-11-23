import { useState, useEffect, useRef } from 'react'
import { api } from '../lib/api'

const PRESET_WARMUPS = {
  behavioral: {
    breathing: {
      duration: 30,
      script: [
        "Let's start with a calming breathing exercise. Inhale slowly for 4 seconds...",
        "Hold your breath for 4 seconds...",
        "Now exhale slowly for 4 seconds...",
        "Repeat this cycle. Focus on your breath."
      ]
    },
    vocal: [
      "Hum gently: Mmm...",
      "Count clearly: One, two, three, four, five",
      "Practice articulation: The quick brown fox jumps over the lazy dog"
    ]
  },
  hr: {
    breathing: {
      duration: 30,
      script: [
        "Take a deep breath. Inhale...",
        "Hold...",
        "Exhale slowly..."
      ]
    },
    vocal: [
      "Speak clearly: Hello, my name is...",
      "Practice your introduction"
    ]
  },
  sales: {
    breathing: {
      duration: 30,
      script: [
        "Energy breathing. Quick inhale...",
        "Strong exhale...",
        "Feel your confidence building"
      ]
    },
    vocal: [
      "Project your voice: I believe in this product",
      "Speak with conviction"
    ]
  },
  consulting: {
    breathing: {
      duration: 30,
      script: [
        "Calm, focused breathing. Inhale...",
        "Exhale...",
        "Clear your mind"
      ]
    },
    vocal: [
      "Speak precisely: Let me analyze this problem",
      "Practice structured thinking"
    ]
  }
}

export default function WarmupPlayer({ preset = 'behavioral', onComplete }) {
  const [currentStep, setCurrentStep] = useState('breathing')
  const [breathingProgress, setBreathingProgress] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentScript, setCurrentScript] = useState(0)
  const [audioReady, setAudioReady] = useState(false)
  const audioRef = useRef(null)
  const animationFrameRef = useRef(null)
  const startTimeRef = useRef(null)
  const warmup = PRESET_WARMUPS[preset] || PRESET_WARMUPS.behavioral

  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
      if (audioRef.current) {
        audioRef.current.pause()
      }
    }
  }, [])

  const speak = (text) => {
    // Use Web Speech API as fallback
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel() // Cancel any ongoing speech
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.rate = 0.9
      utterance.pitch = 1.0
      utterance.volume = 1.0
      
      utterance.onend = () => {
        setAudioReady(true)
      }
      
      window.speechSynthesis.speak(utterance)
    }
  }

  const requestTTS = async (text) => {
    try {
      const ttsData = await api.requestTTS(text, 'default')
      if (ttsData && ttsData.url && audioRef.current) {
        audioRef.current.src = ttsData.url
        audioRef.current.onloadeddata = () => {
          setAudioReady(true)
          audioRef.current.play()
        }
        audioRef.current.onended = () => {
          setAudioReady(true)
        }
      } else {
        // Fallback to Web Speech API
        speak(text)
      }
    } catch (error) {
      console.error('TTS error:', error)
      speak(text) // Fallback
    }
  }

  const startBreathing = () => {
    setIsPlaying(true)
    setCurrentStep('breathing')
    setBreathingProgress(0)
    setCurrentScript(0)
    setAudioReady(false)
    startTimeRef.current = performance.now()

    // Play first script line and wait for it to be ready
    requestTTS(warmup.breathing.script[0])

    // Use requestAnimationFrame for precise timing (no drift)
    const duration = warmup.breathing.duration * 1000
    
    const animate = (currentTime) => {
      if (!startTimeRef.current) {
        startTimeRef.current = currentTime
      }

      const elapsed = currentTime - startTimeRef.current
      const progress = Math.min(100, (elapsed / duration) * 100)
      
      setBreathingProgress(progress)

      // Cycle through script based on progress
      const scriptIndex = Math.floor((progress / 100) * warmup.breathing.script.length)
      if (scriptIndex !== currentScript && scriptIndex < warmup.breathing.script.length && audioReady) {
        setCurrentScript(scriptIndex)
        setAudioReady(false)
        requestTTS(warmup.breathing.script[scriptIndex])
      }

      if (progress < 100) {
        animationFrameRef.current = requestAnimationFrame(animate)
      } else {
        setIsPlaying(false)
        setCurrentStep('vocal')
        // Auto-complete after vocal warmups
        setTimeout(() => {
          if (onComplete) {
            onComplete()
          }
        }, warmup.vocal.length * 3000 + 1000)
      }
    }

    animationFrameRef.current = requestAnimationFrame(animate)
  }

  const startVocal = () => {
    setCurrentStep('vocal')
    let index = 0

    const playNext = () => {
      if (index < warmup.vocal.length) {
        requestTTS(warmup.vocal[index])
        index++
        setTimeout(playNext, 3000)
      }
    }

    playNext()
  }

  const getBreathingPhase = () => {
    // 4-second cycles: inhale (0-1.33s), hold (1.33-2.66s), exhale (2.66-4s)
    const cycleTime = (breathingProgress / 100) * warmup.breathing.duration
    const cyclePosition = cycleTime % 4
    
    if (cyclePosition < 1.33) return 'inhale'
    if (cyclePosition < 2.66) return 'hold'
    return 'exhale'
  }

  return (
    <div className="bg-white rounded-lg p-6 card-elevation">
      <h3 className="text-xl font-semibold mb-4">Guided Warmup</h3>

      {currentStep === 'breathing' && (
        <div className="space-y-6">
          <div className="flex flex-col items-center">
            <div
              className="breathing-circle w-48 h-48 rounded-full border-4 border-accent1 flex items-center justify-center bg-accent2 bg-opacity-20"
              style={{
                transform: `scale(${1 + Math.sin((breathingProgress / 100) * Math.PI * 8) * 0.15})`,
                transition: 'transform 0.1s ease'
              }}
            >
              <span className="text-2xl font-bold text-accent1 capitalize">
                {isPlaying ? getBreathingPhase() : 'Ready'}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 mt-4">
              <div
                className="bg-accent1 h-2 rounded-full transition-all duration-100"
                style={{ width: `${breathingProgress}%` }}
              />
            </div>
          </div>

          <div className="text-center">
            <p className="text-gray-700 mb-4">
              {warmup.breathing.script[currentScript]}
            </p>
            {!isPlaying && (
              <button
                onClick={startBreathing}
                className="px-6 py-3 bg-accent1 text-white rounded-lg font-semibold hover:bg-opacity-90 transition-colors"
              >
                Start Breathing Exercise
              </button>
            )}
          </div>
        </div>
      )}

      {currentStep === 'vocal' && (
        <div className="space-y-4">
          <h4 className="font-semibold">Vocal Warmups</h4>
          <ul className="space-y-2">
            {warmup.vocal.map((exercise, idx) => (
              <li key={idx} className="text-sm text-gray-700 flex items-center gap-2">
                <span className="text-accent2">✓</span>
                <span>{exercise}</span>
              </li>
            ))}
          </ul>
          <button
            onClick={startVocal}
            className="w-full px-4 py-2 bg-accent1 text-white rounded-lg font-semibold hover:bg-opacity-90 transition-colors"
          >
            Play Vocal Exercises
          </button>
        </div>
      )}

      <audio ref={audioRef} />
    </div>
  )
}
