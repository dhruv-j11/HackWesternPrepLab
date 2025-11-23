export default function LandingPage({ onStart }) {
  return (
    <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-primary via-accent1 to-accent2 p-8">
      <div className="max-w-2xl text-center text-white">
        <h1 className="text-5xl font-bold mb-4">InterviewPrep</h1>
        <p className="text-xl mb-2 opacity-90">Pre-Interview Suite</p>
        <p className="text-lg mb-8 opacity-80">
          Reduce anxiety, optimize your environment, and boost readiness with automated checks and guided warmups.
        </p>
        
        <div className="space-y-4 mb-8">
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
            <h3 className="font-semibold mb-2">✨ What You'll Get</h3>
            <ul className="text-left space-y-2 text-sm">
              <li>✓ Real-time environment diagnostics (lighting, noise, posture)</li>
              <li>✓ Guided breathing and vocal warmups</li>
              <li>✓ Practice question with live feedback</li>
              <li>✓ Session-ready score and actionable checklist</li>
            </ul>
          </div>
        </div>

        <button
          onClick={onStart}
          className="px-8 py-4 bg-white text-primary rounded-lg font-bold text-lg hover:bg-opacity-90 transition-all transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-white focus:ring-opacity-50"
          aria-label="Start Pre-Interview"
        >
          Start Pre-Interview
        </button>

        <p className="mt-6 text-sm opacity-70">
          Camera and microphone access required. All processing happens locally when possible.
        </p>
      </div>
    </div>
  )
}

