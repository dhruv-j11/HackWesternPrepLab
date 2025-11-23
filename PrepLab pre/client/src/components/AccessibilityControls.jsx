import { useState, useEffect } from 'react'

export default function AccessibilityControls() {
  const [highContrast, setHighContrast] = useState(false)
  const [showCaptions, setShowCaptions] = useState(true)

  useEffect(() => {
    // Apply high contrast mode
    if (highContrast) {
      document.documentElement.classList.add('high-contrast')
    } else {
      document.documentElement.classList.remove('high-contrast')
    }
  }, [highContrast])

  return (
    <div className="fixed bottom-4 right-4 z-40">
      <div className="bg-white rounded-lg shadow-lg p-4 border border-gray-200">
        <h3 className="text-sm font-semibold mb-2">Accessibility</h3>
        <div className="space-y-2">
          <label className="flex items-center gap-2 cursor-pointer text-sm">
            <input
              type="checkbox"
              checked={highContrast}
              onChange={(e) => setHighContrast(e.target.checked)}
              className="rounded"
              aria-label="Toggle high contrast mode"
            />
            <span>High Contrast</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer text-sm">
            <input
              type="checkbox"
              checked={showCaptions}
              onChange={(e) => setShowCaptions(e.target.checked)}
              className="rounded"
              aria-label="Toggle captions"
            />
            <span>Show Captions</span>
          </label>
        </div>
      </div>
    </div>
  )
}

