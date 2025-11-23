import { useState, useEffect } from 'react'

const TIPS_BY_STEP = {
  check: [
    'Position yourself so your face is centered in the frame',
    'Ensure your camera is at eye level for better eye contact',
    'Check that your background is clean and professional',
  ],
  warmup: [
    'Take deep breaths to calm your nerves',
    'Speak clearly and at a moderate pace',
    'Practice your introduction out loud',
  ],
  practice: [
    'Use the STAR method: Situation, Task, Action, Result',
    'Pause before answering to collect your thoughts',
    'Maintain eye contact with the camera',
    'Speak confidently and avoid filler words',
  ],
  results: [
    'Review your metrics and identify areas for improvement',
    'Download your report for reference',
    'Take a few more deep breaths before the interview',
    'Remember: You\'ve got this!',
  ],
}

const GENERAL_TIPS = [
  {
    category: 'Environment',
    tips: [
      'Use natural lighting when possible',
      'Ensure your space is quiet and free from distractions',
      'Test your internet connection beforehand',
    ],
  },
  {
    category: 'Body Language',
    tips: [
      'Sit up straight and maintain good posture',
      'Smile naturally and show enthusiasm',
      'Use hand gestures moderately',
    ],
  },
  {
    category: 'Communication',
    tips: [
      'Listen carefully to questions before answering',
      'Speak clearly and at a moderate pace',
      'Ask clarifying questions if needed',
    ],
  },
]

export default function TipsPanel({ currentStep }) {
  const [activeCategory, setActiveCategory] = useState(null)

  const tips = TIPS_BY_STEP[currentStep] || []

  return (
    <div className="card p-3">
      <h3 className="font-semibold mb-2 text-black text-sm">Tips & Guidance</h3>

      {tips.length > 0 && (
        <div className="mb-2">
          <h4 className="text-xs font-medium text-black/70 mb-1">For This Step:</h4>
          <ul className="space-y-1">
            {tips.slice(0, 2).map((tip, idx) => (
              <li key={idx} className="text-xs text-black/60 flex items-start gap-1">
                <span className="text-black mt-0.5">•</span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="border-t border-gray-200 pt-2">
        <h4 className="text-xs font-medium text-black/70 mb-1">General Tips:</h4>
        <div className="space-y-1">
          {GENERAL_TIPS.slice(0, 2).map((category, idx) => (
            <div key={idx}>
              <button
                onClick={() => setActiveCategory(activeCategory === idx ? null : idx)}
                className="w-full text-left text-xs font-medium text-black hover:text-black/70 transition-colors"
              >
                {category.category} {activeCategory === idx ? '▼' : '▶'}
              </button>
              {activeCategory === idx && (
                <ul className="mt-1 ml-3 space-y-0.5">
                  {category.tips.slice(0, 2).map((tip, tipIdx) => (
                    <li key={tipIdx} className="text-xs text-black/60">
                      • {tip}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

