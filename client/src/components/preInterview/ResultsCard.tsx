import { useState, useEffect } from 'react'
import jsPDF from 'jspdf'
import { 
  getLightingLabel, 
  getNoiseLabel, 
  getPostureLabel, 
  getCameraHeightLabel,
  getConfidenceLabel,
  getDistanceLabel
} from '../../lib/userFriendlyLabels'

interface ResultsCardProps {
  sessionData: any
}

export default function ResultsCard({ sessionData }: ResultsCardProps) {
  const [isGenerating, setIsGenerating] = useState(false)
  const [reportVisible, setReportVisible] = useState(true)

  useEffect(() => {
    // Show report immediately when sessionData is available
    if (sessionData) {
      setReportVisible(true)
    }
  }, [sessionData])

  const calculateSessionScore = () => {
    let score = 0
    
    if (sessionData.lightingScore !== null && sessionData.lightingScore !== undefined) {
      score += (sessionData.lightingScore / 100) * 30
    } else {
      score += 15
    }
    
    if (sessionData.noiseLabel === 'quiet') {
      score += 20
    } else if (sessionData.noiseLabel === 'fan') {
      score += 10
    } else if (sessionData.noiseLabel) {
      score += 5
    } else {
      score += 10
    }
    
    // Voice metrics (if available from breathing/warmup)
    score += 15 // Default voice score
    
    score += 10 // Posture
    score += 10 // Signal quality

    return Math.max(0, Math.min(100, Math.round(score)))
  }

  const sessionScore = calculateSessionScore()
  const isReady = sessionScore >= 70

  const generateReport = async () => {
    setIsGenerating(true)
    
    try {
      const htmlReport = generateHTMLReport()
      
      // Download HTML report (primary)
      const htmlBlob = new Blob([htmlReport], { type: 'text/html' })
      const htmlUrl = URL.createObjectURL(htmlBlob)
      const htmlLink = document.createElement('a')
      htmlLink.href = htmlUrl
      htmlLink.download = `pre-interview-report-${Date.now()}.html`
      document.body.appendChild(htmlLink)
      htmlLink.click()
      document.body.removeChild(htmlLink)
      URL.revokeObjectURL(htmlUrl)

      // Generate and download PDF
      try {
        const pdf = new jsPDF()
        pdf.setFontSize(18)
        pdf.text('Pre-Interview Report', 20, 20)
        
        pdf.setFontSize(12)
        let y = 40
        pdf.text(`Session Score: ${sessionScore}/100`, 20, y)
        y += 10
        pdf.text(`Status: ${isReady ? 'Session Ready' : 'Needs Improvement'}`, 20, y)
        y += 10
        pdf.text(`Confidence Level: ${getConfidenceLabel(sessionScore)}`, 20, y)
        y += 20
        
        // Environment
        pdf.setFontSize(14)
        pdf.text('Environment Check', 20, y)
        y += 10
        pdf.setFontSize(12)
        
        if (sessionData.lightingScore !== undefined) {
          pdf.text(`Lighting: ${getLightingLabel(sessionData.lightingScore)}`, 20, y)
          y += 10
        }
        
        if (sessionData.noiseLabel) {
          pdf.text(`Noise: ${getNoiseLabel(sessionData.noiseLabel)}`, 20, y)
          y += 10
        }

        if (sessionData.pose) {
          pdf.text(`Camera Position: ${getCameraHeightLabel(sessionData.pose.pitch)}`, 20, y)
          y += 10
          pdf.text(`Distance: ${getDistanceLabel(sessionData.pose.distance)}`, 20, y)
          y += 10
        }
        
        y += 10
        
        // Voice Analysis (if available)
        if (sessionData.metrics?.voiceProfile) {
          pdf.setFontSize(14)
          pdf.text('Voice Analysis', 20, y)
          y += 10
          pdf.setFontSize(12)
          
          pdf.text(`Voice Stability: ${sessionData.metrics.voiceProfile.pitchVariability || 'N/A'}`, 20, y)
          y += 10
          pdf.text(`Volume Trend: ${sessionData.metrics.voiceProfile.volumeTrend || 'N/A'}`, 20, y)
          y += 10
        }
        
        pdf.save(`pre-interview-report-${Date.now()}.pdf`)
      } catch (pdfError) {
        console.warn('PDF generation failed, HTML downloaded:', pdfError)
        // HTML already downloaded, so that's fine
      }

    } catch (error) {
      console.error('Error generating report:', error)
      alert('Error generating report. Please try again.')
    } finally {
      setIsGenerating(false)
    }
  }

  const generateHTMLReport = () => {
    return `
<!DOCTYPE html>
<html>
<head>
  <title>Pre-Interview Report</title>
  <style>
    body { font-family: Inter, sans-serif; padding: 40px; max-width: 800px; margin: 0 auto; }
    h1 { color: #0F172A; }
    .score { font-size: 48px; font-weight: bold; color: ${isReady ? '#00C2A8' : '#FF6B6B'}; }
    .section { margin: 30px 0; padding: 20px; background: #F8FAFC; border-radius: 8px; }
    .metric { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #E2E8F0; }
    .transcript { background: white; padding: 15px; border-radius: 4px; margin: 10px 0; white-space: pre-wrap; }
  </style>
</head>
<body>
  <h1>Pre-Interview Report</h1>
  <div class="score">${sessionScore}/100</div>
  <p><strong>Status:</strong> ${isReady ? '✅ Session Ready' : '⚠️ Needs Improvement'}</p>
  <p><strong>Confidence Level:</strong> ${getConfidenceLabel(sessionScore)}</p>
  
  <div class="section">
    <h2>Environment Check</h2>
    ${sessionData.lightingScore !== undefined ? `<div class="metric"><span>Lighting</span><span>${getLightingLabel(sessionData.lightingScore)}</span></div>` : ''}
    ${sessionData.noiseLabel ? `<div class="metric"><span>Noise Level</span><span>${getNoiseLabel(sessionData.noiseLabel)}</span></div>` : ''}
    ${sessionData.pose ? `<div class="metric"><span>Camera Position</span><span>${getCameraHeightLabel(sessionData.pose.pitch)}</span></div>` : ''}
    ${sessionData.pose ? `<div class="metric"><span>Distance</span><span>${getDistanceLabel(sessionData.pose.distance)}</span></div>` : ''}
  </div>
  
  ${sessionData.metrics?.voiceProfile ? `
  <div class="section">
    <h2>Voice Analysis</h2>
    <div class="metric"><span>Voice Stability</span><span>${sessionData.metrics.voiceProfile.pitchVariability || 'N/A'}</span></div>
    <div class="metric"><span>Volume Trend</span><span>${sessionData.metrics.voiceProfile.volumeTrend || 'N/A'}</span></div>
  </div>
  ` : ''}
  
  <div class="section">
    <h2>Recommendations</h2>
    <ul>
      ${sessionData.lightingScore < 70 ? '<li>Improve your lighting setup</li>' : ''}
      ${sessionData.noiseLabel && sessionData.noiseLabel !== 'quiet' ? '<li>Find a quieter environment</li>' : ''}
      ${sessionData.pose && Math.abs(sessionData.pose.pitch) > 10 ? '<li>Adjust camera height for better eye contact</li>' : ''}
      ${isReady ? '<li>You\'re ready for your interview! Good luck!</li>' : ''}
    </ul>
  </div>
</body>
</html>
    `
  }

  if (!reportVisible || !sessionData) return null

  return (
    <div className="card p-6">
      <div className="text-center mb-6">
        <div className={`text-5xl font-bold mb-2 ${isReady ? 'text-black' : 'text-black/70'}`}>
          {sessionScore}/100
        </div>
        <div className={`text-xl font-semibold ${isReady ? 'text-black' : 'text-black/70'}`}>
          {isReady ? '✅ Session Ready' : '⚠️ Needs Improvement'}
        </div>
        <p className="text-sm text-black/60 mt-2">{getConfidenceLabel(sessionScore)}</p>
      </div>

      <div className="space-y-4 mb-6">
        {sessionData.lightingScore !== undefined && (
          <div className="flex justify-between items-center p-3 bg-black/5 rounded-lg">
            <span className="text-sm text-black/70">Lighting</span>
            <span className="font-semibold">{getLightingLabel(sessionData.lightingScore)}</span>
          </div>
        )}

        {sessionData.noiseLabel && (
          <div className="flex justify-between items-center p-3 bg-black/5 rounded-lg">
            <span className="text-sm text-black/70">Noise Level</span>
            <span className="font-semibold">{getNoiseLabel(sessionData.noiseLabel)}</span>
          </div>
        )}

        {sessionData.pose && (
          <>
            <div className="flex justify-between items-center p-3 bg-black/5 rounded-lg">
              <span className="text-sm text-black/70">Camera Position</span>
              <span className="font-semibold">{getCameraHeightLabel(sessionData.pose.pitch)}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-black/5 rounded-lg">
              <span className="text-sm text-black/70">Distance</span>
              <span className="font-semibold">{getDistanceLabel(sessionData.pose.distance)}</span>
            </div>
          </>
        )}

        {sessionData.metrics?.voiceProfile && (
          <>
            <div className="flex justify-between items-center p-3 bg-black/5 rounded-lg">
              <span className="text-sm text-black/70">Voice Stability</span>
              <span className="font-semibold">{sessionData.metrics.voiceProfile.pitchVariability || 'N/A'}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-black/5 rounded-lg">
              <span className="text-sm text-black/70">Volume Trend</span>
              <span className="font-semibold">{sessionData.metrics.voiceProfile.volumeTrend || 'N/A'}</span>
            </div>
          </>
        )}
      </div>

      <div className="space-y-3">
        <button
          onClick={generateReport}
          disabled={isGenerating}
          className="w-full px-6 py-3 bg-black text-white rounded-lg font-semibold hover:bg-opacity-90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-black"
        >
          {isGenerating ? 'Generating Report...' : '📥 Download Report (HTML + PDF)'}
        </button>
        <p className="text-xs text-black/50 text-center">
          Downloads both HTML and PDF versions of your report
        </p>
      </div>
    </div>
  )
}
