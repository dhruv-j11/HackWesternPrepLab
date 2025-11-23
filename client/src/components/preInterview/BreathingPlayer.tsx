import { useState, useEffect, useRef } from 'react'
import { api } from '../../lib/api'

/**
 * 4-7-8 Breathing Exercise Player
 * Inhale 4s → Hold 7s → Exhale 8s (19s per cycle)
 * Uses authoritative timing with AudioContext or performance.now()
 * Preloads TTS audio before starting animation
 */
interface BreathingPlayerProps {
  cycles?: number
  onComplete?: () => void
}

export default function BreathingPlayer({ cycles = 2, onComplete }: BreathingPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentPhase, setCurrentPhase] = useState('ready') // ready, inhale, hold, exhale
  const [cycleProgress, setCycleProgress] = useState(0) // 0-100 per cycle
  const [sequenceProgress, setSequenceProgress] = useState(0) // 0-100 across all cycles
  const [currentCycle, setCurrentCycle] = useState(0)
  const [audioReady, setAudioReady] = useState(false)
  const [countdown, setCountdown] = useState(null) // Remaining seconds for current phase
  
  const audioRef = useRef(null)
  const animationFrameRef = useRef(null)
  const startTimeRef = useRef(null)
  const audioContextRef = useRef(null)
  const preloadedAudioRef = useRef([])

  const CYCLE_DURATION = 19000 // 19 seconds per cycle (4+7+8)
  const PHASE_DURATIONS = {
    inhale: 4000,  // 4 seconds
    hold: 7000,     // 7 seconds
    exhale: 8000   // 8 seconds
  }

  const PROMPTS = {
    inhale: 'Breathe in slowly through your nose for four seconds',
    hold: 'Hold your breath for seven seconds',
    exhale: 'Breathe out slowly through your mouth for eight seconds'
  }

  // Preload TTS audio for all prompts
  useEffect(() => {
    const preloadAudio = async () => {
      try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)()
        audioContextRef.current = audioContext

        // Preload all prompts
        const prompts = Object.values(PROMPTS)
        const preloaded = []
        
        for (const prompt of prompts) {
          try {
            const ttsData = await api.requestTTS(prompt, 'default')
            if (ttsData && ttsData.url) {
              const audio = new Audio(ttsData.url)
              await new Promise((resolve, reject) => {
                audio.oncanplaythrough = resolve
                audio.onerror = reject
                audio.load()
              })
              preloaded.push({ prompt, audio, url: ttsData.url })
            }
          } catch (error) {
            console.warn('Failed to preload TTS, will use fallback:', error)
            // Fallback will be handled in playPrompt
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

  const playPrompt = async (phase) => {
    const prompt = PROMPTS[phase]
    
    // Try to use preloaded audio first
    const preloaded = preloadedAudioRef.current.find(p => p.prompt === prompt)
    if (preloaded && preloaded.audio) {
      try {
        preloaded.audio.currentTime = 0
        await preloaded.audio.play()
        return
      } catch (error) {
        console.warn('Preloaded audio failed, trying ElevenLabs:', error)
      }
    }

    // Try ElevenLabs TTS (with fallback)
    try {
      const ttsData = await api.requestTTS(prompt, 'default')
      if (ttsData && ttsData.url) {
        const audio = new Audio(ttsData.url)
        audio.onerror = () => {
          console.warn('ElevenLabs audio failed, using browser TTS')
          fallbackTTS(prompt)
        }
        await audio.play()
        return
      }
    } catch (error) {
      console.warn('ElevenLabs TTS request failed, using fallback:', error)
    }

    // Fallback to browser TTS
    fallbackTTS(prompt)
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

  const startBreathing = () => {
    if (!audioReady) {
      alert('Audio is still loading. Please wait a moment.')
      return
    }

    setIsPlaying(true)
    setCurrentCycle(0)
    setCycleProgress(0)
    setSequenceProgress(0)
    setCurrentPhase('inhale')
    startTimeRef.current = performance.now()

    // Play first prompt
    playPrompt('inhale')

    // Animation loop using requestAnimationFrame
    const animate = (currentTime) => {
      if (!startTimeRef.current) {
        startTimeRef.current = currentTime
      }

      const elapsed = currentTime - startTimeRef.current
      const totalDuration = cycles * CYCLE_DURATION
      const sequenceProgressPercent = Math.min(100, (elapsed / totalDuration) * 100)
      
      setSequenceProgress(sequenceProgressPercent)

      // Calculate current cycle and phase
      const cycleElapsed = elapsed % CYCLE_DURATION
      const cycleNumber = Math.floor(elapsed / CYCLE_DURATION)
      
      if (cycleNumber < cycles) {
        setCurrentCycle(cycleNumber + 1)
        
        let phase = 'inhale'
        let phaseStart = 0
        let phaseProgress = 0

        if (cycleElapsed < PHASE_DURATIONS.inhale) {
          phase = 'inhale'
          phaseStart = 0
          phaseProgress = cycleElapsed / PHASE_DURATIONS.inhale
        } else if (cycleElapsed < PHASE_DURATIONS.inhale + PHASE_DURATIONS.hold) {
          phase = 'hold'
          phaseStart = PHASE_DURATIONS.inhale
          phaseProgress = (cycleElapsed - phaseStart) / PHASE_DURATIONS.hold
        } else {
          phase = 'exhale'
          phaseStart = PHASE_DURATIONS.inhale + PHASE_DURATIONS.hold
          phaseProgress = (cycleElapsed - phaseStart) / PHASE_DURATIONS.exhale
        }

        // Update phase if changed
        if (phase !== currentPhase) {
          setCurrentPhase(phase)
          // Play prompt for new phase (only at phase start)
          if (phaseProgress < 0.1) {
            playPrompt(phase)
          }
        }

        // Calculate countdown for current phase
        const phaseElapsed = cycleElapsed - phaseStart
        const phaseRemaining = PHASE_DURATIONS[phase] - phaseElapsed
        const countdownSeconds = Math.ceil(phaseRemaining / 1000)
        setCountdown(countdownSeconds > 0 ? countdownSeconds : 0)

        // Calculate cycle progress (0-100) - ensure it reaches 100% at end of cycle
        const cycleProgressPercent = Math.min(100, (cycleElapsed / CYCLE_DURATION) * 100)
        setCycleProgress(cycleProgressPercent)

        // Continue animation
        animationFrameRef.current = requestAnimationFrame(animate)
      } else {
        // Complete - ensure progress bars are at 100%
        setCycleProgress(100)
        setSequenceProgress(100)
        setCountdown(null)
        setIsPlaying(false)
        setCurrentPhase('ready')
        if (onComplete) {
          onComplete()
        }
      }
    }

    animationFrameRef.current = requestAnimationFrame(animate)
  }

  const stopBreathing = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current)
    }
    setIsPlaying(false)
    setCurrentPhase('ready')
    setCountdown(null)
    if (audioRef.current) {
      audioRef.current.pause()
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }
  }

  // Calculate breathing circle scale (expands on inhale, contracts on exhale)
  const getCircleScale = () => {
    if (!isPlaying) return 1
    
    const phaseProgress = cycleProgress % 100
    if (currentPhase === 'inhale') {
      // Expand from 1.0 to 1.3 during inhale
      return 1.0 + (phaseProgress / 100) * 0.3
    } else if (currentPhase === 'hold') {
      // Stay expanded
      return 1.3
    } else {
      // Contract from 1.3 to 1.0 during exhale
      const exhaleProgress = ((phaseProgress - (4000 / CYCLE_DURATION * 100)) / (8000 / CYCLE_DURATION * 100))
      return 1.3 - (exhaleProgress * 0.3)
    }
  }

  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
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
    <div className="card p-6">
      <h3 className="text-xl font-semibold mb-4 text-black">4-7-8 Breathing Exercise</h3>

      <div className="space-y-6">
        <div className="flex flex-col items-center">
          <div
            className="breathing-circle w-48 h-48 rounded-full border-4 border-black flex items-center justify-center bg-black/20 transition-transform duration-100"
            style={{
              transform: `scale(${getCircleScale()})`
            }}
          >
            <span className="text-2xl font-bold text-black capitalize">
              {currentPhase}
            </span>
          </div>

          {/* Countdown Timer */}
          {isPlaying && countdown !== null && (
            <div className="mt-6 text-center">
              <div className="text-6xl font-bold text-black mb-2">
                {countdown}
              </div>
              <div className="text-lg text-black/60 capitalize">
                {currentPhase === 'inhale' && 'Breathe in'}
                {currentPhase === 'hold' && 'Hold'}
                {currentPhase === 'exhale' && 'Breathe out'}
              </div>
            </div>
          )}

          {/* Cycle Counter */}
          <div className="w-full mt-4 text-center">
            <span className="text-sm text-black/60">Cycle {currentCycle} of {cycles}</span>
          </div>
        </div>

        <div className="text-center">
          <p className="text-black/70 mb-4 font-medium">
            {PROMPTS[currentPhase]}
          </p>
          
          {!isPlaying ? (
            <button
              onClick={startBreathing}
              disabled={!audioReady}
              className="px-6 py-3 bg-black text-white rounded-lg font-semibold hover:bg-opacity-90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {audioReady ? 'Start breathing (4-7-8)' : 'Loading audio...'}
            </button>
          ) : (
            <div className="space-y-2">
              <button
                onClick={stopBreathing}
                className="px-6 py-3 bg-black/30 text-white rounded-lg font-semibold hover:bg-opacity-90 transition-colors"
              >
                Stop breathing
              </button>
              <button
                onClick={() => {
                  stopBreathing()
                  setTimeout(startBreathing, 100)
                }}
                className="px-6 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition-colors shadow-md"
              >
                Restart breathing
              </button>
            </div>
          )}
        </div>
      </div>

      <audio ref={audioRef} />
    </div>
  )
}

