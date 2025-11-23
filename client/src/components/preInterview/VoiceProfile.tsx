import { getWPMLabel } from '../../lib/userFriendlyLabels'

interface VoiceProfileProps {
  voiceProfile: any
}

export default function VoiceProfile({ voiceProfile }: VoiceProfileProps) {
  if (!voiceProfile || !voiceProfile.summary) {
    return null
  }

  return (
    <div className="card p-4">
      <h3 className="font-semibold mb-3">Voice Profile</h3>
      
      <div className="space-y-3">
        {voiceProfile.pitchVariability && (
          <div className="flex justify-between items-center">
            <span className="text-sm text-black/60">Voice Stability</span>
            <span className="text-sm font-semibold">{voiceProfile.pitchVariability}</span>
          </div>
        )}
        
        {voiceProfile.speakingPace && (
          <div className="flex justify-between items-center">
            <span className="text-sm text-black/60">Speaking Pace</span>
            <span className="text-sm font-semibold">{voiceProfile.speakingPace}</span>
          </div>
        )}
        
        {voiceProfile.volumeTrend && voiceProfile.volumeTrend !== 'Insufficient data' && (
          <div className="flex justify-between items-center">
            <span className="text-sm text-black/60">Volume</span>
            <span className="text-sm font-semibold">{voiceProfile.volumeTrend}</span>
          </div>
        )}
      </div>

      {voiceProfile.summary && (
        <div className="mt-4 p-3 bg-black/5 rounded-lg">
          <p className="text-sm text-black/70">{voiceProfile.summary}</p>
        </div>
      )}
    </div>
  )
}

