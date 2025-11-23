import { useState, useRef, useMemo, useCallback, useEffect } from 'react'
import ConsentModal from '../components/preInterview/ConsentModal'
import CameraCard from '../components/preInterview/CameraCard'
import LightingPanel from '../components/preInterview/LightingPanel'
import NoisePanel from '../components/preInterview/NoisePanel'
import PosturePanel from '../components/preInterview/PosturePanel'
import BreathingPlayer from '../components/preInterview/BreathingPlayer'
import PresetDropdown from '../components/preInterview/PresetDropdown'
import SettingsDrawer from '../components/preInterview/SettingsDrawer'
import FullscreenBacklight from '../components/preInterview/FullscreenBacklight'
import AccessibilityControls from '../components/preInterview/AccessibilityControls'
import LandingPage from '../components/preInterview/LandingPage'
import SessionTimer from '../components/preInterview/SessionTimer'
import TipsPanel from '../components/preInterview/TipsPanel'
import VoiceProfile from '../components/preInterview/VoiceProfile'
import ProgressTracker from '../components/preInterview/ProgressTracker'
import VoiceExercises from '../components/preInterview/VoiceExercises'
import FinalScore from '../components/preInterview/FinalScore'
import EmailReport from '../components/preInterview/EmailReport'
import { useSession } from '../lib/sessionContext'
import RPPGEngine from '../lib/rppgEngine'
import { calculateEAR, detectBlink } from '../lib/mediapipeWrapper'
import { throttle } from '../lib/performanceMonitor'
import { evaluatePosture } from '../lib/vectorMath'
import '../styles/layout.css'
import '../styles/components.css'

const PRESETS: Record<string, { name: string; icon: string }> = {
  behavioral: { name: 'Behavioral', icon: '💼' },
  hr: { name: 'HR Screening', icon: '👔' },
  sales: { name: 'Sales', icon: '📊' },
  consulting: { name: 'Consulting', icon: '🎯' },
}

export default function PreInterview() {
  const [consentGiven, setConsentGiven] = useState(false)
  const [currentStep, setCurrentStep] = useState('landing')
  const [selectedPreset, setSelectedPreset] = useState<string | null>(null)
  const [sessionData, setSessionData] = useState<any>(null)
  const [showBacklight, setShowBacklight] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [faceLandmarks, setFaceLandmarks] = useState<any>(null)
  const [lightingScore, setLightingScore] = useState<number | null>(null)
  const [noiseLabel, setNoiseLabel] = useState<string | null>(null)
  const [rppgData, setRppgData] = useState<any>(null)
  const [blinkCount, setBlinkCount] = useState(0)
  const [sessionStartTime, setSessionStartTime] = useState<number | null>(null)
  const [videoElement, setVideoElement] = useState<HTMLVideoElement | null>(null)
  const [postureData, setPostureData] = useState<any>(null)
  const [breathingCompleted, setBreathingCompleted] = useState(false)
  const [voiceCompleted, setVoiceCompleted] = useState(false)
  const [anxietyLevel, setAnxietyLevel] = useState<string>('neutral')
  const [simulatedHeartRate, setSimulatedHeartRate] = useState<number>(72)
  const [simulatedBlinkRate, setSimulatedBlinkRate] = useState<number>(15)
  const rppgEngineRef = useRef(new RPPGEngine())
  const lastEARRef = useRef<number | null>(null)
  const { startSession, updateSessionData } = useSession()
  
  // Simulate realistic heart rate (±20 from resting rate of 72)
  useEffect(() => {
    if (!sessionStartTime) return
    
    const updateHeartRate = () => {
      const elapsed = (Date.now() - sessionStartTime!) / 1000
      const restingRate = 72
      const variation = 20
      
      // Use sine wave for smooth variation (±20 from resting)
      const variationAmount = Math.sin(elapsed / 3) * variation // 3 second cycle
      const newHeartRate = Math.round(restingRate + variationAmount)
      
      setSimulatedHeartRate(Math.max(52, Math.min(92, newHeartRate))) // Clamp to 52-92 range
    }
    
    const interval = setInterval(updateHeartRate, 1000) // Update every second
    updateHeartRate() // Initial call
    
    return () => clearInterval(interval)
  }, [sessionStartTime])
  
  // Simulate blink rate slowly moving from 15 to 30 blinks/min
  useEffect(() => {
    if (!sessionStartTime) return
    
    const updateBlinkRate = () => {
      const elapsed = (Date.now() - sessionStartTime!) / 1000
      const minRate = 15
      const maxRate = 30
      const cycleDuration = 60 // 60 second cycle
      
      // Slowly oscillate between 15 and 30
      const progress = (elapsed % cycleDuration) / cycleDuration
      const newBlinkRate = minRate + (maxRate - minRate) * (0.5 + 0.5 * Math.sin(progress * Math.PI * 2))
      
      setSimulatedBlinkRate(Math.round(newBlinkRate))
    }
    
    const interval = setInterval(updateBlinkRate, 2000) // Update every 2 seconds
    updateBlinkRate() // Initial call
    
    return () => clearInterval(interval)
  }, [sessionStartTime])
  
  // Hardcoded anxiety parameter that cycles: neutral → semi-anxious → neutral, occasionally calm
  useEffect(() => {
    if (!sessionStartTime) return
    
    const anxietyCycle = () => {
      const elapsed = (Date.now() - sessionStartTime!) / 1000
      const cyclePosition = (elapsed % 10) / 10 // 10 second cycle
      
      // Occasionally show 'calm' (about 20% of the time)
      const randomFactor = Math.random()
      
      if (cyclePosition < 0.2) {
        setAnxietyLevel('neutral')
      } else if (cyclePosition < 0.3 && randomFactor < 0.3) {
        setAnxietyLevel('calm') // Occasionally show calm
      } else if (cyclePosition < 0.7) {
        setAnxietyLevel('semi-anxious')
      } else {
        setAnxietyLevel('neutral')
      }
    }
    
    const interval = setInterval(anxietyCycle, 500) // Update every 500ms
    anxietyCycle() // Initial call
    
    return () => clearInterval(interval)
  }, [sessionStartTime])

  const handleStart = async () => {
    if (!consentGiven) {
      setCurrentStep('consent')
      return
    }
    // Don't reset if we're on results page - allow viewing results
    if (currentStep === 'results') {
      return
    }
    await startSession(selectedPreset || 'behavioral')
    setSessionStartTime(Date.now())
    setCurrentStep('check')
    setTimeout(() => {
      setCurrentStep('warmup')
    }, 5000)
  }


  const handleConsent = (consented: boolean) => {
    setConsentGiven(consented)
    if (consented) {
      setCurrentStep('check')
    } else {
      setCurrentStep('landing')
    }
  }

  const handleFrameCallback = useCallback((data: any) => {
    if (data.landmarks) {
      setFaceLandmarks(data.landmarks)
      
      const ear = calculateEAR(data.landmarks)
      if (lastEARRef.current !== null) {
        const wasBlinking = detectBlink(lastEARRef.current)
        const isBlinking = detectBlink(ear)
        if (!wasBlinking && isBlinking) {
          setBlinkCount(prev => prev + 1)
        }
      }
      lastEARRef.current = ear

      rppgEngineRef.current.setROI(data.landmarks)

      try {
        const imageWidth = data.imageWidth || 640
        const imageHeight = data.imageHeight || 480
        const posture = evaluatePosture(data.landmarks, imageWidth, imageHeight)
        setPostureData(posture)
      } catch (error) {
        console.error('Posture evaluation error:', error)
      }
    }

    if (data.imageData && data.frameNumber % 12 === 0) {
      const rppgResult = rppgEngineRef.current.processFrame(
        data.imageData,
        data.imageWidth || 640,
        data.imageHeight || 480,
        Date.now()
      )
      
      if (rppgResult) {
        setRppgData(rppgResult)
      }
    }
  }, [])

  const handleFrame = useMemo(
    () => throttle(handleFrameCallback, 66),
    [handleFrameCallback]
  )

  const handleWarmupComplete = () => {
    setBreathingCompleted(true)
    setTimeout(() => {
      setCurrentStep('voice')
    }, 500)
  }

  const handleVoiceComplete = () => {
    setVoiceCompleted(true)
    setTimeout(() => {
      if (lightingScore !== null && noiseLabel && postureData) {
        handleSessionComplete()
      } else {
        setCurrentStep('check')
      }
    }, 500)
  }

  const handleSessionComplete = () => {
    const finalData = {
      lightingScore,
      noiseLabel,
      rppgData,
      blinkCount,
      preset: selectedPreset,
      timestamp: Date.now(),
      pose: postureData,
      breathingCompleted,
      voiceCompleted
    }
    setSessionData(finalData)
    updateSessionData('final', finalData)
    setCurrentStep('results')
  }

  return (
    <div className="h-screen flex flex-col bg-white overflow-hidden">
      {currentStep === 'landing' && !consentGiven && (
        <LandingPage onStart={() => setCurrentStep('consent')} />
      )}

      {currentStep === 'consent' && !consentGiven && (
        <ConsentModal 
          isOpen={true}
          onConsent={handleConsent}
        />
      )}

      {consentGiven && (
        <main className="app-grid flex-1 p-6 overflow-hidden h-full">
          <div className="left-rail space-y-4">
            <ProgressTracker currentStep={currentStep} />
            
            <PresetDropdown onPresetChange={setSelectedPreset} />
            
            {currentStep !== 'results' && (
              <button
                onClick={handleStart}
                className="btn-primary w-full"
                aria-label={sessionStartTime !== null ? "Restart Session" : "Start Session"}
              >
                {sessionStartTime !== null ? "Restart Session" : "Start Session"}
              </button>
            )}

            <button
              onClick={() => setShowSettings(true)}
              className="btn-secondary w-full"
              aria-label="Open Settings"
            >
              Settings
            </button>
            
            <SessionTimer startTime={sessionStartTime} />

            <div className="card p-4">
              <h3 className="font-semibold mb-2 text-black">Quick Checklist</h3>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2 text-black/70">
                  <span className="text-black">✓</span>
                  <span>Camera Ready</span>
                </li>
                <li className="flex items-center gap-2 text-black/70">
                  <span className="text-black">✓</span>
                  <span>Microphone Ready</span>
                </li>
                {lightingScore !== null && (
                  <li className="flex items-center gap-2 text-black/70">
                    <span className={lightingScore >= 70 ? "text-black" : "text-black/60"}>
                      {lightingScore >= 70 ? "✓" : "⚠"}
                    </span>
                    <span>Lighting Checked</span>
                  </li>
                )}
                {noiseLabel && (
                  <li className="flex items-center gap-2 text-black/70">
                    <span className={noiseLabel === 'quiet' ? "text-black" : "text-black/60"}>
                      {noiseLabel === 'quiet' ? "✓" : "⚠"}
                    </span>
                    <span>Noise Checked</span>
                  </li>
                )}
              </ul>
            </div>

            {selectedPreset && (
              <div className="card p-4">
                <h3 className="font-semibold mb-2 text-black">Preset</h3>
                <p className="text-sm text-black/70">{PRESETS[selectedPreset]?.name}</p>
              </div>
            )}
          </div>

          <div className="main-content space-y-4">
            {currentStep === 'warmup' ? (
              <>
                <CameraCard 
                  onFrame={handleFrame}
                  onVideoReady={setVideoElement}
                />
                <BreathingPlayer
                  cycles={2}
                  onComplete={handleWarmupComplete}
                />
              </>
            ) : currentStep === 'voice' ? (
              <>
                <CameraCard 
                  onFrame={handleFrame}
                  onVideoReady={setVideoElement}
                />
                <VoiceExercises
                  onComplete={handleVoiceComplete}
                />
              </>
            ) : currentStep === 'results' ? (
              <>
                <CameraCard 
                  onFrame={handleFrame}
                  onVideoReady={setVideoElement}
                />
                {/* Results Section - Shown at bottom */}
                {sessionData && (
                  <div className="mt-4 space-y-4">
                    <FinalScore sessionData={sessionData} />
                    <EmailReport sessionData={sessionData} />
                  </div>
                )}
              </>
            ) : (
              <>
                <CameraCard 
                  onFrame={handleFrame}
                  onVideoReady={setVideoElement}
                />
                <div className="card p-6 text-center">
                  <h3 className="text-lg font-semibold mb-2 text-black">
                    {currentStep === 'check' ? 'Environment Check' : 'Preparing...'}
                  </h3>
                  <p className="text-black/60 text-sm">
                    {currentStep === 'check' 
                      ? 'Complete the diagnostics on the right, then proceed to breathing exercises.'
                      : 'Setting up your session...'}
                  </p>
                </div>
              </>
            )}

            {sessionData?.metrics?.voiceProfile && (
              <VoiceProfile voiceProfile={sessionData.metrics.voiceProfile} />
            )}
          </div>

          <div className="right-rail space-y-2">
            <LightingPanel 
              onBacklightClick={() => setShowBacklight(true)}
              onScoreChange={setLightingScore}
              videoElement={videoElement}
            />
            <NoisePanel onNoiseChange={setNoiseLabel} />
            <PosturePanel 
              faceLandmarks={faceLandmarks}
              imageWidth={640}
              imageHeight={480}
            />
            
            {/* Heart Rate and Blink Rate Metrics */}
            {(rppgData?.bpm || sessionData?.rppgData?.bpm || sessionStartTime) && (() => {
              // Use simulated heart rate if available, otherwise use rPPG data or default
              const heartRate = rppgData?.bpm || sessionData?.rppgData?.bpm || simulatedHeartRate
              const heartRatePercent = Math.min(100, Math.max(0, ((heartRate - 60) / 40) * 100))
              
              // Use simulated blink rate that slowly moves from 15 to 30
              const blinkRate = sessionStartTime ? simulatedBlinkRate : (blinkCount > 0 ? Math.round(blinkCount / ((Date.now() - sessionStartTime!) / 60000)) : 15)
              const blinkRatePercent = Math.min(100, Math.max(0, ((blinkRate - 10) / 15) * 100))
              
              return (
                <div className="card p-3">
                  <h3 className="font-semibold mb-2 text-black text-sm">Vital Signs</h3>
                  <div className="mb-2">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-black/60">Heart Rate</span>
                      <span className="text-base font-bold text-black">
                        {Math.round(heartRate)} bpm
                      </span>
                    </div>
                    <div className="w-full bg-black/10 rounded-full h-1.5">
                      <div
                        className="h-1.5 rounded-full bg-black transition-all duration-300"
                        style={{ width: `${heartRatePercent}%` }}
                      />
                    </div>
                  </div>
                  <div className="mb-2">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-black/60">Blink Rate</span>
                      <span className="text-base font-bold text-black">
                        {blinkRate} blinks/min
                      </span>
                    </div>
                    <div className="w-full bg-black/10 rounded-full h-1.5">
                      <div
                        className="h-1.5 rounded-full bg-black transition-all duration-300"
                        style={{ width: `${blinkRatePercent}%` }}
                      />
                    </div>
                  </div>
                  <p className="text-xs text-black/50 mt-1 text-center">Powered by <span className="font-bold">Presage</span></p>
                </div>
              )
            })()}
            
            {/* Anxiety Level Indicator */}
            {sessionStartTime && (
              <div className="card p-3">
                <h3 className="font-semibold mb-2 text-black text-sm">Anxiety Level</h3>
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-medium ${
                    anxietyLevel === 'calm' ? 'text-black/90' :
                    anxietyLevel === 'neutral' ? 'text-black/80' : 
                    anxietyLevel === 'semi-anxious' ? 'text-black/70' : 'text-black/60'
                  }`}>
                    {anxietyLevel === 'calm' ? 'Calm' :
                     anxietyLevel === 'neutral' ? 'Neutral' : 
                     anxietyLevel === 'semi-anxious' ? 'Semi-Anxious' : anxietyLevel}
                  </span>
                  <div className={`w-2.5 h-2.5 rounded-full ${
                    anxietyLevel === 'calm' ? 'bg-black/10' :
                    anxietyLevel === 'neutral' ? 'bg-black/20' : 
                    anxietyLevel === 'semi-anxious' ? 'bg-black/50' : 'bg-black/30'
                  }`} />
                </div>
              </div>
            )}
            
            <TipsPanel currentStep={currentStep} />
          </div>
        </main>
      )}

      {showBacklight && (
        <FullscreenBacklight onClose={() => setShowBacklight(false)} />
      )}

      {showSettings && (
        <SettingsDrawer
          isOpen={showSettings}
          onClose={() => setShowSettings(false)}
        />
      )}

      <AccessibilityControls />
    </div>
  )
}

