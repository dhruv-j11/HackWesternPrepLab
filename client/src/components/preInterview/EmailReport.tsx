import { useState } from 'react'
import { api } from '../../lib/api'
import { useSession } from '../../lib/sessionContext'

interface EmailReportProps {
  sessionData: any
}

export default function EmailReport({ sessionData }: EmailReportProps) {
  const [email, setEmail] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [sendStatus, setSendStatus] = useState(null) // 'success' | 'error' | null
  const [errorMessage, setErrorMessage] = useState('')
  const { sessionId } = useSession()

  const validateEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  }

  const generateReportHTML = () => {
    const date = new Date().toLocaleString()
    
    // Calculate scores (same logic as FinalScore)
    const scores = []
    let totalScore = 0
    let maxScore = 0

    if (sessionData.lightingScore !== null) {
      scores.push({
        category: 'Lighting',
        score: sessionData.lightingScore,
        maxScore: 100,
        status: sessionData.lightingScore >= 70 ? 'good' : sessionData.lightingScore >= 50 ? 'fair' : 'poor'
      })
      totalScore += sessionData.lightingScore
      maxScore += 100
    }

    if (sessionData.noiseLabel) {
      const noiseScores = {
        quiet: 100,
        moderate: 70,
        fan: 60,
        music: 50,
        traffic: 40,
        speech: 30,
        echo: 40
      }
      const noiseScore = noiseScores[sessionData.noiseLabel] || 50
      scores.push({
        category: 'Noise Level',
        score: noiseScore,
        maxScore: 100,
        status: noiseScore >= 70 ? 'good' : noiseScore >= 50 ? 'fair' : 'poor'
      })
      totalScore += noiseScore
      maxScore += 100
    }

    if (sessionData.pose) {
      const postureScore = sessionData.pose.score || 75
      scores.push({
        category: 'Posture',
        score: postureScore,
        maxScore: 100,
        status: postureScore >= 75 ? 'good' : postureScore >= 60 ? 'fair' : 'poor'
      })
      totalScore += postureScore
      maxScore += 100
    }

    const overallScore = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0

    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Your Pre-Interview Readiness Report</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f5f5f5;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f5f5f5; padding: 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #635BFF 0%, #00C2A8 100%); padding: 40px 30px; text-align: center;">
              <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: bold;">Pre-Interview Readiness Report</h1>
              <p style="color: #ffffff; margin: 10px 0 0 0; font-size: 14px; opacity: 0.9;">Session completed on ${date}</p>
            </td>
          </tr>
          
          <!-- Overall Score -->
          <tr>
            <td style="padding: 40px 30px; text-align: center; background-color: #f8f9fa;">
              <div style="display: inline-block; background-color: #ffffff; border-radius: 50%; width: 120px; height: 120px; line-height: 120px; font-size: 48px; font-weight: bold; color: #635BFF; box-shadow: 0 4px 8px rgba(0,0,0,0.1);">
                ${overallScore}%
              </div>
              <h2 style="color: #333333; margin: 20px 0 10px 0; font-size: 24px; font-weight: 600;">Overall Readiness Score</h2>
              <p style="color: #666666; margin: 0; font-size: 16px;">
                ${overallScore >= 80 ? 'Excellent - You\'re well prepared!' : overallScore >= 65 ? 'Good - Mostly ready' : overallScore >= 50 ? 'Fair - Room for improvement' : 'Needs improvement'}
              </p>
            </td>
          </tr>
          
          <!-- Category Scores -->
          <tr>
            <td style="padding: 30px;">
              <h3 style="color: #333333; margin: 0 0 20px 0; font-size: 20px; font-weight: 600;">Category Breakdown</h3>
              ${scores.map(item => `
                <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 15px; background-color: #f8f9fa; border-radius: 6px; padding: 15px;">
                  <tr>
                    <td style="padding: 0;">
                      <table width="100%" cellpadding="0" cellspacing="0">
                        <tr>
                          <td style="padding: 0;">
                            <span style="color: #333333; font-weight: 600; font-size: 16px;">${item.category}</span>
                          </td>
                          <td align="right" style="padding: 0;">
                            <span style="color: ${item.status === 'good' ? '#00C2A8' : item.status === 'fair' ? '#FFA500' : '#FF4444'}; font-weight: 600; font-size: 16px;">
                              ${item.score}/${item.maxScore}
                            </span>
                            ${item.status === 'good' ? '<span style="color: #00C2A8; margin-left: 5px;">✓</span>' : ''}
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>
              `).join('')}
            </td>
          </tr>
          
          <!-- Recommendations -->
          ${sessionData.pose?.recommendation || sessionData.noiseLabel !== 'quiet' ? `
          <tr>
            <td style="padding: 0 30px 30px 30px;">
              <h3 style="color: #333333; margin: 0 0 15px 0; font-size: 20px; font-weight: 600;">Recommendations</h3>
              <ul style="margin: 0; padding-left: 20px; color: #666666; font-size: 14px; line-height: 1.6;">
                ${sessionData.pose?.recommendation ? `<li style="margin-bottom: 8px;">${sessionData.pose.recommendation}</li>` : ''}
                ${sessionData.noiseLabel !== 'quiet' ? `<li style="margin-bottom: 8px;">Consider moving to a quieter location for better audio quality</li>` : ''}
                ${sessionData.lightingScore !== null && sessionData.lightingScore < 70 ? `<li style="margin-bottom: 8px;">Improve lighting conditions for better visibility</li>` : ''}
              </ul>
            </td>
          </tr>
          ` : ''}
          
          <!-- Footer -->
          <tr>
            <td style="padding: 30px; background-color: #f8f9fa; text-align: center; border-top: 1px solid #e0e0e0;">
              <p style="color: #666666; margin: 0 0 10px 0; font-size: 14px; line-height: 1.6;">
                ${overallScore >= 80 
                  ? '🎉 You\'re well prepared! Good luck with your interview.'
                  : overallScore >= 65
                  ? '👍 You\'re mostly ready. Review the recommendations above to optimize your setup.'
                  : '💪 You\'re on the right track. Address the recommendations to improve your readiness.'}
              </p>
              <p style="color: #999999; margin: 20px 0 0 0; font-size: 12px;">
                This report was generated by PrepLab Pre-Interview Readiness Tool
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
    `.trim()
  }

  const handleSend = async () => {
    if (!validateEmail(email)) {
      setSendStatus('error')
      setErrorMessage('Please enter a valid email address')
      return
    }

    setIsSending(true)
    setSendStatus(null)
    setErrorMessage('')

    try {
      const reportHtml = generateReportHTML()
      await api.sendReport(sessionId, reportHtml, email)
      
      setSendStatus('success')
      setEmail('') // Clear email on success
    } catch (error) {
      console.error('Failed to send report:', error)
      setSendStatus('error')
      setErrorMessage('Failed to send report. Please try again.')
    } finally {
      setIsSending(false)
    }
  }

  return (
    <div className="card p-6">
      <h3 className="text-xl font-semibold mb-4">Email Report</h3>
      
      <div className="space-y-4">
        <div>
          <label htmlFor="email-input" className="block text-sm font-medium text-black/70 mb-2">
            Email Address
          </label>
          <input
            id="email-input"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              setSendStatus(null)
              setErrorMessage('')
            }}
            placeholder="Enter your email"
            className="w-full px-4 py-2 border border-black/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
            disabled={isSending}
          />
          {sendStatus === 'error' && errorMessage && (
            <p className="mt-2 text-sm text-black/80">{errorMessage}</p>
          )}
        </div>

        <button
          onClick={handleSend}
          disabled={!validateEmail(email) || isSending}
          className="w-full px-6 py-3 bg-black text-white rounded-lg font-semibold hover:bg-opacity-90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
        >
          {isSending ? 'Sending...' : 'Send Report'}
        </button>

        {sendStatus === 'success' && (
          <div className="p-4 bg-black bg-opacity-10 rounded-lg text-center">
            <p className="text-sm text-black font-medium">
              ✓ Report sent successfully to {email}!
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

