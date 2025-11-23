import { useState, useEffect } from 'react'

const PRESETS = {
  behavioral: { name: 'Behavioral', icon: '💼' },
  hr: { name: 'HR Screening', icon: '👔' },
  sales: { name: 'Sales', icon: '📊' },
  consulting: { name: 'Consulting', icon: '🎯' },
  custom: { name: 'Custom', icon: '⚙️' }
}

/**
 * Smart Preset Dropdown
 * Single dropdown in left rail, persisted to localStorage
 * onChange only sets UI parameters - does NOT auto-start session
 */
export default function PresetDropdown({ onPresetChange }) {
  const [selectedPreset, setSelectedPreset] = useState('')

  // Load persisted preset from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('interviewPrepPreset')
    if (saved && PRESETS[saved]) {
      setSelectedPreset(saved)
      if (onPresetChange) {
        onPresetChange(saved)
      }
    }
  }, [onPresetChange])

  const handleChange = (e) => {
    const preset = e.target.value
    setSelectedPreset(preset)
    
    // Persist to localStorage
    if (preset) {
      localStorage.setItem('interviewPrepPreset', preset)
    } else {
      localStorage.removeItem('interviewPrepPreset')
    }
    
    // Notify parent (only sets UI parameters, does NOT start session)
    if (onPresetChange) {
      onPresetChange(preset)
    }
  }

  return (
    <div className="mb-6">
      <label htmlFor="preset-select" className="block text-sm font-semibold mb-2">
        Interview Preset
      </label>
      <select
        id="preset-select"
        value={selectedPreset}
        onChange={handleChange}
        className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent1"
        aria-label="Select interview preset"
      >
        <option value="">Select preset...</option>
        {Object.entries(PRESETS).map(([key, { name, icon }]) => (
          <option key={key} value={key}>
            {icon} {name}
          </option>
        ))}
      </select>
    </div>
  )
}

