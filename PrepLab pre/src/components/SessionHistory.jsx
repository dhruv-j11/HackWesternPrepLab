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
      <div className="bg-white rounded-lg p-4 card-elevation">
        <h3 className="font-semibold mb-2">Session History</h3>
        <p className="text-sm text-gray-500">No previous sessions</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg p-4 card-elevation">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold">Session History</h3>
        <button
          onClick={clearHistory}
          className="text-xs text-danger hover:underline"
        >
          Clear
        </button>
      </div>
      <div className="space-y-2 max-h-48 overflow-y-auto">
        {sessions.slice(-5).reverse().map((session, idx) => (
          <div key={idx} className="text-sm p-2 bg-neutral rounded">
            <div className="flex justify-between">
              <span className="font-medium">{session.preset || 'Unknown'}</span>
              <span className="text-gray-500 text-xs">
                {new Date(session.timestamp).toLocaleDateString()}
              </span>
            </div>
            {session.score && (
              <div className="text-xs text-gray-600 mt-1">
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

