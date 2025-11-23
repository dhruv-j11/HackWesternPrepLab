import { useState, useEffect } from 'react'

export default function AccessibilityControls() {
  const [darkMode, setDarkMode] = useState(false)

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('darkMode') === 'true'
    setDarkMode(saved)
    if (saved) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }

    // Listen for changes from SettingsDrawer
    const handleDarkModeChange = (e: CustomEvent) => {
      setDarkMode(e.detail.enabled)
    }

    window.addEventListener('darkModeChanged', handleDarkModeChange as EventListener)
    return () => {
      window.removeEventListener('darkModeChanged', handleDarkModeChange as EventListener)
    }
  }, [])

  const toggleDarkMode = () => {
    const newValue = !darkMode
    setDarkMode(newValue)
    localStorage.setItem('darkMode', newValue.toString())
    
    if (newValue) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }

    // Notify SettingsDrawer if open
    window.dispatchEvent(new CustomEvent('darkModeChanged', { detail: { enabled: newValue } }))
  }

  return (
    <div className="fixed bottom-4 right-4 z-40">
      <div className="card p-4 shadow-lg">
        <h3 className="text-sm font-semibold mb-2 text-black">Accessibility</h3>
        <div className="space-y-2">
          <label className="flex items-center gap-2 cursor-pointer text-sm">
            <input
              type="checkbox"
              checked={darkMode}
              onChange={toggleDarkMode}
              className="rounded"
              aria-label="Toggle dark mode"
            />
            <span className="text-black/70">Dark Mode</span>
          </label>
        </div>
      </div>
    </div>
  )
}
