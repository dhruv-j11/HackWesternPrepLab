import { useState, useEffect } from 'react'

interface FullscreenBacklightProps {
  onClose: () => void
}

export default function FullscreenBacklight({ onClose }: FullscreenBacklightProps) {
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [warmth, setWarmth] = useState(0.5) // 0 = cool, 1 = warm
  const [brightness, setBrightness] = useState(1.0)

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement)
    }

    document.addEventListener('fullscreenchange', handleFullscreenChange)
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange)
  }, [])

  const enterFullscreen = async () => {
    try {
      await document.documentElement.requestFullscreen()
      setIsFullscreen(true)
    } catch (error) {
      console.error('Error entering fullscreen:', error)
    }
  }

  const exitFullscreen = async () => {
    try {
      await document.exitFullscreen()
      setIsFullscreen(false)
      onClose?.()
    } catch (error) {
      console.error('Error exiting fullscreen:', error)
    }
  }

  // Calculate color based on warmth
  const getColor = () => {
    if (warmth < 0.33) {
      // Cool (blue-white)
      return `rgb(${255 * brightness}, ${255 * brightness}, ${255 * brightness})`
    } else if (warmth < 0.67) {
      // Neutral (white)
      return `rgb(${255 * brightness}, ${255 * brightness}, ${255 * brightness})`
    } else {
      // Warm (yellow-white)
      return `rgb(${255 * brightness}, ${255 * brightness * 0.95}, ${255 * brightness * 0.9})`
    }
  }

  if (!isFullscreen) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="card p-8 max-w-md">
          <h3 className="text-xl font-bold mb-4">Screen Backlight</h3>
          <p className="text-black/70 mb-6">
            Use your screen as a backlight to improve your lighting. This will make your screen fullscreen white.
          </p>
          
          <div className="space-y-4 mb-6">
            <div>
              <label className="block text-sm font-medium mb-2">
                Color Temperature: {warmth < 0.33 ? 'Cool' : warmth < 0.67 ? 'Neutral' : 'Warm'}
              </label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={warmth}
                onChange={(e) => setWarmth(parseFloat(e.target.value))}
                className="w-full"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">
                Brightness: {Math.round(brightness * 100)}%
              </label>
              <input
                type="range"
                min="0.5"
                max="1"
                step="0.01"
                value={brightness}
                onChange={(e) => setBrightness(parseFloat(e.target.value))}
                className="w-full"
              />
            </div>
          </div>

          <div className="flex gap-4">
            <button
              onClick={enterFullscreen}
              className="flex-1 px-6 py-2 bg-black text-white rounded-lg font-semibold hover:bg-opacity-90 transition-colors"
            >
              Enter Fullscreen
            </button>
            <button
              onClick={onClose}
              className="px-6 py-2 border border-black/10 rounded-lg hover:bg-black/5 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{
        backgroundColor: getColor(),
        transition: 'background-color 0.3s ease'
      }}
    >
      <div className="absolute top-4 right-4 flex gap-4">
        <div className="bg-white/90 rounded-lg p-4 shadow-lg">
          <div className="space-y-4 mb-4">
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-800">
                Color Temperature
              </label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={warmth}
                onChange={(e) => setWarmth(parseFloat(e.target.value))}
                className="w-48"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-800">
                Brightness
              </label>
              <input
                type="range"
                min="0.5"
                max="1"
                step="0.01"
                value={brightness}
                onChange={(e) => setBrightness(parseFloat(e.target.value))}
                className="w-48"
              />
            </div>
          </div>

          <button
            onClick={exitFullscreen}
            className="w-full px-4 py-2 bg-primary text-white rounded-lg font-semibold hover:bg-opacity-90 transition-colors"
          >
            Exit Fullscreen
          </button>
        </div>
      </div>
    </div>
  )
}

