export default function LeftRail({ preset, onPresetChange, onStart, currentStep, onSettingsClick }) {
  const PRESETS = {
    behavioral: { name: 'Behavioral', icon: '💼' },
    hr: { name: 'HR Screening', icon: '👔' },
    sales: { name: 'Sales', icon: '📊' },
    consulting: { name: 'Consulting', icon: '🎯' },
  }

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col p-4">
      <div className="mb-6">
        <h2 className="text-lg font-semibold mb-4">Smart Presets</h2>
        <select
          value={preset || ''}
          onChange={(e) => onPresetChange(e.target.value)}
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

      <div className="flex-1 flex flex-col justify-end space-y-4">
        <button
          onClick={onStart}
          className="w-full px-4 py-3 bg-accent1 text-white rounded-lg font-semibold hover:bg-opacity-90 transition-colors focus:outline-none focus:ring-2 focus:ring-accent1 focus:ring-offset-2"
          aria-label="Start Session"
        >
          Start Session
        </button>

        <button
          onClick={onSettingsClick}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-accent1"
          aria-label="Open Settings"
        >
          Settings
        </button>
      </div>

      {currentStep && (
        <div className="mt-4 p-3 bg-neutral rounded-lg">
          <p className="text-sm text-gray-600">Status: <span className="font-semibold capitalize">{currentStep}</span></p>
        </div>
      )}
    </aside>
  )
}

