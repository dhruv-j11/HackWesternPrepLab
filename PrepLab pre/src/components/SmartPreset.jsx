import { useState, useEffect } from 'react'

const PRESET_TEMPLATES = {
  behavioral: {
    name: 'Behavioral',
    icon: '💼',
    warmups: ['breathing', 'vocal'],
    coaching: 'confident'
  },
  hr: {
    name: 'HR Screening',
    icon: '👔',
    warmups: ['breathing', 'vocal'],
    coaching: 'professional'
  },
  sales: {
    name: 'Sales',
    icon: '📊',
    warmups: ['breathing', 'vocal'],
    coaching: 'energetic'
  },
  consulting: {
    name: 'Consulting',
    icon: '🎯',
    warmups: ['breathing', 'vocal'],
    coaching: 'analytical'
  },
  'ai-startup': {
    name: 'AI Startup Track',
    icon: '🤖',
    warmups: ['breathing', 'vocal'],
    coaching: 'innovative'
  },
  'health': {
    name: 'Health Track',
    icon: '🏥',
    warmups: ['breathing', 'vocal'],
    coaching: 'compassionate'
  },
  'finance': {
    name: 'Finance Track',
    icon: '💰',
    warmups: ['breathing', 'vocal'],
    coaching: 'precise'
  }
}

export default function SmartPreset({ onPresetSelect, onSavePreset }) {
  const [savedPresets, setSavedPresets] = useState([])
  const [selectedPreset, setSelectedPreset] = useState(null)

  useEffect(() => {
    // Load saved presets from localStorage
    const saved = localStorage.getItem('interviewPrepPresets')
    if (saved) {
      try {
        setSavedPresets(JSON.parse(saved))
      } catch (e) {
        console.error('Error loading presets:', e)
      }
    }
  }, [])

  const handlePresetSelect = (presetKey) => {
    setSelectedPreset(presetKey)
    if (onPresetSelect) {
      onPresetSelect(presetKey)
    }
  }

  const handleSavePreset = () => {
    if (!selectedPreset) return

    const presetData = {
      key: selectedPreset,
      ...PRESET_TEMPLATES[selectedPreset],
      savedAt: Date.now()
    }

    const updated = [...savedPresets.filter(p => p.key !== selectedPreset), presetData]
    setSavedPresets(updated)
    localStorage.setItem('interviewPrepPresets', JSON.stringify(updated))
    
    if (onSavePreset) {
      onSavePreset(presetData)
    }
  }

  return (
    <div className="bg-white rounded-lg p-4 card-elevation">
      <h3 className="font-semibold mb-3">Smart Presets</h3>
      
      <div className="space-y-2 mb-4">
        {Object.entries(PRESET_TEMPLATES).map(([key, preset]) => (
          <button
            key={key}
            onClick={() => handlePresetSelect(key)}
            className={`w-full text-left p-3 rounded-lg border-2 transition-colors ${
              selectedPreset === key
                ? 'border-accent1 bg-accent1 bg-opacity-10'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="text-xl">{preset.icon}</span>
              <span className="font-medium">{preset.name}</span>
            </div>
          </button>
        ))}
      </div>

      {selectedPreset && (
        <button
          onClick={handleSavePreset}
          className="w-full px-4 py-2 bg-accent1 text-white rounded-lg font-semibold hover:bg-opacity-90 transition-colors"
        >
          Save as My Preset
        </button>
      )}

      {savedPresets.length > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <h4 className="text-sm font-semibold mb-2">My Presets</h4>
          <div className="space-y-1">
            {savedPresets.map((preset) => (
              <button
                key={preset.key}
                onClick={() => handlePresetSelect(preset.key)}
                className="w-full text-left p-2 rounded hover:bg-gray-50 text-sm flex items-center gap-2"
              >
                <span>{preset.icon}</span>
                <span>{preset.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

