# Debugging Guide - White Screen Issues

## Common Causes of White Screen

### 1. JavaScript Errors
Open browser console (F12) and check for:
- Import errors
- Module not found errors
- React errors
- Syntax errors

### 2. Missing Dependencies
Run:
```bash
npm install
```

### 3. Build Errors
Check terminal for Vite errors:
```bash
npm run dev
```

### 4. Port Conflicts
Check if port 3000 is in use:
```bash
lsof -i:3000
kill -9 <PID>
```

## Quick Fixes

### Fix 1: Clear Cache and Reinstall
```bash
rm -rf node_modules package-lock.json
npm install
npm run dev
```

### Fix 2: Check Browser Console
1. Open http://localhost:3000
2. Press F12 (DevTools)
3. Check Console tab for errors
4. Check Network tab for failed requests

### Fix 3: Verify File Structure
```bash
# Should have:
src/main.jsx
src/App.jsx
src/components/
index.html
```

### Fix 4: Check Vite Config
Verify `vite.config.js` has correct settings:
- Port: 3000
- Proxy: /api -> http://localhost:8787

## Backend Setup

### Start Backend Worker
```bash
cd server
wrangler dev --port 8787
```

### Test Backend
```bash
curl http://localhost:8787/api/session/start \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{"preset":"behavioral"}'
```

Should return: `{"sessionId":"...","warmupUrls":[],"preset":"behavioral"}`

## Common Errors

### Error: "Cannot find module"
- Check import paths
- Verify files exist
- Check case sensitivity

### Error: "Port already in use"
```bash
lsof -ti:3000 | xargs kill -9
lsof -ti:8787 | xargs kill -9
```

### Error: "CORS error"
- Backend must be running on port 8787
- Check CORS headers in worker.js
- Verify proxy in vite.config.js

### Error: "White screen"
1. Check browser console
2. Verify React is rendering
3. Check for JavaScript errors
4. Verify all imports are correct

## Testing Checklist

- [ ] Frontend server running on :3000
- [ ] Backend worker running on :8787
- [ ] No console errors
- [ ] Network requests succeed
- [ ] React app renders
- [ ] Components load correctly

