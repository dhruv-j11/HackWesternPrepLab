import { useState, useEffect } from 'react'

export default function AccessibilityControls() {
  const [highContrast, setHighContrast] = useState(false)
  const [showCaptions, setShowCaptions] = useState(true)

  // Load from localStorage and sync with SettingsDrawer
  useEffect(() => {
    const saved = localStorage.getItem('highContrast') === 'true'
    setHighContrast(saved)
    if (saved) {
      document.body.classList.add('hc')
    }

    // Listen for changes from SettingsDrawer
    const handleHighContrastChange = (e) => {
      setHighContrast(e.detail.enabled)
    }

    window.addEventListener('highContrastChanged', handleHighContrastChange)
    return () => {
      window.removeEventListener('highContrastChanged', handleHighContrastChange)
    }
  }, [])

  const toggleHighContrast = () => {
    const newValue = !highContrast
    setHighContrast(newValue)
    localStorage.setItem('highContrast', newValue.toString())
    
    if (newValue) {
      document.body.classList.add('hc')
    } else {
      document.body.classList.remove('hc')
    }

    // Notify SettingsDrawer if open
    window.dispatchEvent(new CustomEvent('highContrastChanged', { detail: { enabled: newValue } }))
  }

  return (
    <div className="fixed bottom-4 right-4 z-40">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <div className="bg-white rounded-lg shadow-lg p-4 border border-gray-200">
        <h3 className="text-sm font-semibold mb-2">Accessibility</h3>
        <div className="space-y-2">
          <label className="flex items-center gap-2 cursor-pointer text-sm">
            <input
              type="checkbox"
              checked={highContrast}
              onChange={toggleHighContrast}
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
