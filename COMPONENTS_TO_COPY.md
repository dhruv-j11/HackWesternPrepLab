# Components Migration Guide

## Status: In Progress

All components from `PrepLab pre/src/components` need to be copied to `client/src/components/preInterview` and converted from JSX to TSX.

### Already Copied ✅
- ErrorBoundary.tsx
- Header.tsx
- LandingPage.tsx
- SessionTimer.tsx
- ProgressTracker.tsx
- ConsentModal.tsx
- PresetDropdown.tsx
- TipsPanel.tsx

### Need to Copy (Critical - Used in App.jsx)
1. CameraCard.jsx → CameraCard.tsx (Complex - MediaPipe integration)
2. LightingPanel.jsx → LightingPanel.tsx (Complex - Histogram analysis)
3. NoisePanel.jsx → NoisePanel.tsx (Complex - Audio analysis)
4. PosturePanel.jsx → PosturePanel.tsx (Complex - Posture analysis)
5. BreathingPlayer.jsx → BreathingPlayer.tsx (Complex - TTS integration)
6. VoiceExercises.jsx → VoiceExercises.tsx (Complex - TTS integration)
7. ResultsCard.jsx → ResultsCard.tsx (Medium - Report generation)
8. FinalScore.jsx → FinalScore.tsx (Simple)
9. EmailReport.jsx → EmailReport.tsx (Medium)
10. VoiceProfile.jsx → VoiceProfile.tsx (Simple)
11. SettingsDrawer.jsx → SettingsDrawer.tsx (Medium)
12. FullscreenBacklight.jsx → FullscreenBacklight.tsx (Medium)
13. AccessibilityControls.jsx → AccessibilityControls.tsx (Simple)

### Optional Components
- SessionHistory.jsx
- ConfidenceMeter.jsx
- SmartPreset.jsx
- WarmupPlayer.jsx
- CameraPanel.jsx
- LeftRail.jsx

## Next Steps
1. Copy remaining critical components
2. Create PreInterview.tsx page (based on App.jsx logic)
3. Add route to main App.tsx
4. Update main.tsx with SessionProvider and ErrorBoundary

