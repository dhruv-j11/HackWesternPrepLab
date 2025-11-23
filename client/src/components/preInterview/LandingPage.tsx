export default function LandingPage({ onStart }: { onStart: () => void }) {
  return (
    <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-white via-black/5 to-white p-8">
      <div className="max-w-2xl text-center">
        <h1 className="text-5xl md:text-6xl font-bold mb-4 gradient-text">Pre-Interview Prep</h1>
        <p className="text-xl mb-2 text-black/80">Optimize Your Setup</p>
        <p className="text-lg mb-8 text-black/60">
          Reduce anxiety, optimize your environment, and boost readiness with automated checks and guided warmups.
        </p>
        
        <div className="space-y-4 mb-8">
          <div className="card text-left">
            <h3 className="font-semibold mb-3 text-black">✨ What You'll Get</h3>
            <ul className="space-y-2 text-sm text-black/70">
              <li className="flex items-start gap-2">
                <span className="text-black mt-1">•</span>
                <span>Real-time environment diagnostics (lighting, noise, posture)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-black mt-1">•</span>
                <span>Guided breathing and vocal warmups</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-black mt-1">•</span>
                <span>Practice question with live feedback</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-black mt-1">•</span>
                <span>Session-ready score and actionable checklist</span>
              </li>
            </ul>
          </div>
        </div>

        <button
          onClick={onStart}
          className="btn-primary px-8 py-4 text-lg transform hover:scale-105 transition-all duration-300"
          aria-label="Start Pre-Interview"
        >
          Start Pre-Interview
        </button>

        <p className="mt-6 text-sm text-black/50">
          Camera and microphone access required. All processing happens locally when possible.
        </p>
      </div>
    </div>
  )
}

