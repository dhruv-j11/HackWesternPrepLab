import { useState, useEffect } from 'react'

interface SettingsDrawerProps {
  isOpen: boolean
  onClose: () => void
}

export default function SettingsDrawer({ isOpen, onClose }: SettingsDrawerProps) {
  const [darkMode, setDarkMode] = useState(false)
  const [showHeatmap, setShowHeatmap] = useState(false)
  const [noiseSensitivity, setNoiseSensitivity] = useState(0.8)
  const [autoAdvance, setAutoAdvance] = useState(false)

  // Load settings from localStorage
  useEffect(() => {
    const savedDarkMode = localStorage.getItem('darkMode') === 'true'
    const savedHeatmap = localStorage.getItem('showHeatmap') === 'true'
    const savedSensitivity = parseFloat(localStorage.getItem('noiseSensitivity') || '0.8')
    const savedAutoAdvance = localStorage.getItem('autoAdvance') === 'true'
    
    setDarkMode(savedDarkMode)
    setShowHeatmap(savedHeatmap)
    setNoiseSensitivity(savedSensitivity)
    setAutoAdvance(savedAutoAdvance)
    
    // Apply dark mode immediately
    if (savedDarkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [])

  const handleDarkModeChange = (checked: boolean) => {
    setDarkMode(checked)
    localStorage.setItem('darkMode', checked.toString())
    if (checked) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
    // Notify parent if needed
    if (window.dispatchEvent) {
      window.dispatchEvent(new CustomEvent('darkModeChanged', { detail: { enabled: checked } }))
    }
  }

  const handleHeatmapChange = (checked) => {
    setShowHeatmap(checked)
    localStorage.setItem('showHeatmap', checked.toString())
    // Notify parent
    if (window.dispatchEvent) {
      window.dispatchEvent(new CustomEvent('heatmapChanged', { detail: { enabled: checked } }))
    }
  }

  const handleSensitivityChange = (value) => {
    setNoiseSensitivity(parseFloat(value))
    localStorage.setItem('noiseSensitivity', value.toString())
    // Notify parent
    if (window.dispatchEvent) {
      window.dispatchEvent(new CustomEvent('noiseSensitivityChanged', { detail: { value: parseFloat(value) } }))
    }
  }

  const handleAutoAdvanceChange = (checked) => {
    setAutoAdvance(checked)
    localStorage.setItem('autoAdvance', checked.toString())
  }

  if (!isOpen) return null

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end justify-end" 
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Settings"
    >
      <div 
        className="bg-white w-96 h-full shadow-xl overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-black/10 flex items-center justify-between">
          <h2 className="text-xl font-bold">Settings</h2>
          <button
            onClick={onClose}
            className="text-black/50 hover:text-black/70"
            aria-label="Close settings"
          >
            ✕
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <h3 className="font-semibold mb-3 text-black">Accessibility</h3>
            <label className="flex items-center gap-3 cursor-pointer">
              <input 
                type="checkbox" 
                className="rounded" 
                checked={darkMode}
                onChange={(e) => handleDarkModeChange(e.target.checked)}
                aria-label="Toggle dark mode"
              />
              <span className="text-sm text-black/70">Dark Mode</span>
            </label>
          </div>

          <div>
            <h3 className="font-semibold mb-3">Camera & Face Processing</h3>
            <label className="flex items-center gap-3 cursor-pointer">
              <input 
                type="checkbox" 
                className="rounded" 
                checked={showHeatmap}
                onChange={(e) => handleHeatmapChange(e.target.checked)}
                aria-label="Show face quality heatmap"
              />
              <span className="text-sm">Show face quality heatmap</span>
            </label>
          </div>

          <div>
            <h3 className="font-semibold mb-3 text-black">Noise Detection</h3>
            <label className="block text-sm mb-2 text-black/70">
              Sensitivity: {noiseSensitivity.toFixed(1)}x (default: 0.8)
            </label>
            <input
              type="range"
              min="0.5"
              max="2.0"
              step="0.1"
              value={noiseSensitivity}
              onChange={(e) => handleSensitivityChange(e.target.value)}
              className="w-full"
              aria-label="Noise detection sensitivity"
            />
            <div className="flex justify-between text-xs text-black/50 mt-1">
              <span>Less Sensitive</span>
              <span>More Sensitive</span>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-3">Session Flow</h3>
            <label className="flex items-center gap-3 cursor-pointer">
              <input 
                type="checkbox" 
                className="rounded" 
                checked={autoAdvance}
                onChange={(e) => handleAutoAdvanceChange(e.target.checked)}
                aria-label="Auto-advance through checks"
              />
              <span className="text-sm">Auto-advance through checks</span>
            </label>
            <p className="text-xs text-black/50 mt-1">
              Automatically proceed through health checks without manual confirmation
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-3">Breathing Exercise</h3>
            <select className="w-full p-2 border border-black/10 rounded-lg" aria-label="Breathing cycles">
              <option value="1">1 cycle (19 seconds)</option>
              <option value="2" selected>2 cycles (38 seconds)</option>
              <option value="3">3 cycles (57 seconds)</option>
            </select>
          </div>

          <div>
            <h3 className="font-semibold mb-3">Privacy</h3>
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" className="rounded" defaultChecked />
              <span className="text-sm">Store session data (7 days)</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer mt-2">
              <input type="checkbox" className="rounded" />
              <span className="text-sm">Ephemeral-only analysis</span>
            </label>
          </div>

          <button
            onClick={onClose}
            className="w-full px-4 py-2 bg-black text-white rounded-lg font-semibold hover:bg-opacity-90 transition-colors focus:outline-none focus:ring-2 focus:ring-black"
            aria-label="Save settings and close"
          >
            Save Settings
          </button>
        </div>
      </div>
    </div>
  )
}
