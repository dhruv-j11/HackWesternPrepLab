import { useState } from 'react'

export default function ConsentModal({ isOpen, onConsent }) {
  const [audioConsent, setAudioConsent] = useState(false)
  const [videoConsent, setVideoConsent] = useState(false)
  const [storageConsent, setStorageConsent] = useState(false)

  if (!isOpen) return null

  const handleSubmit = (e) => {
    e.preventDefault()
    if (audioConsent && videoConsent) {
      onConsent(true)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" role="dialog" aria-modal="true" aria-labelledby="consent-title">
      <div className="bg-white rounded-lg p-8 max-w-2xl max-h-[90vh] overflow-y-auto">
        <h2 id="consent-title" className="text-2xl font-bold mb-4">Consent & Privacy</h2>
        
        <div className="space-y-4 mb-6">
          <p className="text-gray-700">
            InterviewPrep needs access to your camera and microphone to analyze your environment and provide personalized feedback.
          </p>

          <div className="space-y-3">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={audioConsent}
                onChange={(e) => setAudioConsent(e.target.checked)}
                className="mt-1"
                aria-required="true"
              />
              <div>
                <span className="font-semibold">Audio Recording</span>
                <p className="text-sm text-gray-600">
                  I consent to audio recording for noise analysis and vocal warmup feedback.
                </p>
              </div>
            </label>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={videoConsent}
                onChange={(e) => setVideoConsent(e.target.checked)}
                className="mt-1"
                aria-required="true"
              />
              <div>
                <span className="font-semibold">Video Recording</span>
                <p className="text-sm text-gray-600">
                  I consent to video recording for lighting, posture, and face analysis.
                </p>
              </div>
            </label>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={storageConsent}
                onChange={(e) => setStorageConsent(e.target.checked)}
                className="mt-1"
              />
              <div>
                <span className="font-semibold">Data Storage (Optional)</span>
                <p className="text-sm text-gray-600">
                  Allow storing session data for 7 days. You can opt-out and use ephemeral-only analysis.
                </p>
              </div>
            </label>
          </div>

          <div className="bg-neutral p-4 rounded-lg">
            <p className="text-sm text-gray-700">
              <strong>Privacy Note:</strong> All data is processed locally when possible. Stored data is encrypted and automatically deleted after 7 days. You can request immediate deletion at any time.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex gap-4">
          <button
            type="button"
            onClick={() => onConsent(false)}
            className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!audioConsent || !videoConsent}
            className="px-6 py-2 bg-accent1 text-white rounded-lg font-semibold hover:bg-opacity-90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            I Consent & Continue
          </button>
        </form>
      </div>
    </div>
  )
}

