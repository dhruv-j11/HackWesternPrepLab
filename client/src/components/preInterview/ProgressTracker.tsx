import { useEffect, useState } from 'react'

const STEPS = [
  { id: 'consent', label: 'Consent', icon: '✓' },
  { id: 'check', label: 'Environment Check', icon: '🔍' },
  { id: 'warmup', label: 'Breathing', icon: '🧘' },
  { id: 'voice', label: 'Voice Exercises', icon: '💬' },
  { id: 'results', label: 'Results', icon: '📊' },
]

interface ProgressTrackerProps {
  currentStep: string
}

export default function ProgressTracker({ currentStep }: ProgressTrackerProps) {
  const [completedSteps, setCompletedSteps] = useState([])

  useEffect(() => {
    const stepIndex = STEPS.findIndex(s => s.id === currentStep)
    if (stepIndex >= 0) {
      setCompletedSteps(STEPS.slice(0, stepIndex).map(s => s.id))
    }
  }, [currentStep])

  const getStepStatus = (stepId) => {
    if (stepId === currentStep) return 'current'
    if (completedSteps.includes(stepId)) return 'completed'
    return 'pending'
  }

  return (
    <div className="card p-4">
      <h3 className="font-semibold mb-4">Progress</h3>
      <div className="space-y-3">
        {STEPS.map((step, index) => {
          const status = getStepStatus(step.id)
          return (
            <div key={step.id} className="flex items-center gap-3">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                  status === 'completed'
                    ? 'bg-black text-white'
                    : status === 'current'
                    ? 'bg-black text-white'
                    : 'bg-black/10 text-black/50'
                }`}
              >
                {status === 'completed' ? '✓' : step.icon}
              </div>
              <span
                className={`text-sm ${
                  status === 'current'
                    ? 'font-semibold text-black'
                    : status === 'completed'
                    ? 'text-black/60'
                    : 'text-black/40'
                }`}
              >
                {step.label}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

