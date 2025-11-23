# Debugging White Screen Issue

## Fixed Issues

1. ✅ **Removed circular dependency** - Fixed `evaluatePosture` to not use `require()` which doesn't work in browser
2. ✅ **Fixed consent flow** - Changed `currentStep` from 'ready' to 'check' after consent
3. ✅ **Added ErrorBoundary** - Catches React errors and shows helpful message
4. ✅ **Fixed CameraCard import** - Removed unused `calculateHeadPose` import
5. ✅ **Improved error handling** - Session start errors don't block UI

## How to Debug

1. **Open Browser DevTools** (F12)
2. **Check Console tab** for errors
3. **Check Network tab** for failed requests
4. **Check React DevTools** (if installed) for component state

## Common Causes

### 1. JavaScript Error
- Check Console for red errors
- Look for import/module errors
- Check for undefined function calls

### 2. API Error
- Check if backend is running (`npm run worker:dev`)
- Check Network tab for failed `/api/session/start` requests
- Backend should be on `http://localhost:8787`

### 3. Component Error
- ErrorBoundary should catch and display errors
- Check if specific component is failing

## Quick Fixes

If you see errors in console:

1. **Refresh the page** (Cmd+R or Ctrl+R)
2. **Clear browser cache** (Cmd+Shift+R or Ctrl+Shift+R)
3. **Check backend is running**:
   ```bash
   npm run worker:dev
   ```

## Test Flow

1. Homepage loads ✅
2. Click "Start Pre-Interview" → Should show Consent Modal
3. Check audio + video boxes → Click "I Consent & Continue"
4. Should show main interface with camera immediately

If step 4 fails, check console for errors.

