export default function Header({ onStartClick, sessionActive = false }) {
  const startLabel = sessionActive ? "Restart Session" : "Start Pre-Interview"
  
  return (
    <header className="bg-white border-b border-black/10 px-6 py-4 shadow-sm">
      <div className="flex items-center justify-between max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold gradient-text">PrepLab</h1>
          <span className="text-sm text-black/60">Pre-Interview Suite</span>
        </div>
        <nav className="flex items-center gap-4">
          <button 
            onClick={onStartClick}
            className="btn-primary px-4 py-2 text-sm"
            aria-label={startLabel}
          >
            {startLabel}
          </button>
        </nav>
      </div>
    </header>
  )
}
