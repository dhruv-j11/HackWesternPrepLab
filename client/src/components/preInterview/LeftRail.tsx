export default function LeftRail({ preset, onPresetChange, onStart, currentStep, onSettingsClick, sessionActive }) {
  const PRESETS = {
    behavioral: { name: 'Behavioral', icon: '💼' },
    hr: { name: 'HR Screening', icon: '👔' },
    sales: { name: 'Sales', icon: '📊' },
    consulting: { name: 'Consulting', icon: '🎯' },
  }

  const startLabel = sessionActive ? "Restart Session" : "Start Session"

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col p-4 h-full left-rail">

      <div className="flex-1" />

      <div className="space-y-4 mt-auto">
        <button
          onClick={onStart}
          className="w-full px-4 py-3 bg-black text-white rounded-lg font-semibold hover:bg-opacity-90 transition-colors focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 shadow-lg"
          aria-label={startLabel}
        >
          {startLabel}
        </button>

        <button
          onClick={onSettingsClick}
          className="w-full px-4 py-2 border border-black/10 rounded-lg hover:bg-black/5 transition-colors focus:outline-none focus:ring-2 focus:ring-black"
          aria-label="Open Settings"
        >
          Settings
        </button>
      </div>

      {currentStep && (
        <div className="mt-4 p-3 bg-black/5 rounded-lg">
          <p className="text-sm text-black/60">Status: <span className="font-semibold capitalize">{currentStep}</span></p>
        </div>
      )}
    </aside>
  )
}
