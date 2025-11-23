import { useState } from 'react'
import jsPDF from 'jspdf'

export default function ResultsCard({ sessionData }) {
  const [isGenerating, setIsGenerating] = useState(false)

  const calculateSessionScore = () => {
    // Enhanced scoring algorithm
    let score = 0
    
    // Lighting contribution (0-30 points)
    if (sessionData.lightingScore !== null && sessionData.lightingScore !== undefined) {
      score += (sessionData.lightingScore / 100) * 30
    } else {
      score += 15 // Default if not checked
    }
    
    // Noise contribution (0-20 points)
    if (sessionData.noiseLabel === 'quiet') {
      score += 20
    } else if (sessionData.noiseLabel === 'fan') {
      score += 10
    } else if (sessionData.noiseLabel) {
      score += 5
    } else {
      score += 10 // Default if not checked
    }
    
    // Practice metrics contribution (0-30 points)
    if (sessionData.metrics) {
      const fillerPenalty = Math.min(sessionData.metrics.fillerCount * 2, 15)
      const wpmScore = sessionData.metrics.wpm >= 100 && sessionData.metrics.wpm <= 180 ? 15 : 5
      score += wpmScore - fillerPenalty
    } else {
      score += 15 // Default if not practiced
    }
    
    // Posture contribution (0-10 points) - simplified
    score += 10 // Assume good if no issues detected
    
    // rPPG signal quality (0-10 points)
    if (sessionData.rppgData?.signalQuality === 'good') {
      score += 10
    } else if (sessionData.rppgData?.signalQuality === 'fair') {
      score += 5
    } else {
      score += 5 // Default
    }

    return Math.max(0, Math.min(100, Math.round(score)))
  }

  const sessionScore = calculateSessionScore()
  const isReady = sessionScore >= 70

  const generateReport = async () => {
    setIsGenerating(true)
    
    try {
      // Generate HTML report
      const htmlReport = generateHTMLReport()
      
      // Also generate PDF
      const pdf = new jsPDF()
      pdf.setFontSize(18)
      pdf.text('Pre-Interview Report', 20, 20)
      
      pdf.setFontSize(12)
      let y = 40
      pdf.text(`Session Score: ${sessionScore}/100`, 20, y)
      y += 10
      pdf.text(`Status: ${isReady ? 'Session Ready' : 'Needs Improvement'}`, 20, y)
      y += 20
      
      if (sessionData.lightingScore !== undefined) {
        pdf.text(`Lighting Score: ${sessionData.lightingScore}/100`, 20, y)
        y += 10
      }
      
      if (sessionData.noiseLabel) {
        pdf.text(`Noise Level: ${sessionData.noiseLabel}`, 20, y)
        y += 10
      }
      
      if (sessionData.metrics) {
        pdf.text(`Filler Words: ${sessionData.metrics.fillerCount}`, 20, y)
        y += 10
        pdf.text(`Words Per Minute: ${sessionData.metrics.wpm}`, 20, y)
        y += 10
      }

      // Save PDF
      pdf.save('pre-interview-report.pdf')

      // Also create downloadable HTML
      const blob = new Blob([htmlReport], { type: 'text/html' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'pre-interview-report.html'
      a.click()
      URL.revokeObjectURL(url)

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
  </style>
</head>
<body>
  <h1>Pre-Interview Report</h1>
  <div class="score">${sessionScore}/100</div>
  <p><strong>Status:</strong> ${isReady ? '✅ Session Ready' : '⚠️ Needs Improvement'}</p>
  
  <div class="section">
    <h2>Environment Check</h2>
    ${sessionData.lightingScore !== undefined ? `<div class="metric"><span>Lighting Score</span><span>${sessionData.lightingScore}/100</span></div>` : ''}
    ${sessionData.noiseLabel ? `<div class="metric"><span>Noise Level</span><span>${sessionData.noiseLabel}</span></div>` : ''}
  </div>
  
  ${sessionData.metrics ? `
  <div class="section">
    <h2>Practice Session</h2>
    <div class="metric"><span>Filler Words</span><span>${sessionData.metrics.fillerCount}</span></div>
    <div class="metric"><span>Words Per Minute</span><span>${sessionData.metrics.wpm}</span></div>
    <div class="metric"><span>Pauses</span><span>${sessionData.metrics.pauses}</span></div>
  </div>
  ` : ''}
  
  <div class="section">
    <h2>Recommendations</h2>
    <ul>
      ${sessionData.lightingScore < 70 ? '<li>Improve your lighting setup</li>' : ''}
      ${sessionData.noiseLabel && sessionData.noiseLabel !== 'quiet' ? '<li>Find a quieter environment</li>' : ''}
      ${sessionData.metrics?.fillerCount > 5 ? '<li>Practice reducing filler words</li>' : ''}
      ${isReady ? '<li>You\'re ready for your interview! Good luck!</li>' : ''}
    </ul>
  </div>
</body>
</html>
    `
  }

  return (
    <div className="bg-white rounded-lg p-6 card-elevation">
      <div className="text-center mb-6">
        <div className={`text-5xl font-bold mb-2 ${isReady ? 'text-accent2' : 'text-warm'}`}>
          {sessionScore}/100
        </div>
        <div className={`text-xl font-semibold ${isReady ? 'text-accent2' : 'text-warm'}`}>
          {isReady ? '✅ Session Ready' : '⚠️ Needs Improvement'}
        </div>
      </div>

      <div className="space-y-4 mb-6">
        {sessionData.lightingScore !== undefined && (
          <div className="flex justify-between items-center p-3 bg-neutral rounded-lg">
            <span className="text-sm text-gray-700">Lighting Score</span>
            <span className="font-semibold">{sessionData.lightingScore}/100</span>
          </div>
        )}

        {sessionData.noiseLabel && (
          <div className="flex justify-between items-center p-3 bg-neutral rounded-lg">
            <span className="text-sm text-gray-700">Noise Level</span>
            <span className="font-semibold capitalize">{sessionData.noiseLabel}</span>
          </div>
        )}

        {sessionData.metrics && (
          <>
            <div className="flex justify-between items-center p-3 bg-neutral rounded-lg">
              <span className="text-sm text-gray-700">Filler Words</span>
              <span className="font-semibold">{sessionData.metrics.fillerCount}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-neutral rounded-lg">
              <span className="text-sm text-gray-700">Words Per Minute</span>
              <span className="font-semibold">{sessionData.metrics.wpm}</span>
            </div>
          </>
        )}
      </div>

      <button
        onClick={generateReport}
        disabled={isGenerating}
        className="w-full px-6 py-3 bg-accent1 text-white rounded-lg font-semibold hover:bg-opacity-90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isGenerating ? 'Generating...' : 'Download Pre-Interview Report'}
      </button>
    </div>
  )
}

