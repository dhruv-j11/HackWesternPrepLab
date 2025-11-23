import { useMemo } from 'react'

interface FinalScoreProps {
  sessionData: any
}

export default function FinalScore({ sessionData }: FinalScoreProps) {
  const scoreData = useMemo(() => {
    if (!sessionData) return null

    const scores = []
    let totalScore = 0
    let maxScore = 0

    // Lighting score
    if (sessionData.lightingScore !== null) {
      const lightingScore = sessionData.lightingScore
      scores.push({
        category: 'Lighting',
        score: lightingScore,
        maxScore: 100,
        status: lightingScore >= 70 ? 'good' : lightingScore >= 50 ? 'fair' : 'poor',
        recommendation: lightingScore >= 70 
          ? 'Excellent lighting conditions' 
          : lightingScore >= 50 
          ? 'Consider improving lighting for better visibility'
          : 'Poor lighting detected - add more light sources'
      })
      totalScore += lightingScore
      maxScore += 100
    }

    // Noise score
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
        status: noiseScore >= 70 ? 'good' : noiseScore >= 50 ? 'fair' : 'poor',
        recommendation: sessionData.noiseLabel === 'quiet'
          ? 'Quiet environment - perfect for interviews'
          : 'Background noise detected - consider a quieter location'
      })
      totalScore += noiseScore
      maxScore += 100
    }

    // Posture score
    if (sessionData.pose) {
      const postureScore = sessionData.pose.score || 75
      scores.push({
        category: 'Posture',
        score: postureScore,
        maxScore: 100,
        status: postureScore >= 75 ? 'good' : postureScore >= 60 ? 'fair' : 'poor',
        recommendation: sessionData.pose.recommendation || 'Maintain upright posture'
      })
      totalScore += postureScore
      maxScore += 100
    }

    // Breathing (if completed)
    if (sessionData.breathingCompleted) {
      scores.push({
        category: 'Breathing',
        score: 100,
        maxScore: 100,
        status: 'good',
        recommendation: 'Breathing exercises completed successfully'
      })
      totalScore += 100
      maxScore += 100
    }

    // Voice (if completed)
    if (sessionData.voiceCompleted) {
      scores.push({
        category: 'Voice Preparation',
        score: 100,
        maxScore: 100,
        status: 'good',
        recommendation: 'Voice exercises completed successfully'
      })
      totalScore += 100
      maxScore += 100
    }

    const overallScore = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0
    const overallStatus = overallScore >= 80 ? 'excellent' : overallScore >= 65 ? 'good' : overallScore >= 50 ? 'fair' : 'poor'

    return {
      scores,
      overallScore,
      overallStatus,
      recommendations: scores.filter(s => s.status !== 'good').map(s => s.recommendation)
    }
  }, [sessionData])

  if (!scoreData) return null

  const getStatusColor = (status) => {
    switch (status) {
      case 'excellent':
      case 'good':
        return 'text-black'
      case 'fair':
        return 'text-black/70'
      case 'poor':
        return 'text-black/80'
      default:
        return 'text-black/60'
    }
  }

  const getStatusBg = (status) => {
    switch (status) {
      case 'excellent':
      case 'good':
        return 'bg-black bg-opacity-10'
      case 'fair':
        return 'bg-black/20 bg-opacity-10'
      case 'poor':
        return 'bg-black/30 bg-opacity-10'
      default:
        return 'bg-black/5'
    }
  }

  return (
    <div className="card p-6">
      <h2 className="text-2xl font-bold mb-6 text-center">Session Summary</h2>
      
      {/* Overall Score */}
      <div className={`text-center mb-8 p-6 rounded-lg ${getStatusBg(scoreData.overallStatus)}`}>
        <div className="text-5xl font-bold mb-2">
          <span className={getStatusColor(scoreData.overallStatus)}>
            {scoreData.overallScore}%
          </span>
        </div>
        <div className="text-lg font-semibold capitalize mb-2">
          <span className={getStatusColor(scoreData.overallStatus)}>
            {scoreData.overallStatus === 'excellent' ? 'Excellent' : 
             scoreData.overallStatus === 'good' ? 'Good' :
             scoreData.overallStatus === 'fair' ? 'Fair' : 'Needs Improvement'}
          </span>
        </div>
        <p className="text-sm text-black/60">
          Overall Readiness Score
        </p>
      </div>

      {/* Category Scores */}
      <div className="space-y-4 mb-6">
        <h3 className="font-semibold text-lg mb-3">Category Breakdown</h3>
        {scoreData.scores.map((item, index) => (
          <div key={index} className="flex items-center justify-between p-3 bg-black/5 rounded-lg">
            <div className="flex items-center gap-3">
              <div className={`w-3 h-3 rounded-full ${
                item.status === 'good' ? 'bg-black' :
                item.status === 'fair' ? 'bg-black/20' : 'bg-black/30'
              }`} />
              <span className="font-medium">{item.category}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className={`font-semibold ${getStatusColor(item.status)}`}>
                {item.score}/{item.maxScore}
              </span>
              {item.status === 'good' && (
                <span className="text-black">✓</span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Recommendations */}
      {scoreData.recommendations.length > 0 && (
        <div className="border-t pt-4">
          <h3 className="font-semibold text-lg mb-3">Recommendations</h3>
          <ul className="space-y-2">
            {scoreData.recommendations.map((rec, index) => (
              <li key={index} className="flex items-start gap-2 text-sm text-black/70">
                <span className="text-black/70 mt-1">•</span>
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Encouraging message */}
      <div className="mt-6 p-4 bg-black bg-opacity-10 rounded-lg text-center">
        <p className="text-sm text-black/70">
          {scoreData.overallScore >= 80 
            ? '🎉 You\'re well prepared! Good luck with your interview.'
            : scoreData.overallScore >= 65
            ? '👍 You\'re mostly ready. Review the recommendations above.'
            : '💪 You\'re on the right track. Address the recommendations to improve your setup.'}
        </p>
      </div>
    </div>
  )
}

