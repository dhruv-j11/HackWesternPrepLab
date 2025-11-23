import { useState, useEffect } from 'react'

export default function SessionHistory() {
  const [sessions, setSessions] = useState([])

  useEffect(() => {
    // Load from localStorage
    const stored = localStorage.getItem('interviewPrepSessions')
    if (stored) {
      try {
        setSessions(JSON.parse(stored))
      } catch (e) {
        console.error('Error loading session history:', e)
      }
    }
  }, [])

  const clearHistory = () => {
    localStorage.removeItem('interviewPrepSessions')
    setSessions([])
  }

  if (sessions.length === 0) {
    return (
      <div className="card p-4">
        <h3 className="font-semibold mb-2">Session History</h3>
        <p className="text-sm text-black/50">No previous sessions</p>
      </div>
    )
  }

  return (
    <div className="card p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold">Session History</h3>
        <button
          onClick={clearHistory}
          className="text-xs text-black/80 hover:underline"
        >
          Clear
        </button>
      </div>
      <div className="space-y-2 max-h-48 overflow-y-auto">
        {sessions.slice(-5).reverse().map((session, idx) => (
          <div key={idx} className="text-sm p-2 bg-black/5 rounded">
            <div className="flex justify-between">
              <span className="font-medium">{session.preset || 'Unknown'}</span>
              <span className="text-black/50 text-xs">
                {new Date(session.timestamp).toLocaleDateString()}
              </span>
            </div>
            {session.score && (
              <div className="text-xs text-black/60 mt-1">
                Score: {session.score}/100
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export function saveSessionToHistory(sessionData) {
  try {
    const stored = localStorage.getItem('interviewPrepSessions')
    const sessions = stored ? JSON.parse(stored) : []
    
    sessions.push({
      ...sessionData,
      timestamp: Date.now(),
    })

    // Keep only last 20 sessions
    const recent = sessions.slice(-20)
    localStorage.setItem('interviewPrepSessions', JSON.stringify(recent))
  } catch (e) {
    console.error('Error saving session:', e)
  }
}

