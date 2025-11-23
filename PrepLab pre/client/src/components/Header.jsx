export default function Header() {
  return (
    <header className="bg-primary text-white px-6 py-4 shadow-md">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold">InterviewPrep</h1>
          <span className="text-sm opacity-80">Pre-Interview Suite</span>
        </div>
        <nav className="flex items-center gap-4">
          <button 
            className="px-4 py-2 rounded-lg bg-accent1 hover:bg-opacity-90 transition-colors"
            aria-label="Start Pre-Interview"
          >
            Start Pre-Interview
          </button>
        </nav>
      </div>
    </header>
  )
}

