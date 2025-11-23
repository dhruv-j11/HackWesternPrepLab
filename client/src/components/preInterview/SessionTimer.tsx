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
    <div className="card p-4">
      <div className="flex items-center justify-between">
        <span className="text-sm text-black/60">Session Time</span>
        <span className="text-xl font-mono font-semibold text-black">
          {formatTime(elapsed)}
        </span>
      </div>
    </div>
  )
}

