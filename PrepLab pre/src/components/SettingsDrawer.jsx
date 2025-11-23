import { useState, useEffect } from 'react'

export default function SettingsDrawer({ isOpen, onClose }) {
  const [highContrast, setHighContrast] = useState(false)
  const [showHeatmap, setShowHeatmap] = useState(false)
  const [noiseSensitivity, setNoiseSensitivity] = useState(1.5)
  const [autoAdvance, setAutoAdvance] = useState(false)

  // Load settings from localStorage
  useEffect(() => {
    const savedHighContrast = localStorage.getItem('highContrast') === 'true'
    const savedHeatmap = localStorage.getItem('showHeatmap') === 'true'
    const savedSensitivity = parseFloat(localStorage.getItem('noiseSensitivity') || '1.5')
    const savedAutoAdvance = localStorage.getItem('autoAdvance') === 'true'
    
    setHighContrast(savedHighContrast)
    setShowHeatmap(savedHeatmap)
    setNoiseSensitivity(savedSensitivity)
    setAutoAdvance(savedAutoAdvance)
    
    // Apply high contrast immediately
    if (savedHighContrast) {
      document.body.classList.add('hc')
    }
  }, [])

  const handleHighContrastChange = (checked) => {
    setHighContrast(checked)
    localStorage.setItem('highContrast', checked.toString())
    if (checked) {
      document.body.classList.add('hc')
    } else {
      document.body.classList.remove('hc')
    }
    // Notify parent if needed
    if (window.dispatchEvent) {
      window.dispatchEvent(new CustomEvent('highContrastChanged', { detail: { enabled: checked } }))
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
        <div className="p-6 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-xl font-bold">Settings</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
            aria-label="Close settings"
          >
            ✕
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <h3 className="font-semibold mb-3">Accessibility</h3>
            <label className="flex items-center gap-3 cursor-pointer">
              <input 
                type="checkbox" 
                className="rounded" 
                checked={highContrast}
                onChange={(e) => handleHighContrastChange(e.target.checked)}
                aria-label="Toggle high contrast mode"
              />
              <span className="text-sm">High contrast mode</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer mt-2">
              <input 
                type="checkbox" 
                className="rounded" 
                defaultChecked 
                aria-label="Show captions"
              />
              <span className="text-sm">Show captions</span>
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
            <h3 className="font-semibold mb-3">Noise Detection</h3>
            <label className="block text-sm mb-2">
              Sensitivity: {noiseSensitivity.toFixed(1)}x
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
            <div className="flex justify-between text-xs text-gray-500 mt-1">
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
            <p className="text-xs text-gray-500 mt-1">
              Automatically proceed through health checks without manual confirmation
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-3">Breathing Exercise</h3>
            <select className="w-full p-2 border border-gray-300 rounded-lg" aria-label="Breathing cycles">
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
            className="w-full px-4 py-2 bg-accent1 text-white rounded-lg font-semibold hover:bg-opacity-90 transition-colors focus:outline-none focus:ring-2 focus:ring-accent1"
            aria-label="Save settings and close"
          >
            Save Settings
          </button>
        </div>
      </div>
    </div>
  )
}
