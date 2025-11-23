import { useState } from 'react'

interface ConsentModalProps {
  isOpen: boolean
  onConsent: (consented: boolean) => void
}

export default function ConsentModal({ isOpen, onConsent }: ConsentModalProps) {
  const [audioConsent, setAudioConsent] = useState(false)
  const [videoConsent, setVideoConsent] = useState(false)
  const [storageConsent, setStorageConsent] = useState(false)

  if (!isOpen) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (audioConsent && videoConsent) {
      onConsent(true)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" role="dialog" aria-modal="true" aria-labelledby="consent-title">
      <div className="card p-8 max-w-2xl max-h-[90vh] overflow-y-auto">
        <h2 id="consent-title" className="text-2xl font-bold mb-4 text-black">Consent & Privacy</h2>
        
        <div className="space-y-4 mb-6">
          <p className="text-black/70">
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
                <p className="text-sm text-black/60">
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
                <p className="text-sm text-black/60">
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
                <p className="text-sm text-black/60">
                  Allow storing session data for 7 days. You can opt-out and use ephemeral-only analysis.
                </p>
              </div>
            </label>
          </div>

          <div className="bg-black/5 p-4 rounded-xl border border-black/10">
            <p className="text-sm text-black/70">
              <strong className="text-black">Privacy Note:</strong> All data is processed locally when possible. Stored data is encrypted and automatically deleted after 7 days. You can request immediate deletion at any time.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex gap-4">
          <button
            type="button"
            onClick={() => onConsent(false)}
            className="btn-secondary px-6 py-2"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!audioConsent || !videoConsent}
            className="btn-primary px-6 py-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            I Consent & Continue
          </button>
        </form>
      </div>
    </div>
  )
}

