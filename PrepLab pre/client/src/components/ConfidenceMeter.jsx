import { useEffect, useState } from 'react'

export default function ConfidenceMeter({ metrics, lightingScore, noiseLabel }) {
  const [confidence, setConfidence] = useState(50)

  useEffect(() => {
    let score = 50

    // Lighting contribution (0-30 points)
    if (lightingScore !== null) {
      score += (lightingScore / 100) * 30
    }

    // Noise contribution (0-20 points)
    if (noiseLabel === 'quiet') {
      score += 20
    } else if (noiseLabel === 'fan') {
      score += 10
    } else {
      score -= 10
    }

    // Practice metrics contribution (0-30 points)
    if (metrics) {
      const fillerPenalty = Math.min(metrics.fillerCount * 2, 15)
      const wpmScore = metrics.wpm >= 100 && metrics.wpm <= 180 ? 15 : 5
      score += wpmScore - fillerPenalty
    }

    setConfidence(Math.max(0, Math.min(100, Math.round(score))))
  }, [metrics, lightingScore, noiseLabel])

  const getConfidenceLevel = () => {
    if (confidence >= 80) return { label: 'High', color: 'text-accent2', bg: 'bg-accent2' }
    if (confidence >= 60) return { label: 'Good', color: 'text-accent1', bg: 'bg-accent1' }
    if (confidence >= 40) return { label: 'Fair', color: 'text-warm', bg: 'bg-warm' }
    return { label: 'Needs Work', color: 'text-danger', bg: 'bg-danger' }
  }

  const level = getConfidenceLevel()

  return (
    <div className="bg-white rounded-lg p-4 card-elevation">
      <h3 className="font-semibold mb-3">Confidence Meter</h3>
      <div className="space-y-4">
        <div className="relative">
          <div className="w-full bg-gray-200 rounded-full h-6 overflow-hidden">
            <div
              className={`h-6 rounded-full transition-all duration-500 ${level.bg}`}
              style={{ width: `${confidence}%` }}
            />
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-sm font-semibold text-white">
              {confidence}%
            </span>
          </div>
        </div>
        <div className="text-center">
          <span className={`text-lg font-semibold ${level.color}`}>
            {level.label}
          </span>
        </div>
      </div>
    </div>
  )
}

