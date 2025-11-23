# Refactoring Progress - Pre-Interview Suite

## ✅ Completed

### 1. Layout & Camera (16:9 Aspect Ratio)
- ✅ Updated `layout.css` with fixed 16:9 aspect ratio using padding trick
- ✅ Created `CameraCard.jsx` with proper overlay canvas
- ✅ 3-column grid layout (280px / 1fr / 360px)
- ✅ Overlays absolutely positioned (no layout shifts)

### 2. Remove Practice/STT
- ✅ Deleted `MiniPractice.jsx`
- ✅ Removed imports and references from `App.jsx`
- ✅ Removed practice step from flow

### 3. Breathing 4-7-8
- ✅ Created `BreathingPlayer.jsx` with:
  - 4-7-8 cycle (19s per cycle)
  - Audio preloading
  - Progress bars (cycle + sequence)
  - Authoritative timing with requestAnimationFrame
  - TTS fallback

### 4. Smart Presets
- ✅ Created `PresetDropdown.jsx` with localStorage persistence
- ✅ Removed duplicate preset UI from LeftRail

## 🚧 In Progress

### 5. SendGrid Backend
- Need to create `/send-report` endpoint
- Need to add SendGrid integration

### 6. Noise Detection Sensitivity
- Need to increase thresholds
- Need to add sensitivity slider

### 7. Face Processing
- Need to restore red heatmap overlay
- Need to fix head-pose math (already improved in headPose.js)
- Need calibration routine

### 8. ElevenLabs TTS Caching
- Need to create `/request-tts` endpoint with R2 caching
- Need to update frontend to use it

### 9. Accessibility
- Need high-contrast toggle
- Need keyboard navigation fixes

### 10. Remove Raw Stats
- Need to ensure all components use user-friendly labels

### 11. Restart Session Button
- Need to update button label logic

## 📋 Next Steps

1. Update App.jsx to use CameraCard instead of CameraPanel
2. Create SendGrid backend endpoint
3. Update noise detection sensitivity
4. Add heatmap overlay to CameraCard
5. Create ElevenLabs TTS endpoint with R2 caching
6. Add high-contrast toggle
7. Update all labels to be user-friendly
8. Fix restart session button

## Files Modified

- `src/styles/layout.css` - Fixed 16:9 aspect ratio
- `src/components/CameraCard.jsx` - New component with heatmap support
- `src/components/BreathingPlayer.jsx` - New 4-7-8 breathing
- `src/components/PresetDropdown.jsx` - New preset selector
- `src/App.jsx` - Removed MiniPractice, added BreathingPlayer
- `src/components/LeftRail.jsx` - Removed duplicate preset UI

## Files Deleted

- `src/components/MiniPractice.jsx`

