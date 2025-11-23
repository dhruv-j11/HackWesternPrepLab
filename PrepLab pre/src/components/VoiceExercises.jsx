import { useState, useEffect, useRef } from 'react'
import { api } from '../lib/api'

const EXERCISES = [
  {
    id: 'humming',
    title: 'Humming Exercise',
    instruction: 'Hmmmmm',
    description: 'Hum steadily for 5 seconds',
    duration: 5000
  },
  {
    id: 'scale',
    title: 'Vocal Range',
    instruction: 'Do re mi fa sol la ti do',
    description: 'Sing the musical scale clearly',
    duration: 10000
  },
  {
    id: 'articulation',
    title: 'Articulation Practice',
    instruction: 'Red leather, yellow leather',
    description: 'Repeat 3 times, enunciating clearly',
    duration: 12000
  },
  {
    id: 'projection',
    title: 'Projection',
    instruction: 'Hello, my name is...',
    description: 'Speak clearly and project your voice',
    duration: 10000
  },
  {
    id: 'pace',
    title: 'Pace Practice',
    instruction: 'The quick brown fox jumps over the lazy dog',
    description: 'Read slowly, then at normal pace',
    duration: 15000
  }
]

export default function VoiceExercises({ onComplete }) {
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [timeRemaining, setTimeRemaining] = useState(null)
  const [audioReady, setAudioReady] = useState(false)
  
  const timerRef = useRef(null)
  const audioRef = useRef(null)
  const preloadedAudioRef = useRef([])

  const currentExercise = EXERCISES[currentExerciseIndex]

  // Preload TTS audio for all exercises
  useEffect(() => {
    const preloadAudio = async () => {
      try {
        const preloaded = []
        
        for (const exercise of EXERCISES) {
          try {
            const instructionText = `${exercise.title}. ${exercise.description}. ${exercise.instruction}`
            const ttsData = await api.requestTTS(instructionText, 'default')
            if (ttsData && ttsData.url) {
              const audio = new Audio(ttsData.url)
              await new Promise((resolve, reject) => {
                audio.oncanplaythrough = resolve
                audio.onerror = reject
                audio.load()
              })
              preloaded.push({ exercise, audio, url: ttsData.url })
            }
          } catch (error) {
            console.warn('Failed to preload TTS for exercise:', exercise.id, error)
          }
        }
        
        preloadedAudioRef.current = preloaded
        setAudioReady(true)
      } catch (error) {
        console.error('Audio preload error:', error)
        setAudioReady(true) // Still allow starting with fallback
      }
    }

    preloadAudio()
  }, [])

  const playInstruction = async (exercise) => {
    const instructionText = `${exercise.title}. ${exercise.description}. ${exercise.instruction}`
    
    // Try preloaded audio first
    const preloaded = preloadedAudioRef.current.find(p => p.exercise.id === exercise.id)
    if (preloaded && preloaded.audio) {
      try {
        preloaded.audio.currentTime = 0
        await preloaded.audio.play()
        return
      } catch (error) {
        console.warn('Preloaded audio failed, trying ElevenLabs:', error)
      }
    }

    // Try ElevenLabs TTS
    try {
      const ttsData = await api.requestTTS(instructionText, 'default')
      if (ttsData && ttsData.url) {
        const audio = new Audio(ttsData.url)
        audio.onerror = () => fallbackTTS(instructionText)
        await audio.play()
        return
      }
    } catch (error) {
      console.warn('ElevenLabs TTS failed, using fallback:', error)
    }

    // Fallback to browser TTS
    fallbackTTS(instructionText)
  }

  const fallbackTTS = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel()
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.rate = 0.85
      utterance.pitch = 1.0
      utterance.volume = 1.0
      window.speechSynthesis.speak(utterance)
    }
  }

  const startExercise = async () => {
    setIsPlaying(true)
    setTimeRemaining(currentExercise.duration / 1000)
    
    // Play instruction
    await playInstruction(currentExercise)

    // Start countdown timer
    const startTime = Date.now()
    timerRef.current = setInterval(() => {
      const elapsed = Date.now() - startTime
      const remaining = Math.max(0, Math.ceil((currentExercise.duration - elapsed) / 1000))
      setTimeRemaining(remaining)

      if (remaining === 0) {
        clearInterval(timerRef.current)
        setIsPlaying(false)
        setTimeRemaining(null)
        
        // Move to next exercise or complete
        if (currentExerciseIndex < EXERCISES.length - 1) {
          setTimeout(() => {
            setCurrentExerciseIndex(prev => prev + 1)
          }, 1000)
        } else {
          // All exercises complete
          if (onComplete) {
            setTimeout(() => {
              onComplete()
            }, 1000)
          }
        }
      }
    }, 100)
  }

  const skipExercise = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
    }
    setIsPlaying(false)
    setTimeRemaining(null)
    
    if (currentExerciseIndex < EXERCISES.length - 1) {
      setCurrentExerciseIndex(prev => prev + 1)
    } else {
      if (onComplete) {
        onComplete()
      }
    }
  }

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
      if (audioRef.current) {
        audioRef.current.pause()
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel()
      }
    }
  }, [])

  return (
    <div className="bg-white rounded-lg p-6 card-elevation">
      <h3 className="text-xl font-semibold mb-4">Voice Exercises</h3>
      
      <div className="space-y-6">
        {/* Progress indicator */}
        <div className="text-center">
          <div className="text-sm text-gray-600 mb-2">
            Exercise {currentExerciseIndex + 1} of {EXERCISES.length}
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-accent1 h-2 rounded-full transition-all duration-300"
              style={{ width: `${((currentExerciseIndex + 1) / EXERCISES.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Current exercise */}
        <div className="text-center space-y-4">
          <div>
            <h4 className="text-lg font-semibold text-accent1 mb-2">
              {currentExercise.title}
            </h4>
            <p className="text-gray-700 mb-4">
              {currentExercise.description}
            </p>
            
            {/* Instruction text */}
            <div className="bg-accent2 bg-opacity-10 rounded-lg p-4 mb-4">
              <p className="text-xl font-medium text-gray-800">
                "{currentExercise.instruction}"
              </p>
            </div>

            {/* Countdown timer */}
            {isPlaying && timeRemaining !== null && (
              <div className="mt-6">
                <div className="text-6xl font-bold text-accent1 mb-2">
                  {timeRemaining}
                </div>
                <div className="text-lg text-gray-600">
                  seconds remaining
                </div>
              </div>
            )}
          </div>

          {/* Controls */}
          {!isPlaying ? (
            <div className="space-y-2">
              <button
                onClick={startExercise}
                disabled={!audioReady}
                className="w-full px-6 py-3 bg-accent1 text-white rounded-lg font-semibold hover:bg-opacity-90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {audioReady ? 'Start Exercise' : 'Loading audio...'}
              </button>
              {currentExerciseIndex < EXERCISES.length - 1 && (
                <button
                  onClick={skipExercise}
                  className="w-full px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
                >
                  Skip Exercise
                </button>
              )}
            </div>
          ) : (
            <button
              onClick={skipExercise}
              className="w-full px-6 py-3 bg-danger text-white rounded-lg font-semibold hover:bg-opacity-90 transition-colors"
            >
              Skip Exercise
            </button>
          )}
        </div>
      </div>

      <audio ref={audioRef} />
    </div>
  )
}

