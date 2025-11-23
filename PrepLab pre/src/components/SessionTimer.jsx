import { useState, useEffect } from 'react'

export default function SessionTimer({ startTime }) {
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    if (!startTime) return

    const interval = setInterval(() => {
      const now = Date.now()
      const diff = Math.floor((now - startTime) / 1000)
      setElapsed(diff)
    }, 1000)

    return () => clearInterval(interval)
  }, [startTime])

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  if (!startTime) return null

  return (
    <div className="bg-white rounded-lg p-4 card-elevation">
      <div className="flex items-center justify-between">
        <span className="text-sm text-gray-600">Session Time</span>
        <span className="text-xl font-mono font-semibold text-accent1">
          {formatTime(elapsed)}
        </span>
      </div>
    </div>
  )
}

