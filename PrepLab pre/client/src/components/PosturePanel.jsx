import { useEffect, useState, useMemo } from 'react'
import { evaluatePosture } from '../lib/vectorMath'
import { throttle } from '../lib/performanceMonitor'

export default function PosturePanel({ faceLandmarks, imageWidth = 640, imageHeight = 480 }) {
  const [postureData, setPostureData] = useState(null)

  // Throttle posture calculations to max 15 updates per second
  const updatePosture = useMemo(
    () => throttle((landmarks, width, height) => {
      if (!landmarks || landmarks.length < 468) {
        setPostureData(null)
        return
      }

      try {
        const result = evaluatePosture(landmarks, width, height)
        setPostureData(result)
      } catch (error) {
        console.error('Posture evaluation error:', error)
        setPostureData(null)
      }
    }, 66), // ~15 updates per second (1000ms / 15 = 66ms)
    []
  )

  useEffect(() => {
    if (faceLandmarks) {
      updatePosture(faceLandmarks, imageWidth, imageHeight)
    } else {
      setPostureData(null)
    }
  }, [faceLandmarks, imageWidth, imageHeight, updatePosture])

  if (!postureData) {
    return (
      <div className="bg-white rounded-lg p-4 card-elevation">
        <h3 className="font-semibold mb-3">Posture & Position</h3>
        <p className="text-sm text-gray-500">Waiting for face detection...</p>
      </div>
    )
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'optimal':
        return 'text-accent2'
      case 'good':
        return 'text-accent1'
      case 'needs_adjustment':
        return 'text-danger'
      default:
        return 'text-warm'
    }
  }

  const getAngleColor = (angle, threshold) => {
    if (Math.abs(angle) < threshold * 0.5) return 'text-accent2'
    if (Math.abs(angle) < threshold) return 'text-warm'
    return 'text-danger'
  }

  return (
    <div className="bg-white rounded-lg p-4 card-elevation">
      <h3 className="font-semibold mb-3">Posture & Position</h3>

      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-600">Status</span>
          <span className={`text-sm font-semibold capitalize ${getStatusColor(postureData.status)}`}>
            {postureData.status === 'optimal' ? '✓ Optimal' : postureData.status === 'good' ? '⚠ Good' : '✗ Needs Adjustment'}
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all duration-300 ${
              postureData.status === 'optimal' ? 'bg-accent2' : 
              postureData.status === 'good' ? 'bg-warm' : 'bg-danger'
            }`}
            style={{ width: `${Math.max(0, Math.min(100, postureData.score))}%` }}
          />
        </div>
      </div>

      <div className="space-y-3 mb-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">Pitch (Vertical)</span>
          <span className={`text-sm font-semibold ${getAngleColor(postureData.pitchDegrees, 15)}`}>
            {postureData.pitchDegrees > 0 ? '↑' : postureData.pitchDegrees < 0 ? '↓' : '—'} {Math.abs(postureData.pitchDegrees).toFixed(1)}°
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">Yaw (Horizontal)</span>
          <span className={`text-sm font-semibold ${getAngleColor(postureData.yawDegrees, 12)}`}>
            {postureData.yawDegrees > 0 ? '→' : postureData.yawDegrees < 0 ? '←' : '—'} {Math.abs(postureData.yawDegrees).toFixed(1)}°
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">Roll (Tilt)</span>
          <span className={`text-sm font-semibold ${getAngleColor(postureData.rollDegrees, 8)}`}>
            {Math.abs(postureData.rollDegrees).toFixed(1)}°
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">Distance</span>
          <span className={`text-sm font-semibold ${
            postureData.distanceCm >= 50 && postureData.distanceCm <= 70 ? 'text-accent2' : 'text-warm'
          }`}>
            {postureData.distanceCm}cm
          </span>
        </div>
      </div>

      {postureData.recommendations && postureData.recommendations.length > 0 && (
        <div className="space-y-2 pt-4 border-t border-gray-200">
          <h4 className="text-xs font-semibold text-gray-700 mb-2">Recommendations:</h4>
          {postureData.recommendations.map((rec, idx) => (
            <p key={idx} className="text-xs text-gray-600 flex items-start gap-2">
              <span className="text-accent2 mt-0.5">•</span>
              <span>{rec}</span>
            </p>
          ))}
        </div>
      )}

      {postureData.issues && postureData.issues.length > 0 && (
        <div className="mt-3 p-2 bg-warm bg-opacity-10 rounded text-xs text-gray-700">
          <strong>Issues detected:</strong> {postureData.issues.join(', ')}
        </div>
      )}
    </div>
  )
}
