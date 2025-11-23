import { useState, useEffect, useRef } from 'react'
import Header from './components/Header'
import LeftRail from './components/LeftRail'
import ConsentModal from './components/ConsentModal'
import CameraPanel from './components/CameraPanel'
import LightingPanel from './components/LightingPanel'
import NoisePanel from './components/NoisePanel'
import PosturePanel from './components/PosturePanel'
import WarmupPlayer from './components/WarmupPlayer'
import MiniPractice from './components/MiniPractice'
import ResultsCard from './components/ResultsCard'
import SettingsDrawer from './components/SettingsDrawer'
import FullscreenBacklight from './components/FullscreenBacklight'
import AccessibilityControls from './components/AccessibilityControls'
import LandingPage from './components/LandingPage'
import SessionTimer from './components/SessionTimer'
import ProgressTracker from './components/ProgressTracker'
import ConfidenceMeter from './components/ConfidenceMeter'
import TipsPanel from './components/TipsPanel'
import SessionHistory, { saveSessionToHistory } from './components/SessionHistory'
import { useSession } from './lib/sessionContext'
import RPPGEngine from './lib/rppgEngine'
import { calculateEAR, detectBlink, getHeadPose } from './lib/mediapipeWrapper'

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
  const rppgEngineRef = useRef(new RPPGEngine())
  const lastEARRef = useRef(null)
  const videoRef = useRef(null)
  const { sessionId, startSession, updateSessionData } = useSession()

  const handleStart = async () => {
    if (!consentGiven) {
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

  const handleConsent = (consented) => {
    setConsentGiven(consented)
    if (consented) {
      setCurrentStep('ready')
    }
  }

  // Throttled frame handler for performance
  const handleFrame = useMemo(
    () => throttle((data) => {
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
    }, 66), // ~15 updates per second
    []
  )

  const handleWarmupComplete = () => {
    setCurrentStep('practice')
  }

  const handlePracticeComplete = (data) => {
    const finalData = {
      ...data,
      lightingScore,
      noiseLabel,
      rppgData,
      blinkCount,
      preset: selectedPreset,
      timestamp: Date.now()
    }
    setSessionData(finalData)
    updateSessionData('final', finalData)
    saveSessionToHistory(finalData)
    setCurrentStep('results')
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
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
        <div className="flex flex-1 overflow-hidden">
          <LeftRail
            preset={selectedPreset}
            onPresetChange={setSelectedPreset}
            onStart={handleStart}
            currentStep={currentStep}
            onSettingsClick={() => setShowSettings(true)}
          />

          <main className="flex-1 grid grid-cols-12 gap-4 p-6 overflow-y-auto">
            {/* Left Column - Checklist & Timer */}
            <div className="col-span-2 space-y-4">
              <ProgressTracker currentStep={currentStep} />
              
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

              <SessionHistory />
            </div>

            {/* Middle Column - Camera Feed */}
            <div className="col-span-6 space-y-4">
              <CameraPanel 
                onFrame={handleFrame}
                onVideoReady={setVideoElement}
              />
              
              {currentStep === 'warmup' && (
                <WarmupPlayer 
                  preset={selectedPreset || 'behavioral'}
                  onComplete={handleWarmupComplete}
                />
              )}

              {currentStep === 'practice' && (
                <MiniPractice
                  preset={selectedPreset || 'behavioral'}
                  onComplete={handlePracticeComplete}
                />
              )}

              {/* rPPG and blink metrics */}
              {(rppgData || blinkCount > 0) && (
                <div className="bg-white rounded-lg p-4 card-elevation">
                  <h3 className="font-semibold mb-2">Physiological Metrics</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    {rppgData?.bpm && (
                      <div>
                        <span className="text-gray-600">Heart Rate (proxy):</span>
                        <span className="ml-2 font-semibold">{rppgData.bpm} BPM</span>
                      </div>
                    )}
                    <div>
                      <span className="text-gray-600">Blinks:</span>
                      <span className="ml-2 font-semibold">{blinkCount}</span>
                    </div>
                    {rppgData?.signalQuality && (
                      <div>
                        <span className="text-gray-600">Signal Quality:</span>
                        <span className="ml-2 font-semibold capitalize">{rppgData.signalQuality}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Right Column - Diagnostics */}
            <div className="col-span-4 space-y-4">
              <ConfidenceMeter 
                metrics={sessionData?.metrics}
                lightingScore={lightingScore}
                noiseLabel={noiseLabel}
              />
              
              <LightingPanel 
                onBacklightClick={() => setShowBacklight(true)}
                onScoreChange={setLightingScore}
                videoElement={videoElement}
              />
              <NoisePanel onNoiseChange={setNoiseLabel} />
              <PosturePanel faceLandmarks={faceLandmarks} />
              
              <TipsPanel currentStep={currentStep} />
              
              {currentStep === 'results' && sessionData && (
                <ResultsCard sessionData={sessionData} />
              )}
            </div>
          </main>
        </div>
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

