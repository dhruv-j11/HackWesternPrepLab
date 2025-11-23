export default function SettingsDrawer({ isOpen, onClose }) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end justify-end" onClick={onClose}>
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

          <div>
            <h3 className="font-semibold mb-3">Warmup Duration</h3>
            <select className="w-full p-2 border border-gray-300 rounded-lg">
              <option>30 seconds</option>
              <option>60 seconds</option>
              <option>90 seconds</option>
            </select>
          </div>

          <div>
            <h3 className="font-semibold mb-3">Voice Settings</h3>
            <select className="w-full p-2 border border-gray-300 rounded-lg">
              <option>Default</option>
              <option>Calm</option>
              <option>Energetic</option>
            </select>
          </div>

          <div>
            <h3 className="font-semibold mb-3">Accessibility</h3>
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" className="rounded" />
              <span className="text-sm">High contrast mode</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer mt-2">
              <input type="checkbox" className="rounded" defaultChecked />
              <span className="text-sm">Show captions</span>
            </label>
          </div>

          <div>
            <h3 className="font-semibold mb-3">API Integration</h3>
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" className="rounded" defaultChecked />
              <span className="text-sm">Enable ElevenLabs TTS</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer mt-2">
              <input type="checkbox" className="rounded" />
              <span className="text-sm">Enable Voiceflow integration</span>
            </label>
          </div>

          <button
            onClick={onClose}
            className="w-full px-4 py-2 bg-accent1 text-white rounded-lg font-semibold hover:bg-opacity-90 transition-colors"
          >
            Save Settings
          </button>
        </div>
      </div>
    </div>
  )
}

