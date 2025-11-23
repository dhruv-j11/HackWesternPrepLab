import { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import Header from './components/Header'
import ConsentModal from './components/ConsentModal'
import CameraCard from './components/CameraCard'
import LightingPanel from './components/LightingPanel'
import NoisePanel from './components/NoisePanel'
import PosturePanel from './components/PosturePanel'
import BreathingPlayer from './components/BreathingPlayer'
import PresetDropdown from './components/PresetDropdown'
import ResultsCard from './components/ResultsCard'
import SettingsDrawer from './components/SettingsDrawer'
import FullscreenBacklight from './components/FullscreenBacklight'
import AccessibilityControls from './components/AccessibilityControls'
import LandingPage from './components/LandingPage'
import SessionTimer from './components/SessionTimer'
import TipsPanel from './components/TipsPanel'
import VoiceProfile from './components/VoiceProfile'
import ProgressTracker from './components/ProgressTracker'
import VoiceExercises from './components/VoiceExercises'
import FinalScore from './components/FinalScore'
import EmailReport from './components/EmailReport'
import { useSession } from './lib/sessionContext'
import RPPGEngine from './lib/rppgEngine'
import { calculateEAR, detectBlink } from './lib/mediapipeWrapper'
import { throttle } from './lib/performanceMonitor'
import { evaluatePosture } from './lib/vectorMath'

const PRESETS = {
  behavioral: { name: 'Behavioral', icon: '💼' },
  hr: { name: 'HR Screening', icon: '👔' },
  sales: { name: 'Sales', icon: '📊' },
  consulting: { name: 'Consulting', icon: '🎯' },
}

function App() {
  const [consentGiven, setConsentGiven] = useState(false)
  const [currentStep, setCurrentStep] = useState('landing')
  const [selectedPreset, setSelectedPreset] = useState(null)
  const [sessionData, setSessionData] = useState(null)
  const [showBacklight, setShowBacklight] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [faceLandmarks, setFaceLandmarks] = useState(null)
  const [lightingScore, setLightingScore] = useState(null)
  const [noiseLabel, setNoiseLabel] = useState(null)
  const [rppgData, setRppgData] = useState(null)
  const [blinkCount, setBlinkCount] = useState(0)
  const [sessionStartTime, setSessionStartTime] = useState(null)
  const [videoElement, setVideoElement] = useState(null)
  const [postureData, setPostureData] = useState(null)
  const [breathingCompleted, setBreathingCompleted] = useState(false)
  const [voiceCompleted, setVoiceCompleted] = useState(false)
  const rppgEngineRef = useRef(new RPPGEngine())
  const lastEARRef = useRef(null)
  const videoRef = useRef(null)
  const { sessionId, startSession, updateSessionData } = useSession()


  const handleStart = async () => {
    if (!consentGiven) {
      setCurrentStep('consent')
      return
    }
    const id = await startSession(selectedPreset || 'behavioral')
    setSessionStartTime(Date.now())
    setCurrentStep('check')
    // After checks, move to warmup
    setTimeout(() => {
      setCurrentStep('warmup')
    }, 5000)
  }

  const handleHeaderStart = () => {
    if (!consentGiven) {
      setCurrentStep('consent')
    } else {
      handleStart()
    }
  }

  const handleConsent = (consented) => {
    setConsentGiven(consented)
    if (consented) {
      setCurrentStep('check') // Show main interface immediately after consent
    } else {
      setCurrentStep('landing')
    }
  }

  // Throttled frame handler for performance
  const handleFrameCallback = useCallback((data) => {
    if (data.landmarks) {
      setFaceLandmarks(data.landmarks)
      
      // Calculate EAR for blink detection (batched)
      const ear = calculateEAR(data.landmarks)
      if (lastEARRef.current !== null) {
        const wasBlinking = detectBlink(lastEARRef.current)
        const isBlinking = detectBlink(ear)
        if (!wasBlinking && isBlinking) {
          setBlinkCount(prev => prev + 1)
        }
      }
      lastEARRef.current = ear

      // Set ROI for rPPG
      rppgEngineRef.current.setROI(data.landmarks)

      // Evaluate posture with vector math
      try {
        const imageWidth = data.imageWidth || 640
        const imageHeight = data.imageHeight || 480
        const posture = evaluatePosture(data.landmarks, imageWidth, imageHeight)
        setPostureData(posture)
      } catch (error) {
        console.error('Posture evaluation error:', error)
      }
    }

    // Process rPPG every 12 frames for performance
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
    () => throttle(handleFrameCallback, 66), // ~15 updates per second
    [handleFrameCallback]
  )

  const handleWarmupComplete = () => {
    // After breathing, move to voice exercises
    setBreathingCompleted(true)
    setTimeout(() => {
      setCurrentStep('voice')
    }, 500)
  }

  const handleVoiceComplete = () => {
    // After voice exercises, check if ready for results
    setVoiceCompleted(true)
    setTimeout(() => {
      // Check if we have all diagnostics, if so go to results
      if (lightingScore !== null && noiseLabel && postureData) {
        handleSessionComplete()
      } else {
        // Otherwise stay in check state to complete diagnostics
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
    <div className="min-h-screen flex flex-col bg-neutral">
      <Header onStartClick={handleHeaderStart} sessionActive={sessionStartTime !== null} />
      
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
        <main className="app-grid flex-1 p-6">
          {/* Left Column - Controls */}
          <div className="left-rail space-y-4">
            <ProgressTracker currentStep={currentStep} />
            
            <PresetDropdown onPresetChange={setSelectedPreset} />
            
            <button
              onClick={handleStart}
              className="w-full px-4 py-3 bg-accent1 text-white rounded-lg font-semibold hover:bg-opacity-90 transition-colors focus:outline-none focus:ring-2 focus:ring-accent1 focus:ring-offset-2 shadow-lg"
              aria-label={sessionStartTime !== null ? "Restart Session" : "Start Session"}
            >
              {sessionStartTime !== null ? "Restart Session" : "Start Session"}
            </button>

            <button
              onClick={() => setShowSettings(true)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-accent1"
              aria-label="Open Settings"
            >
              Settings
            </button>
            
            <SessionTimer startTime={sessionStartTime} />

              <div className="bg-white rounded-lg p-4 card-elevation">
                <h3 className="font-semibold mb-2">Quick Checklist</h3>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center gap-2">
                    <span className="text-accent2">✓</span>
                    <span>Camera Ready</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-accent2">✓</span>
                    <span>Microphone Ready</span>
                  </li>
                  {lightingScore !== null && (
                    <li className="flex items-center gap-2">
                      <span className={lightingScore >= 70 ? "text-accent2" : "text-warm"}>
                        {lightingScore >= 70 ? "✓" : "⚠"}
                      </span>
                      <span>Lighting Checked</span>
                    </li>
                  )}
                  {noiseLabel && (
                    <li className="flex items-center gap-2">
                      <span className={noiseLabel === 'quiet' ? "text-accent2" : "text-warm"}>
                        {noiseLabel === 'quiet' ? "✓" : "⚠"}
                      </span>
                      <span>Noise Checked</span>
                    </li>
                  )}
                </ul>
              </div>

              {selectedPreset && (
                <div className="bg-white rounded-lg p-4 card-elevation">
                  <h3 className="font-semibold mb-2">Preset</h3>
                  <p className="text-sm">{PRESETS[selectedPreset]?.name}</p>
                </div>
              )}
            </div>

            {/* Middle Column - Camera Feed */}
            <div className="main-content space-y-4">
              {/* Always show camera or status */}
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
                  {sessionData && (
                    <>
                      <FinalScore sessionData={sessionData} />
                      <EmailReport sessionData={sessionData} />
                    </>
                  )}
                </>
              ) : (
                <>
                  <CameraCard 
                    onFrame={handleFrame}
                    onVideoReady={setVideoElement}
                  />
                  <div className="bg-white rounded-lg p-6 card-elevation text-center">
                    <h3 className="text-lg font-semibold mb-2">
                      {currentStep === 'check' ? 'Environment Check' : 'Preparing...'}
                    </h3>
                    <p className="text-gray-600 text-sm">
                      {currentStep === 'check' 
                        ? 'Complete the diagnostics on the right, then proceed to breathing exercises.'
                        : 'Setting up your session...'}
                    </p>
                  </div>
                </>
              )}

              {/* Voice Profile */}
              {sessionData?.metrics?.voiceProfile && (
                <VoiceProfile voiceProfile={sessionData.metrics.voiceProfile} />
              )}
            </div>

            {/* Right Column - Diagnostics */}
            <div className="right-rail space-y-4">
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
              
              <TipsPanel currentStep={currentStep} />
              
              {currentStep === 'results' && sessionData && (
                <ResultsCard sessionData={sessionData} />
              )}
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

export default App
