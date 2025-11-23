import { useState, useEffect, useRef } from 'react'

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
  const audioRef = useRef(null)
  const intervalRef = useRef(null)
  const warmup = PRESET_WARMUPS[preset] || PRESET_WARMUPS.behavioral

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
      if (audioRef.current) {
        audioRef.current.pause()
      }
    }
  }, [])

  const speak = (text) => {
    // Use Web Speech API as fallback
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.rate = 0.9
      utterance.pitch = 1.0
      utterance.volume = 1.0
      window.speechSynthesis.speak(utterance)
    }
  }

  const requestTTS = async (text) => {
    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8787'
      const enableElevenLabs = import.meta.env.VITE_ENABLE_ELEVENLABS !== 'false'
      
      if (!enableElevenLabs) {
        speak(text)
        return
      }

      const response = await fetch(`${apiUrl}/api/request-tts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, voice: 'default' })
      })
      if (response.ok) {
        const data = await response.json()
        if (data.url && audioRef.current) {
          audioRef.current.src = data.url
          audioRef.current.play()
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

    // Play first script line
    requestTTS(warmup.breathing.script[0])

    const duration = warmup.breathing.duration * 1000
    const interval = 50
    const steps = duration / interval
    let current = 0

    intervalRef.current = setInterval(() => {
      current++
      const progress = (current / steps) * 100
      setBreathingProgress(progress)

      // Cycle through script
      const scriptIndex = Math.floor((progress / 100) * warmup.breathing.script.length)
      if (scriptIndex !== currentScript && scriptIndex < warmup.breathing.script.length) {
        setCurrentScript(scriptIndex)
        requestTTS(warmup.breathing.script[scriptIndex])
      }

      if (progress >= 100) {
        clearInterval(intervalRef.current)
        setIsPlaying(false)
        setCurrentStep('vocal')
        // Auto-complete after vocal warmups
        setTimeout(() => {
          if (onComplete) {
            onComplete()
          }
        }, warmup.vocal.length * 3000 + 1000)
      }
    }, interval)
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
    const cycle = (breathingProgress % 100) / 100
    if (cycle < 0.33) return 'inhale'
    if (cycle < 0.66) return 'hold'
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
                transform: `scale(${1 + Math.sin((breathingProgress / 100) * Math.PI * 2) * 0.2})`,
                transition: 'transform 0.5s ease'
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

