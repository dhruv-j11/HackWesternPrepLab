import { useEffect, useState, useMemo } from 'react'
import { evaluatePosture } from '../../lib/vectorMath'
import { throttle } from '../../lib/performanceMonitor'
import { getPostureLabel, getCameraHeightLabel, getDistanceLabel, getHeadPoseDescription } from '../../lib/userFriendlyLabels'

interface PosturePanelProps {
  faceLandmarks: any[] | null
  imageWidth?: number
  imageHeight?: number
}

export default function PosturePanel({ faceLandmarks, imageWidth = 640, imageHeight = 480 }: PosturePanelProps) {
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
      <div className="card p-4">
        <h3 className="font-semibold mb-3">Posture & Position</h3>
        <p className="text-sm text-black/50">Waiting for face detection...</p>
      </div>
    )
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'optimal':
        return 'text-black'
      case 'good':
        return 'text-black'
      case 'needs_adjustment':
        return 'text-black/80'
      default:
        return 'text-black/70'
    }
  }

  const getAngleColor = (angle, threshold) => {
    if (Math.abs(angle) < threshold * 0.5) return 'text-black'
    if (Math.abs(angle) < threshold) return 'text-black/70'
    return 'text-black/80'
  }

  return (
    <div className="card p-3">
      <h3 className="font-semibold mb-2 text-sm">Posture & Position</h3>

      <div className="mb-2">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs text-black/60">Status</span>
          <span className={`text-xs font-semibold ${getStatusColor(postureData.status)} min-w-[100px] text-right`}>
            {getPostureLabel(postureData.status)}
          </span>
        </div>
        <div className="w-full bg-black/10 rounded-full h-1.5">
          <div
            className={`h-1.5 rounded-full transition-all duration-300 ${
              postureData.status === 'optimal' ? 'bg-black' : 
              postureData.status === 'good' ? 'bg-black/20' : 'bg-black/30'
            }`}
            style={{ width: `${Math.max(0, Math.min(100, postureData.score))}%` }}
          />
        </div>
      </div>

      <div className="space-y-2 mb-2">
        <div className="flex items-center justify-between">
          <span className="text-xs text-black/60">Camera Height</span>
          <span className={`text-xs font-semibold ${getAngleColor(postureData.pitchDegrees, 20)} min-w-[100px] text-right`}>
            {getCameraHeightLabel(postureData.pitchDegrees)}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs text-black/60">Head Position</span>
          <span className={`text-xs font-semibold ${getAngleColor(postureData.yawDegrees, 18)} min-w-[100px] text-right`}>
            {getHeadPoseDescription(postureData.pitchDegrees, postureData.yawDegrees, postureData.rollDegrees)}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs text-black/60">Distance</span>
          <span className={`text-xs font-semibold ${
            postureData.distanceCm >= 50 && postureData.distanceCm <= 70 ? 'text-black' : 'text-black/70'
          } min-w-[100px] text-right`}>
            {getDistanceLabel(postureData.distanceCm)}
          </span>
        </div>
      </div>
    </div>
  )
}
