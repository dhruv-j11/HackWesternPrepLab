# Quick Fix for White Screen

## Status
✅ Frontend server: Running on http://localhost:3000
✅ Backend worker: Running on http://localhost:8787
✅ HTML loading: Confirmed
✅ Scripts loading: Confirmed

## What to Check

### 1. Open Browser Console
Press F12 and check for errors:
- Red errors in Console tab
- Failed requests in Network tab
- React errors

### 2. Common Issues Fixed
- ✅ Added missing imports (`useMemo`, `useCallback`, `throttle`)
- ✅ Fixed throttle usage in App.jsx
- ✅ Corrected import paths
- ✅ Backend worker started

### 3. If Still White Screen

**Check Browser Console:**
```javascript
// Should see React app mounting
// Look for any red errors
```

**Verify Files:**
```bash
# Check main entry point exists
ls -la src/main.jsx

# Check App component exists  
ls -la src/App.jsx

# Check styles exist
ls -la src/styles/
```

**Clear Browser Cache:**
- Hard refresh: Cmd+Shift+R (Mac) or Ctrl+Shift+R (Windows)
- Or open in incognito/private window

### 4. Test Backend
```bash
curl http://localhost:8787/api/session/start \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{"preset":"behavioral"}'
```

Should return: `{"sessionId":"...","warmupUrls":[],"preset":"behavioral"}`

### 5. Restart Everything
```bash
# Kill all processes
pkill -f vite
pkill -f wrangler

# Restart frontend
npm run dev

# In another terminal, restart backend
cd server && wrangler dev --port 8787
```

## Expected Behavior

1. **Landing Page**: Should show "InterviewPrep" with "Start Pre-Interview" button
2. **After Click**: Consent modal appears
3. **After Consent**: Camera/mic permission prompt
4. **After Permissions**: Main app interface loads

If you see the landing page, the app is working! The white screen might be a React rendering issue - check the browser console for specific errors.

